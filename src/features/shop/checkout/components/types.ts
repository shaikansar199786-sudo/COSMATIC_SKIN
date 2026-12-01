export type AddressType = "Home" | "Work" | "Other";

export interface AddressFormState {
  fullName: string;
  phone: string;
  houseNo: string;
  street: string;
  landmark: string;
  postalCode: string;
  city: string;
  state: string;
  addressType: AddressType;
  saveAsDefault: boolean;
}

export interface PincodeInfo {
  city: string;
  state: string;
  days: string;
  deliveryDate: string;
}

export type OnlineProvider = "UPI" | "CARD" | "NETBANKING";
export type PaymentMode = "PREPAID" | "COD";
export type CheckoutStepId = "contact" | "address" | "shipping" | "payment";

