import { createAsyncThunk, createEntityAdapter, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { Shipment, ShipmentPriority, ShipmentStatus } from '../../types/shipment';
import { fetchInitialShipments } from '../../services/dummyJson';
import { DEMO_DRIVER_ID } from '../../services/authService';

export const STORAGE_KEY = 'dispatchflow-shipments-v2';
const LEGACY_STORAGE_KEY = 'dispatchflow-shipments-v1';

const shipmentsAdapter = createEntityAdapter<Shipment>({
  sortComparer: (a, b) => a.trackingId.localeCompare(b.trackingId, undefined, { numeric: true }),
});

export type SeedStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
export type ShipmentsState = ReturnType<typeof shipmentsAdapter.getInitialState> & {
  seedStatus: SeedStatus;
  seedError: string | null;
  updatedAt: string | null;
};

function makeInitialState(): ShipmentsState {
  const base = shipmentsAdapter.getInitialState({
    seedStatus: 'idle' as SeedStatus,
    seedError: null as string | null,
    updatedAt: null as string | null,
  });
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) return base;
    const parsed = JSON.parse(serialized) as Shipment[];
    if (Array.isArray(parsed) && parsed.length >= 10) {
      return shipmentsAdapter.setAll({ ...base, seedStatus: 'succeeded', updatedAt: new Date().toISOString() }, parsed);
    }
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return base;
}

export const fetchSeedShipments = createAsyncThunk<Shipment[], void, { rejectValue: string }>(
  'shipments/fetchSeed',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchInitialShipments();
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unable to load shipment data.');
    }
  },
  {
    condition: (_, { getState }) => {
      const state = getState() as RootState;
      return state.shipments.ids.length === 0 && state.shipments.seedStatus !== 'loading';
    },
  },
);

export const resetSeedShipments = createAsyncThunk<Shipment[], void, { rejectValue: string }>(
  'shipments/resetSeed',
  async (_, { rejectWithValue }) => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return await fetchInitialShipments();
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Unable to reload shipment data.');
    }
  },
);

function normalizeDriverRouteOrder(state: ShipmentsState, driverId: string) {
  state.ids
    .map((id) => state.entities[id])
    .filter((item): item is Shipment => Boolean(item && item.assignedDriverId === driverId))
    .sort((a, b) => a.routeOrder - b.routeOrder)
    .forEach((item, index) => {
      item.routeOrder = index + 1;
    });
}

