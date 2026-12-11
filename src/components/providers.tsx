"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";

import { MoneyProvider, type MoneyValue } from "@/components/money-provider";

import { makeStore, persistStore } from "@/stores";

/**
 * Redux store plus persistence.
 *
 * PersistGate used to wrap the tree and render nothing until rehydration, which
 * meant the server sent an empty document and every page painted client-side
 * only. The store is created here, persistence rehydrates in an effect after mount, and the
 * tree renders on the server so the Range Rail shell is in the HTML.
 */
export function Providers({ children, money }: { children: ReactNode; money: MoneyValue }) {
  const [store] = useState(makeStore);
  // Rehydrate after mount so the first client render matches the server HTML.
  useEffect(() => {
    persistStore(store);
  }, [store]);
  return (
    <Provider store={store}>
      <MoneyProvider value={money}>{children}</MoneyProvider>
    </Provider>
  );
}
