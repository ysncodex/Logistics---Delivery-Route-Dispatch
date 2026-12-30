export type ShipmentStatus = 'Unassigned' | 'Out for Delivery' | 'Delivered' | 'Failed';
export type ShipmentPriority = 'Standard' | 'Express' | 'Fragile';

export interface ShipmentAddress {
  street: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface ShipmentRecipient {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  company: string;
}

export interface ManifestProduct {
  id: number;
  title: string;
  quantity: number;
  price: number;
  total: number;
  thumbnail?: string;
}

export interface Shipment {
  id: string;
  sourceCartId: number;
  trackingId: string;
  recipient: ShipmentRecipient;
  address: ShipmentAddress;
  products: ManifestProduct[];
  codAmount: number;
  assignedDriverId: string | null;
  routeOrder: number;
  status: ShipmentStatus;
  priority: ShipmentPriority;
  driverNote: string;
  createdAt: string;
}

export interface DummyUser {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  company?: { name?: string };
  address?: {
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
  };
}

export interface DummyCartProduct {
  id: number;
  title: string;
  quantity: number;
  price: number;
  total: number;
  thumbnail?: string;
}

export interface DummyCart {
  id: number;
  userId: number;
  products: DummyCartProduct[];
  discountedTotal: number;
}
