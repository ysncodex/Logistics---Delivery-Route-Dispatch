import type { DummyCart, DummyUser, Shipment, ShipmentPriority, ShipmentStatus } from '../types/shipment';
import { DEMO_DRIVER_ID } from './authService';

const API_ROOT = 'https://dummyjson.com';

const PRIORITY_ROTATION: ShipmentPriority[] = [
  'Express',
  'Standard',
  'Fragile',
  'Standard',
  'Express',
  'Standard',
  'Fragile',
  'Standard',
  'Express',
  'Standard',
];

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`DummyJSON request failed (${response.status}).`);
  return response.json() as Promise<T>;
}

export async function fetchInitialShipments(): Promise<Shipment[]> {
  const [usersResult, cartsResult] = await Promise.all([
    getJson<{ users: DummyUser[] }>(`${API_ROOT}/users?limit=25`),
    getJson<{ carts: DummyCart[] }>(`${API_ROOT}/carts?limit=20`),
  ]);

  const users = usersResult.users ?? [];
  const carts = cartsResult.carts ?? [];
  const usersById = new Map(users.map((user) => [user.id, user]));

  const shipments = carts.flatMap((cart, index) => {
    const user = users[index] ?? usersById.get(cart.userId) ?? users[0];
    if (!user) return [];

    const isInitialDriverStop = index < 5;
    const initialStatus: ShipmentStatus = !isInitialDriverStop
      ? 'Unassigned'
      : index === 0
        ? 'Delivered'
        : 'Out for Delivery';

    return [{
      id: `cart-${cart.id}`,
      sourceCartId: cart.id,
      trackingId: `TRK-${1001 + index}`,
      recipient: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        company: user.company?.name ?? 'Independent recipient',
      },
      address: {
        street: user.address?.address ?? 'Address unavailable',
        city: user.address?.city ?? 'Unknown city',
        state: user.address?.state ?? '',
        postalCode: user.address?.postalCode ?? '',
      },
      products: cart.products.map((product) => ({
        id: product.id,
        title: product.title,
        quantity: product.quantity,
        price: product.price,
        total: product.total,
        thumbnail: product.thumbnail,
      })),
      codAmount: cart.discountedTotal,
      assignedDriverId: isInitialDriverStop ? DEMO_DRIVER_ID : null,
      routeOrder: isInitialDriverStop ? index + 1 : 0,
      status: initialStatus,
      priority: PRIORITY_ROTATION[index % PRIORITY_ROTATION.length],
      driverNote: '',
      createdAt: new Date().toISOString(),
    } satisfies Shipment];
  });

  if (shipments.length === 0) {
    throw new Error('No shipments could be assembled from the DummyJSON users and carts.');
  }
  return shipments;
}
