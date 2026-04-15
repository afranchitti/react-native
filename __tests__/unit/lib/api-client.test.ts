/**
 * @jest-environment node
 */

// jest.mock is Babel-hoisted above variable declarations, so the factory must
// not reference module-scope variables (they'd be undefined when the factory
// runs). Use jest.fn() directly inside the factory, then retrieve the
// reference via jest.requireMock() after hoisting has settled.

jest.mock("@/lib/auth-client", () => ({
  authClient: { getCookie: jest.fn() },
}));

import { api } from "@/lib/api-client";

// Get a typed reference to the hoisted mock function
const mockGetCookie: jest.Mock = jest.requireMock("@/lib/auth-client").authClient.getCookie;

const mockFetch = jest.fn();
(global as unknown as { fetch: jest.Mock }).fetch = mockFetch;

function okResponse(body: unknown): Promise<Response> {
  return Promise.resolve({
    ok: true,
    json: () => Promise.resolve(body),
  } as Response);
}

function errorResponse(status: number, body: unknown = {}): Promise<Response> {
  return Promise.resolve({
    ok: false,
    status,
    json: () => Promise.resolve(body),
  } as Response);
}

describe("api client", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    mockGetCookie.mockReset();
  });

  describe("request headers", () => {
    it("includes Cookie header when a session cookie is present", async () => {
      mockGetCookie.mockReturnValue("better-auth.session=abc123");
      mockFetch.mockReturnValue(okResponse({}));

      await api.get("/api/products");

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit & { headers: Record<string, string> }];
      expect(init.headers["Cookie"]).toBe("better-auth.session=abc123");
    });

    it("omits Cookie header when no session cookie", async () => {
      mockGetCookie.mockReturnValue(null);
      mockFetch.mockReturnValue(okResponse({}));

      await api.get("/api/products");

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit & { headers: Record<string, string> }];
      expect(init.headers).not.toHaveProperty("Cookie");
    });

    it("always sends Content-Type: application/json", async () => {
      mockGetCookie.mockReturnValue(null);
      mockFetch.mockReturnValue(okResponse({}));

      await api.get("/api/products");

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit & { headers: Record<string, string> }];
      expect(init.headers["Content-Type"]).toBe("application/json");
    });

    it("sets credentials to omit (cookie is injected manually)", async () => {
      mockGetCookie.mockReturnValue(null);
      mockFetch.mockReturnValue(okResponse({}));

      await api.get("/api/products");

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(init.credentials).toBe("omit");
    });
  });

  describe("api.get", () => {
    it("sends a GET request and returns parsed JSON", async () => {
      mockGetCookie.mockReturnValue(null);
      mockFetch.mockReturnValue(okResponse({ products: [] }));

      const result = await api.get<{ products: unknown[] }>("/api/products");

      expect(result).toEqual({ products: [] });
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });
  });

  describe("api.post", () => {
    it("sends a POST request with a JSON-serialised body", async () => {
      mockGetCookie.mockReturnValue(null);
      mockFetch.mockReturnValue(okResponse({ success: true }));

      await api.post("/api/cart", { productId: "p1", quantity: 2 });

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(init.method).toBe("POST");
      expect(init.body).toBe(JSON.stringify({ productId: "p1", quantity: 2 }));
    });
  });

  describe("api.put", () => {
    it("sends a PUT request with a JSON-serialised body", async () => {
      mockGetCookie.mockReturnValue(null);
      mockFetch.mockReturnValue(okResponse({ success: true }));

      await api.put("/api/cart/item-1", { quantity: 5 });

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(init.method).toBe("PUT");
      expect(init.body).toBe(JSON.stringify({ quantity: 5 }));
    });
  });

  describe("api.delete", () => {
    it("sends a DELETE request", async () => {
      mockGetCookie.mockReturnValue(null);
      mockFetch.mockReturnValue(okResponse({ success: true }));

      await api.delete("/api/cart/item-1");

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(init.method).toBe("DELETE");
    });
  });

  describe("error handling", () => {
    it("throws the server error message on a non-ok response", async () => {
      mockGetCookie.mockReturnValue(null);
      mockFetch.mockReturnValue(errorResponse(401, { error: "Unauthorized" }));

      await expect(api.get("/api/cart")).rejects.toThrow("Unauthorized");
    });

    it("falls back to 'HTTP <status>' when the response body has no error field", async () => {
      mockGetCookie.mockReturnValue(null);
      mockFetch.mockReturnValue(errorResponse(500, {}));

      await expect(api.get("/api/orders")).rejects.toThrow("HTTP 500");
    });

    it("falls back to 'HTTP <status>' when JSON parsing of the error body fails", async () => {
      mockGetCookie.mockReturnValue(null);
      mockFetch.mockReturnValue(
        Promise.resolve({
          ok: false,
          status: 503,
          json: () => Promise.reject(new Error("invalid json")),
        } as Response),
      );

      await expect(api.get("/api/products")).rejects.toThrow("HTTP 503");
    });
  });
});
