import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/types";

jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
}));

const mockPush: jest.Mock = jest.requireMock("expo-router").router.push;

jest.mock("expo-image", () => {
  const { View } = require("react-native");
  return {
    Image: ({ testID }: { testID?: string }) => <View testID={testID ?? "product-image"} />,
  };
});

// Replace StarRating with a null render to keep tests focused on ProductCard
jest.mock("@/components/StarRating", () => ({
  StarRating: () => null,
}));

const base: Product = {
  _id: "prod-abc",
  name: "Sony WH-1000XM5",
  slug: "sony-wh-1000xm5",
  description: "Premium noise-cancelling headphones",
  price: 80,
  compareAtPrice: undefined,
  images: ["https://example.com/image.jpg"],
  category: "Headphones",
  brand: "Sony",
  specs: {},
  stock: 10,
  rating: 4.5,
  reviewCount: 1200,
  featured: false,
  isNew: false,
  createdAt: "2024-01-01",
};

describe("ProductCard", () => {
  beforeEach(() => mockPush.mockReset());

  describe("content rendering", () => {
    it("displays the product name", () => {
      render(<ProductCard product={base} />);
      expect(screen.getByText("Sony WH-1000XM5")).toBeTruthy();
    });

    it("displays the brand name", () => {
      render(<ProductCard product={base} />);
      expect(screen.getByText("Sony")).toBeTruthy();
    });

    it("displays the formatted price", () => {
      render(<ProductCard product={base} />);
      expect(screen.getByText("$80.00")).toBeTruthy();
    });
  });

  describe("sale badge", () => {
    it("shows the discount percentage when compareAtPrice is set", () => {
      // price=80, compareAtPrice=100 → -20%
      const product = { ...base, compareAtPrice: 100 };
      render(<ProductCard product={product} />);
      expect(screen.getByText("-20%")).toBeTruthy();
    });

    it("shows the original price with a strikethrough", () => {
      const product = { ...base, compareAtPrice: 100 };
      render(<ProductCard product={product} />);
      expect(screen.getByText("$100.00")).toBeTruthy();
    });

    it("hides the discount badge when compareAtPrice is not set", () => {
      render(<ProductCard product={base} />);
      expect(screen.queryByText(/-\d+%/)).toBeNull();
    });
  });

  describe("NEW badge", () => {
    it("shows the NEW badge for a new product with no discount", () => {
      const product = { ...base, isNew: true };
      render(<ProductCard product={product} />);
      expect(screen.getByText("NEW")).toBeTruthy();
    });

    it("hides the NEW badge when the product also has a discount", () => {
      const product = { ...base, isNew: true, compareAtPrice: 100 };
      render(<ProductCard product={product} />);
      expect(screen.queryByText("NEW")).toBeNull();
    });

    it("hides the NEW badge when isNew is false", () => {
      render(<ProductCard product={base} />);
      expect(screen.queryByText("NEW")).toBeNull();
    });
  });

  describe("navigation", () => {
    it("calls router.push with the product detail path on press", () => {
      render(<ProductCard product={base} />);
      // Press on the product name — RNTL v13 bubbles the event up to the
      // wrapping Pressable, which fires its onPress handler.
      fireEvent.press(screen.getByText("Sony WH-1000XM5"));
      expect(mockPush).toHaveBeenCalledWith("/product/prod-abc");
    });

    it("uses the product's _id in the navigation path", () => {
      const product = { ...base, _id: "xyz-789" };
      render(<ProductCard product={product} />);
      fireEvent.press(screen.getByText("Sony WH-1000XM5"));
      expect(mockPush).toHaveBeenCalledWith("/product/xyz-789");
    });
  });
});