const shipmentsSlice = createSlice({
  name: 'shipments',
  initialState: makeInitialState(),
  reducers: {
    hydrateShipmentsFromStorage(state, action: PayloadAction<Shipment[]>) {
      if (Array.isArray(action.payload) && action.payload.length > 0) {
        shipmentsAdapter.setAll(state, action.payload);
        state.seedStatus = 'succeeded';
        state.seedError = null;
        state.updatedAt = new Date().toISOString();
      }
    },
    assignShipment(
      state,
      action: PayloadAction<{ shipmentId: string; driverId: string; targetIndex?: number }>,
    ) {
      const shipment = state.entities[action.payload.shipmentId];
      if (!shipment) return;
      const currentDriverStops = state.ids
        .map((id) => state.entities[id])
        .filter(
          (item): item is Shipment =>
            Boolean(item && item.assignedDriverId === action.payload.driverId && item.id !== shipment.id),
        )
        .sort((a, b) => a.routeOrder - b.routeOrder);

      shipment.assignedDriverId = action.payload.driverId;
      shipment.status = 'Out for Delivery';
      shipment.driverNote = '';

      const insertAt =
        typeof action.payload.targetIndex === 'number' && action.payload.targetIndex >= 0
          ? Math.min(action.payload.targetIndex, currentDriverStops.length)
          : currentDriverStops.length;

      const updatedQueue = [
        ...currentDriverStops.slice(0, insertAt),
        shipment,
        ...currentDriverStops.slice(insertAt),
      ];
      updatedQueue.forEach((item, index) => {
        item.routeOrder = index + 1;
      });
      state.updatedAt = new Date().toISOString();
    },
    unassignShipment(state, action: PayloadAction<string>) {
      const shipment = state.entities[action.payload];
      if (!shipment) return;
      const driverId = shipment.assignedDriverId;
      shipment.assignedDriverId = null;
      shipment.status = 'Unassigned';
      shipment.routeOrder = 0;
      shipment.driverNote = '';
      if (driverId) {
        normalizeDriverRouteOrder(state, driverId);
      }
      state.updatedAt = new Date().toISOString();
    },
    unassignAllDriverShipments(state, action: PayloadAction<string>) {
      const driverId = action.payload;
      state.ids.forEach((id) => {
        const shipment = state.entities[id];
        if (shipment && shipment.assignedDriverId === driverId) {
          shipment.assignedDriverId = null;
          shipment.status = 'Unassigned';
          shipment.routeOrder = 0;
          shipment.driverNote = '';
        }
      });
      state.updatedAt = new Date().toISOString();
    },
    reorderDriverRoute(state, action: PayloadAction<string[]>) {
      action.payload.forEach((id, index) => {
        const shipment = state.entities[id];
        if (shipment) shipment.routeOrder = index + 1;
      });
      state.updatedAt = new Date().toISOString();
    },
    updateShipmentPriority(state, action: PayloadAction<{ shipmentId: string; priority: ShipmentPriority }>) {
      const shipment = state.entities[action.payload.shipmentId];
      if (shipment) {
        shipment.priority = action.payload.priority;
        state.updatedAt = new Date().toISOString();
      }
    },
    updateShipmentStatus(state, action: PayloadAction<{ shipmentId: string; status: ShipmentStatus; note?: string }>) {
      const shipment = state.entities[action.payload.shipmentId];
      if (!shipment) return;
      shipment.status = action.payload.status;
      if (action.payload.status === 'Unassigned') {
        const previousDriverId = shipment.assignedDriverId;
        shipment.assignedDriverId = null;
        shipment.routeOrder = 0;
        shipment.driverNote = '';
        if (previousDriverId) {
          normalizeDriverRouteOrder(state, previousDriverId);
        }
      } else {
        if (!shipment.assignedDriverId) {
          const driverId = DEMO_DRIVER_ID;
          const lastRouteOrder = Math.max(
            0,
            ...state.ids
              .map((id) => state.entities[id])
              .filter((item): item is Shipment => Boolean(item && item.assignedDriverId === driverId))
              .map((item) => item.routeOrder),
          );
          shipment.assignedDriverId = driverId;
          shipment.routeOrder = lastRouteOrder + 1;
        }
        if (action.payload.status === 'Delivered' || action.payload.status === 'Out for Delivery') {
          shipment.driverNote = '';
        } else if (action.payload.status === 'Failed' && typeof action.payload.note === 'string') {
          shipment.driverNote = action.payload.note.trim();
        }
      }
      state.updatedAt = new Date().toISOString();
    },
    saveFailureNote(state, action: PayloadAction<{ shipmentId: string; note: string }>) {
      const shipment = state.entities[action.payload.shipmentId];
      if (shipment) {
        shipment.driverNote = action.payload.note.trim();
        shipment.status = 'Failed';
        if (!shipment.assignedDriverId) {
          const lastRouteOrder = Math.max(
            0,
            ...state.ids
              .map((id) => state.entities[id])
              .filter((item): item is Shipment => Boolean(item && item.assignedDriverId === DEMO_DRIVER_ID))
              .map((item) => item.routeOrder),
          );
          shipment.assignedDriverId = DEMO_DRIVER_ID;
          shipment.routeOrder = lastRouteOrder + 1;
        }
        state.updatedAt = new Date().toISOString();
      }
    },
    markDelivered(state, action: PayloadAction<string>) {
      const shipment = state.entities[action.payload];
      if (shipment) {
        shipment.status = 'Delivered';
        shipment.driverNote = '';
        state.updatedAt = new Date().toISOString();
      }
    },
    reopenStop(state, action: PayloadAction<string>) {
      const shipment = state.entities[action.payload];
      if (shipment) {
        shipment.status = 'Out for Delivery';
        shipment.driverNote = '';
        state.updatedAt = new Date().toISOString();
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSeedShipments.pending, (state) => {
        state.seedStatus = 'loading';
        state.seedError = null;
      })
      .addCase(fetchSeedShipments.fulfilled, (state, action) => {
        shipmentsAdapter.setAll(state, action.payload);
        state.seedStatus = 'succeeded';
        state.seedError = null;
        state.updatedAt = new Date().toISOString();
      })
      .addCase(fetchSeedShipments.rejected, (state, action) => {
        state.seedStatus = 'failed';
        state.seedError = action.payload ?? action.error.message ?? 'Unable to load shipments.';
      })
      .addCase(resetSeedShipments.pending, (state) => {
        state.seedStatus = 'loading';
        state.seedError = null;
      })
      .addCase(resetSeedShipments.fulfilled, (state, action) => {
        shipmentsAdapter.setAll(state, action.payload);
        state.seedStatus = 'succeeded';
        state.seedError = null;
        state.updatedAt = new Date().toISOString();
      })
      .addCase(resetSeedShipments.rejected, (state, action) => {
        state.seedStatus = 'failed';
        state.seedError = action.payload ?? action.error.message ?? 'Unable to reload shipments.';
      });
  },
});

export const {
  hydrateShipmentsFromStorage,
  assignShipment,
  unassignShipment,
  unassignAllDriverShipments,
  reorderDriverRoute,
  updateShipmentPriority,
  updateShipmentStatus,
  saveFailureNote,
  markDelivered,
  reopenStop,
} = shipmentsSlice.actions;

const adapterSelectors = shipmentsAdapter.getSelectors<RootState>((state) => state.shipments);
export const selectAllShipments = adapterSelectors.selectAll;
export const selectShipmentById = adapterSelectors.selectById;
export const selectShipmentSeedStatus = (state: RootState) => state.shipments.seedStatus;
export const selectShipmentSeedError = (state: RootState) => state.shipments.seedError;
export const selectShipmentsCount = (state: RootState) => state.shipments.ids.length;
export const selectShipmentsUpdatedAt = (state: RootState) => state.shipments.updatedAt;

export const selectUnassignedShipments = createSelector([selectAllShipments], (shipments) =>
  shipments.filter((shipment) => shipment.assignedDriverId === null && shipment.status === 'Unassigned'),
);

export const selectDriverShipments = createSelector(
  [selectAllShipments, (_state: RootState, driverId: string) => driverId],
  (shipments, driverId) =>
    shipments
      .filter((shipment) => shipment.assignedDriverId === driverId)
      .sort((a, b) => a.routeOrder - b.routeOrder),
);

export const selectDriverMetrics = createSelector([selectAllShipments], (shipments) => {
  const assigned = shipments.filter((shipment) => shipment.assignedDriverId === DEMO_DRIVER_ID);
  return {
    assignedStops: assigned.length,
    completedDeliveries: assigned.filter((shipment) => shipment.status === 'Delivered').length,
    failedStops: assigned.filter((shipment) => shipment.status === 'Failed').length,
    pendingStops: assigned.filter((shipment) => shipment.status === 'Out for Delivery').length,
    remainingCod: assigned
      .filter((shipment) => shipment.status !== 'Delivered')
      .reduce((total, shipment) => total + shipment.codAmount, 0),
    collectedCod: assigned
      .filter((shipment) => shipment.status === 'Delivered')
      .reduce((total, shipment) => total + shipment.codAmount, 0),
  };
});

export const selectUniqueCities = createSelector([selectAllShipments], (shipments) =>
  [...new Set(shipments.map((shipment) => shipment.address.city).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
);

export default shipmentsSlice.reducer;
