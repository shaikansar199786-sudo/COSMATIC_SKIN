import { ShippingProvider, CreateShipmentParams, ShipmentResponse } from "./types";

export class MockShippingProvider implements ShippingProvider {
  name = "Mock Express Courier";
  isMock = true;

  async createShipment(params: CreateShipmentParams): Promise<ShipmentResponse> {
    const awb = `MOCK${Math.floor(100000 + Math.random() * 900000)}`;
    const courier = "Mock Express";
    const trackingUrl = `/track-order?orderId=${params.orderId}`;

    console.log(`\n================ [MOCK SHIPPING] ===============`);
    console.log(`📦 Created Shipment for Order #${params.orderNumber}`);
    console.log(`🏷️ AWB Code: ${awb}`);
    console.log(`🚚 Courier: ${courier}`);
    console.log(`📍 Destination: ${params.shippingAddress.city}, ${params.shippingAddress.state} (${params.shippingAddress.pincode})`);
    console.log(`🔗 Tracking URL: ${trackingUrl}`);
    console.log(`================================================\n`);

    return {
      success: true,
      awb,
      courier,
      trackingUrl,
      shipmentId: `mock_ship_${Date.now()}`,
    };
  }

  async trackShipment(awb: string): Promise<any> {
    return {
      awb,
      courier: "Mock Express",
      status: "IN_TRANSIT",
      scans: [
        { status: "PICKED_UP", location: "Mumbai Warehouse", time: new Date(Date.now() - 3600000).toISOString() },
        { status: "IN_TRANSIT", location: "Regional Hub", time: new Date().toISOString() },
      ],
    };
  }
}

