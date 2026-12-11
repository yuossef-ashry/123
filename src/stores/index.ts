import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
  persistReducer,
  persistStore,
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  type PersistState,
} from "redux-persist";
import createWebStorage from "redux-persist/lib/storage/createWebStorage";

import {
  cartSlice,
  compareModelsSlice,
  compareSlice,
  configuratorSlice,
  profileSlice,
  recentlyViewedSlice,
  wishlistSlice,
} from "./slices";

// SSR-safe storage: a no-op on the server, localStorage in the browser.
const noopStorage = {
  getItem: async () => null,
  setItem: async () => undefined,
  removeItem: async () => undefined,
};
const storage = typeof window === "undefined" ? noopStorage : createWebStorage("local");

const rootReducer = combineReducers({
  cart: cartSlice.reducer,
  wishlist: wishlistSlice.reducer,
  compare: compareSlice.reducer,
  compareModels: compareModelsSlice.reducer,
  configurator: configuratorSlice.reducer,
  recentlyViewed: recentlyViewedSlice.reducer,
  profile: profileSlice.reducer,
});

export const makeStore = () =>
  configureStore({
    reducer: persistReducer({ key: "pharos", version: 2, storage }, rootReducer),
    middleware: (getDefault) =>
      getDefault({
        serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
      }),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<typeof rootReducer> & { _persist?: PersistState };
export type AppDispatch = AppStore["dispatch"];
export { persistStore };
