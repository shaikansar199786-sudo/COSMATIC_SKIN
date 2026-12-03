import { ShippingProvider, CreateShipmentParams, ShipmentResponse } from "./types";

const BASE_URL = "https://apiv2.shiprocket.in/v1/external";

export class ShiprocketShippingProvider implements ShippingProvider {
  name = "Shiprocket";
  isMock = false;

  private email: string;
  private password: string;
  private token: string | null = null;
  private tokenExpiry = 0;

  constructor() {
    this.email = process.env.SHIPROCKET_EMAIL || "";
    this.password = process.env.SHIPROCKET_PASSWORD || "";
  }

  async getToken(): Promise<string> {
    if (this.token && Date.now() < this.tokenExpiry) {
      return this.token;
    }

    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: this.email, password: this.password }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.token) {
      throw new Error(data.message || "Shiprocket authentication failed");
    }

    this.token = data.token;
    this.tokenExpiry = Date.now() + 9 * 24 * 60 * 60 * 1000;
    return this.token!;
  }

  async createShipment(params: CreateShipmentParams): Promise<ShipmentResponse> {
    try {
      const token = await this.getToken();
      const payload = {
        order_id: params.orderNumber || params.orderId,
        order_date: new Date().toISOString().slice(0, 16).replace("T", " "),
        pickup_location: process.env.SHIPROCKET_PICKUP_LOCATION || "Primary",
        billing_customer_name: params.customerName,
        billing_last_name: "",
        billing_address: params.shippingAddress.addressLine1,
        billing_address_2: params.shippingAddress.addressLine2 || "",
        billing_city: params.shippingAddress.city,
        billing_pincode: params.shippingAddress.pincode,
        billing_state: params.shippingAddress.state,
        billing_country: "India",
        billing_email: params.customerEmail || "customer@ozelis.in",
        billing_phone: params.customerPhone.replace(/\D/g, "").slice(-10),
        shipping_is_billing: true,
        order_items: params.items.map((i) => ({
          name: i.name,
          sku: i.sku || "OZ-SKU",
          units: i.quantity,
          selling_price: i.price,
        })),
        payment_method: params.isCod ? "COD" : "Prepaid",
        sub_total: params.totalAmount,
        length: 12,
        breadth: 10,
        height: 8,
        weight: 0.4,
      };

      const createRes = await fetch(`${BASE_URL}/orders/create/adhoc`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const createData = await createRes.json().catch(() => ({}));
      if (!createRes.ok || !createData.shipment_id) {
        throw new Error(
          createData.message ||
            (createData.errors ? JSON.stringify(createData.errors) : "Failed to create Shiprocket order")
        );
      }

      const shipmentId = String(createData.shipment_id);
      const shiprocketOrderId = createData.order_id ? String(createData.order_id) : undefined;
      let awb = createData.awb_code || "";
      let courier = createData.courier_name || "";

      // Step 2: Assign AWB if not auto-assigned
      if (!awb) {
        const awbRes = await fetch(`${BASE_URL}/courier/assign/awb`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ shipment_id: Number(shipmentId) }),
        });
        const awbData = await awbRes.json().catch(() => ({}));
        const assigned = awbData?.response?.data;
        if (assigned?.awb_code) {
          awb = assigned.awb_code;
          courier = assigned.courier_name || courier || "Shiprocket Courier";
        }
      }

      // Step 3: Request pickup if AWB exists (non-fatal if courier pickup slot is queued)
      let pickupScheduledDate: string | undefined;
      if (awb) {
        try {
          const pickupRes = await fetch(`${BASE_URL}/courier/generate/pickup`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ shipment_id: [Number(shipmentId)] }),
          });
          const pickupData = await pickupRes.json().catch(() => ({}));
          pickupScheduledDate = pickupData?.response?.pickup_scheduled_date || undefined;
        } catch {
          // Non-fatal
        }
      }

      const trackingUrl = awb ? `https://shiprocket.co/tracking/${awb}` : "";

      return {
        success: true,
        awb,
        courier: courier || "Shiprocket",
        trackingUrl,
        shipmentId,
        shiprocketOrderId,
        pickupScheduledDate,
      };
    } catch (err: any) {
      console.error("[ShiprocketShippingProvider] Error:", err);
      return {
        success: false,
        awb: "",
        courier: "",
        trackingUrl: "",
        error: err.message || "Shiprocket API request failed",
      };
    }
  }

  async trackShipment(awb: string) {
    const token = await this.getToken();
    const res = await fetch(`${BASE_URL}/courier/track/awb/${encodeURIComponent(awb)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    return res.json();
  }

  async generateLabel(shipmentId: string): Promise<{ labelUrl?: string; error?: string }> {
    const token = await this.getToken();
    const res = await fetch(`${BASE_URL}/courier/generate/label`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ shipment_id: [Number(shipmentId)] }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.label_url) {
      return { error: data.message || "Label generation unavailable yet" };
    }
    return { labelUrl: data.label_url };
  }

  async getNdrShipments() {
    const token = await this.getToken();
    const res = await fetch(`${BASE_URL}/ndr/all?per_page=15`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    return res.json();
  }

  async cancelOrder(shiprocketOrderId: string): Promise<{ ok: boolean; error?: string }> {
    const numericId = Number(shiprocketOrderId);
    if (!Number.isFinite(numericId) || numericId <= 0) {
      return { ok: false, error: "Invalid Shiprocket order ID." };
    }
    const token = await this.getToken();
    const res = await fetch(`${BASE_URL}/orders/cancel`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ids: [numericId] }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error: data?.message || "Failed to cancel shipment in Shiprocket.",
      };
    }
    return { ok: true };
  }
}
