import { createContext, useContext, useState } from "react";

// Split into two contexts so consumers that only call setCartCount
// (e.g. TabsLayout) are not re-rendered when the count changes.
const CartCountContext = createContext<number>(0);
const CartSetContext = createContext<(n: number) => void>(() => {});

export function CartCountProvider({ children }: { children: React.ReactNode }) {
  const [cartCount, setCartCount] = useState(0);
  return (
    <CartSetContext.Provider value={setCartCount}>
      <CartCountContext.Provider value={cartCount}>
        {children}
      </CartCountContext.Provider>
    </CartSetContext.Provider>
  );
}

export function useCartCount() {
  return {
    cartCount: useContext(CartCountContext),
    setCartCount: useContext(CartSetContext),
  };
}

/** Use this when you only need to update the count (avoids re-renders on count changes). */
export function useSetCartCount() {
  return useContext(CartSetContext);
}
