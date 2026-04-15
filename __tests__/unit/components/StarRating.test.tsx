import React from "react";
import { render, screen } from "@testing-library/react-native";
import { StarRating } from "@/components/StarRating";

// Render each FontAwesome icon as accessible text so we can query by testID
jest.mock("@expo/vector-icons", () => {
  const React = require("react");
  const { Text } = require("react-native");
  return {
    FontAwesome: ({ name }: { name: string }) =>
      React.createElement(Text, { testID: `fa-${name}` }, name),
  };
});

describe("StarRating", () => {
  describe("full stars", () => {
    it("renders 5 full stars for a perfect 5.0 rating", () => {
      render(<StarRating rating={5} />);
      expect(screen.getAllByTestId("fa-star")).toHaveLength(5);
      expect(screen.queryAllByTestId("fa-star-half-o")).toHaveLength(0);
      expect(screen.queryAllByTestId("fa-star-o")).toHaveLength(0);
    });

    it("renders 3 full stars and 2 empty stars for a 3.0 rating", () => {
      render(<StarRating rating={3} />);
      expect(screen.getAllByTestId("fa-star")).toHaveLength(3);
      expect(screen.queryAllByTestId("fa-star-half-o")).toHaveLength(0);
      expect(screen.getAllByTestId("fa-star-o")).toHaveLength(2);
    });

    it("renders 1 full star and 4 empty stars for a 1.0 rating", () => {
      render(<StarRating rating={1} />);
      expect(screen.getAllByTestId("fa-star")).toHaveLength(1);
      expect(screen.getAllByTestId("fa-star-o")).toHaveLength(4);
    });
  });

  describe("half star", () => {
    it("renders 3 full, 1 half, and 1 empty star for a 3.5 rating", () => {
      render(<StarRating rating={3.5} />);
      expect(screen.getAllByTestId("fa-star")).toHaveLength(3);
      expect(screen.getAllByTestId("fa-star-half-o")).toHaveLength(1);
      expect(screen.getAllByTestId("fa-star-o")).toHaveLength(1);
    });

    it("renders 0 full, 1 half, and 4 empty stars for a 0.5 rating", () => {
      render(<StarRating rating={0.5} />);
      expect(screen.queryAllByTestId("fa-star")).toHaveLength(0);
      expect(screen.getAllByTestId("fa-star-half-o")).toHaveLength(1);
      expect(screen.getAllByTestId("fa-star-o")).toHaveLength(4);
    });

    it("renders 4 full, 1 half, and 0 empty stars for a 4.7 rating", () => {
      // 4.7: full = 4, hasHalf = (4.7 - 4 = 0.7 >= 0.5) = true
      render(<StarRating rating={4.7} />);
      expect(screen.getAllByTestId("fa-star")).toHaveLength(4);
      expect(screen.getAllByTestId("fa-star-half-o")).toHaveLength(1);
      expect(screen.queryAllByTestId("fa-star-o")).toHaveLength(0);
    });
  });

  describe("empty stars", () => {
    it("renders 5 empty stars for a 0.0 rating", () => {
      render(<StarRating rating={0} />);
      expect(screen.queryAllByTestId("fa-star")).toHaveLength(0);
      expect(screen.queryAllByTestId("fa-star-half-o")).toHaveLength(0);
      expect(screen.getAllByTestId("fa-star-o")).toHaveLength(5);
    });
  });

  describe("review count", () => {
    it("shows the review count when provided", () => {
      render(<StarRating rating={4} reviewCount={42} />);
      expect(screen.getByText("(42)")).toBeTruthy();
    });

    it("shows zero reviews as '(0)'", () => {
      render(<StarRating rating={3} reviewCount={0} />);
      expect(screen.getByText("(0)")).toBeTruthy();
    });

    it("formats thousands using the runtime locale (contains the digits)", () => {
      // toLocaleString output varies by Node.js locale ("1,234" vs "1 234")
      // so we match on the digits only to keep the test env-agnostic.
      render(<StarRating rating={4} reviewCount={1234} />);
      expect(screen.getByText(/1.234/)).toBeTruthy();
    });

    it("does not render review count text when reviewCount is omitted", () => {
      render(<StarRating rating={4} />);
      expect(screen.queryByText(/\(\d/)).toBeNull();
    });
  });
});
