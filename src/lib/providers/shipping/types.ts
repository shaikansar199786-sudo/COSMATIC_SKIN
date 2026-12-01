export interface CreateShipmentParams {
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: {
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{ name: string; sku: string; quantity: number; price: number }>;
  totalAmount: number;
  isCod: boolean;
}

export interface ShipmentResponse {
  success: boolean;
  awb: string;
  courier: string;
  trackingUrl: string;
  shipmentId?: string;
  shiprocketOrderId?: string;
  pickupScheduledDate?: string;
  error?: string;
}

export interface ShippingProvider {
  name: string;
  isMock: boolean;
  createShipment(params: CreateShipmentParams): Promise<ShipmentResponse>;
  trackShipment(awb: string): Promise<any>;
}

