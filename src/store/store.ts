import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import { adminAuthApi } from "./api/adminAuthApi";
import { adminDashboardApi } from "./api/adminDashboardApi";
import { adminUsersApi } from "./api/adminUsersApi";
import { adminRevenueApi } from "./api/adminRevenueApi";
import { adminQRCodesApi } from "./api/adminQRCodesApi";
import { adminSettingsApi } from "./api/adminSettingsApi";
import { adminEnquiriesApi } from "./api/adminEnquiriesApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [adminAuthApi.reducerPath]: adminAuthApi.reducer,
    [adminDashboardApi.reducerPath]: adminDashboardApi.reducer,
    [adminUsersApi.reducerPath]: adminUsersApi.reducer,
    [adminRevenueApi.reducerPath]: adminRevenueApi.reducer,
    [adminQRCodesApi.reducerPath]: adminQRCodesApi.reducer,
    [adminSettingsApi.reducerPath]: adminSettingsApi.reducer,
    [adminEnquiriesApi.reducerPath]: adminEnquiriesApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      adminAuthApi.middleware,
      adminDashboardApi.middleware,
      adminUsersApi.middleware,
      adminRevenueApi.middleware,
      adminQRCodesApi.middleware,
      adminSettingsApi.middleware,
      adminEnquiriesApi.middleware
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
