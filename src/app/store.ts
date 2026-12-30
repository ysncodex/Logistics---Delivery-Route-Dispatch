import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import shipmentsReducer, { STORAGE_KEY } from '../features/shipments/shipmentsSlice';
import type { Shipment } from '../types/shipment';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    shipments: shipmentsReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false }),
});

let lastPersisted = '';
store.subscribe(() => {
  const state = store.getState().shipments;
  if (state.ids.length === 0) return;
  const shipments = state.ids
    .map((id) => state.entities[id])
    .filter((shipment): shipment is Shipment => Boolean(shipment));
  const serialized = JSON.stringify(shipments);
  if (serialized !== lastPersisted) {
    try {
      localStorage.setItem(STORAGE_KEY, serialized);
      lastPersisted = serialized;
    } catch {
      return;
    }
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
