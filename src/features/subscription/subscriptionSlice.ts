import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { getStoredUser } from "../../utils/auth";
import {
  logout,
  setCredentials,
  updateSubscription,
  updateUser,
  type SubscriptionFields,
} from "../auth/authSlice";

export interface SubscriptionState {
  isSubscribed: boolean;
  subscriptionExpiresAt: string | null;
  activePackageId: string | null;
  activeSubscriptionPaymentId: string | null;
}

const getInitialSubscriptionState = (): SubscriptionState => {
  const localUser = getStoredUser() as Partial<SubscriptionFields> | null;
  return {
    isSubscribed: Boolean(localUser?.isSubscribed ?? false),
    subscriptionExpiresAt: localUser?.subscriptionExpiresAt ?? null,
    activePackageId: localUser?.activePackageId ?? null,
    activeSubscriptionPaymentId: localUser?.activeSubscriptionPaymentId ?? null,
  };
};

const subscriptionSlice = createSlice({
  name: "subscription",
  initialState: getInitialSubscriptionState(),
  reducers: {
    setSubscriptionStatus: (
      state,
      action: PayloadAction<
        Partial<SubscriptionState> & { isSubscribed: boolean }
      >,
    ) => {
      state.isSubscribed = action.payload.isSubscribed;
      if (action.payload.subscriptionExpiresAt !== undefined) {
        state.subscriptionExpiresAt = action.payload.subscriptionExpiresAt;
      }
      if (action.payload.activePackageId !== undefined) {
        state.activePackageId = action.payload.activePackageId;
      }
      if (action.payload.activeSubscriptionPaymentId !== undefined) {
        state.activeSubscriptionPaymentId =
          action.payload.activeSubscriptionPaymentId;
      }
    },
    resetSubscriptionState: (state) => {
      state.isSubscribed = false;
      state.subscriptionExpiresAt = null;
      state.activePackageId = null;
      state.activeSubscriptionPaymentId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(setCredentials, (state, action) => {
        const u = action.payload.user;
        state.isSubscribed = Boolean(u?.isSubscribed ?? false);
        state.subscriptionExpiresAt = u?.subscriptionExpiresAt ?? null;
        state.activePackageId = u?.activePackageId ?? null;
        state.activeSubscriptionPaymentId =
          u?.activeSubscriptionPaymentId ?? null;
      })
      .addCase(updateUser, (state, action) => {
        const u = action.payload;
        state.isSubscribed = Boolean(u?.isSubscribed ?? false);
        state.subscriptionExpiresAt = u?.subscriptionExpiresAt ?? null;
        state.activePackageId = u?.activePackageId ?? null;
        state.activeSubscriptionPaymentId =
          u?.activeSubscriptionPaymentId ?? null;
      })
      .addCase(updateSubscription, (state, action) => {
        state.isSubscribed = Boolean(action.payload.isSubscribed);
        state.subscriptionExpiresAt = action.payload.subscriptionExpiresAt;
        state.activePackageId = action.payload.activePackageId;
        state.activeSubscriptionPaymentId =
          action.payload.activeSubscriptionPaymentId;
      })
      .addCase(logout, (state) => {
        state.isSubscribed = false;
        state.subscriptionExpiresAt = null;
        state.activePackageId = null;
        state.activeSubscriptionPaymentId = null;
      });
  },
});

export const { setSubscriptionStatus, resetSubscriptionState } =
  subscriptionSlice.actions;

export default subscriptionSlice.reducer;
