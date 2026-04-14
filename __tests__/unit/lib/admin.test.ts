/**
 * @jest-environment node
 */

// jest.mock is hoisted above variable declarations by Babel. Use jest.fn()
// directly in the factory and retrieve the reference via jest.requireMock()
// after hoisting has settled.

jest.mock("@/lib/auth", () => ({
  auth: { api: { getSession: jest.fn() } },
}));

import { requireAdmin, requireAuth } from "@/lib/admin";

// Retrieve the mock function created inside the factory
const mockGetSession: jest.Mock = jest.requireMock("@/lib/auth").auth.api.getSession;

function makeRequest(headers: Record<string, string> = {}): Request {
  return new Request("http://localhost/api/test", { headers });
}

describe("requireAuth", () => {
  beforeEach(() => mockGetSession.mockReset());

  it("returns the session when the user is authenticated", async () => {
    const session = { user: { id: "1", email: "user@example.com" } };
    mockGetSession.mockResolvedValue(session);

    const result = await requireAuth(makeRequest());
    expect(result).toEqual(session);
  });

  it("returns null when there is no active session", async () => {
    mockGetSession.mockResolvedValue(null);

    const result = await requireAuth(makeRequest());
    expect(result).toBeNull();
  });
});

describe("requireAdmin", () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    mockGetSession.mockReset();
    process.env = { ...ORIGINAL_ENV };
  });

  afterAll(() => {
    process.env = ORIGINAL_ENV;
  });

  it("returns null when there is no active session", async () => {
    mockGetSession.mockResolvedValue(null);
    process.env.ADMIN_EMAILS = "admin@example.com";

    const result = await requireAdmin(makeRequest());
    expect(result).toBeNull();
  });

  it("returns the session when the user email is listed in ADMIN_EMAILS", async () => {
    const session = { user: { id: "1", email: "admin@example.com" } };
    mockGetSession.mockResolvedValue(session);
    process.env.ADMIN_EMAILS = "admin@example.com";

    const result = await requireAdmin(makeRequest());
    expect(result).toEqual(session);
  });

  it("returns null when the user email is not in ADMIN_EMAILS", async () => {
    const session = { user: { id: "2", email: "regular@example.com" } };
    mockGetSession.mockResolvedValue(session);
    process.env.ADMIN_EMAILS = "admin@example.com";

    const result = await requireAdmin(makeRequest());
    expect(result).toBeNull();
  });

  it("handles comma-separated emails with surrounding whitespace", async () => {
    const session = { user: { id: "3", email: "ops@example.com" } };
    mockGetSession.mockResolvedValue(session);
    process.env.ADMIN_EMAILS = " admin@example.com , ops@example.com ";

    const result = await requireAdmin(makeRequest());
    expect(result).toEqual(session);
  });

  it("returns null when ADMIN_EMAILS is not set", async () => {
    const session = { user: { id: "1", email: "user@example.com" } };
    mockGetSession.mockResolvedValue(session);
    delete process.env.ADMIN_EMAILS;

    const result = await requireAdmin(makeRequest());
    expect(result).toBeNull();
  });

  it("returns null when ADMIN_EMAILS is an empty string", async () => {
    const session = { user: { id: "1", email: "user@example.com" } };
    mockGetSession.mockResolvedValue(session);
    process.env.ADMIN_EMAILS = "";

    const result = await requireAdmin(makeRequest());
    expect(result).toBeNull();
  });
});
