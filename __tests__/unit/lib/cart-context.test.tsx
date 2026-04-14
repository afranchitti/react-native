import React from "react";
import { renderHook, act } from "@testing-library/react-native";
import { CartCountProvider, useCartCount } from "@/lib/cart-context";

describe("CartCountProvider", () => {
  describe("initial state", () => {
    it("exposes a cartCount of 0 by default", () => {
      const { result } = renderHook(() => useCartCount(), {
        wrapper: CartCountProvider,
      });
      expect(result.current.cartCount).toBe(0);
    });
  });

  describe("setCartCount", () => {
    it("updates cartCount to the supplied value", () => {
      const { result } = renderHook(() => useCartCount(), {
        wrapper: CartCountProvider,
      });

      act(() => result.current.setCartCount(5));
      expect(result.current.cartCount).toBe(5);
    });

    it("resets cartCount to zero after checkout", () => {
      const { result } = renderHook(() => useCartCount(), {
        wrapper: CartCountProvider,
      });

      act(() => result.current.setCartCount(3));
      act(() => result.current.setCartCount(0));
      expect(result.current.cartCount).toBe(0);
    });

    it("reflects the most recent call when called multiple times", () => {
      const { result } = renderHook(() => useCartCount(), {
        wrapper: CartCountProvider,
      });

      act(() => result.current.setCartCount(2));
      act(() => result.current.setCartCount(10));
      expect(result.current.cartCount).toBe(10);
    });
  });

  describe("outside the provider (default context)", () => {
    it("returns cartCount 0 and a no-op setter that does not throw", () => {
      const { result } = renderHook(() => useCartCount());
      expect(result.current.cartCount).toBe(0);
      expect(() => result.current.setCartCount(99)).not.toThrow();
    });
  });
});
