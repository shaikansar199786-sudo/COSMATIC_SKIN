import { ShippingProvider, CreateShipmentParams, ShipmentResponse } from "./types";

export class ShiprocketShippingProvider implements ShippingProvider {
  name = "Shiprocket";
  isMock = false;

  private email: string;
  private password: string;
  private token: string | null = null;
  private tokenExpiry: number = 0;

  constructor() {
    this.email = process.env.SHIPROCKET_EMAIL || "";
    this.password = process.env.SHIPROCKET_PASSWORD || "";
  }

  private async getToken(): Promise<string> {
    if (this.token && Date.now() < this.tokenExpiry) {
      return this.token;
    }

    const response = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: this.email, password: this.password }),
    });

    if (!response.ok) {
      throw new Error("Shiprocket authentication failed");
    }

    const data = await response.json();
    this.token = data.token;
    this.tokenExpiry = Date.now() + 9 * 24 * 60 * 60 * 1000; // 9 days
    return this.token!;
  }

  async createShipment(params: CreateShipmentParams): Promise<ShipmentResponse> {
    try {
      const token = await this.getToken();
      const payload = {
        order_id: params.orderId,
        order_date: new Date().toISOString().split("T")[0],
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
        billing_phone: params.customerPhone,
        shipping_is_billing: true,
        order_items: params.items.map((i) => ({
          name: i.name,
          sku: i.sku,
          units: i.quantity,
          selling_price: i.price,
        })),
        payment_method: params.isCod ? "COD" : "Prepaid",
        sub_total: params.totalAmount,
        length: 10,
        breadth: 10,
        height: 10,
        weight: 0.5,
      };

      const response = await fetch("https://apiv2.shiprocket.in/v1/external/orders/create/adhoc", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to create Shiprocket order");
      }

      const awb = data.awb_code || `SR${data.shipment_id}`;
      const courier = data.courier_name || "Shiprocket Courier";
      const trackingUrl = `https://shiprocket.co/tracking/${awb}`;

      return {
        success: true,
        awb,
        courier,
        trackingUrl,
        shipmentId: String(data.shipment_id),
      };
    } catch (err: any) {
      console.error("[ShiprocketShippingProvider] Error:", err);
      return {
        success: false,
        awb: "",
        courier: "",
        trackingUrl: "",
        error: err.message,
      };
    }
  }

  async trackShipment(awb: string): Promise<any> {
    try {
      const token = await this.getToken();
      const response = await fetch(`https://apiv2.shiprocket.in/v1/external/courier/track/awb/${awb}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return await response.json();
    } catch (err) {
      return null;
    }
  }
}

