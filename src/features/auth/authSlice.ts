import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type UserRole = 'admin' | 'user';
export interface SessionUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  isLocalDemo?: boolean;
}

export interface AuthState {
  user: SessionUser | null;
  ready: boolean;
}

const initialState: AuthState = { user: null, ready: false };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<SessionUser | null>) {
      state.user = action.payload;
      state.ready = true;
    },
    setAuthReady(state) {
      state.ready = true;
    },
  },
});

export const { setSession, setAuthReady } = authSlice.actions;
export default authSlice.reducer;
