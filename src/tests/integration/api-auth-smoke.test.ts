import { beforeEach, describe, expect, it, vi } from "vitest";

const authenticateWithPasswordMock = vi.fn();
const createAuthSessionCookiesMock = vi.fn();
const revalidatePathMock = vi.fn();
const revalidateTagMock = vi.fn();
const redirectMock = vi.fn((path: string) => {
  throw new Error(`REDIRECT:${path}`);
});
const cookieSetMock = vi.fn();

vi.mock("@/lib/firebase/identity-toolkit", () => ({
  authenticateWithPassword: authenticateWithPasswordMock,
}));

vi.mock("@/lib/firebase/server-session", () => ({
  createAuthSessionCookies: createAuthSessionCookiesMock,
}));

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
  revalidateTag: revalidateTagMock,
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    set: cookieSetMock,
  })),
  headers: vi.fn(async () => new Headers({
    "accept-language": "pt-BR",
    "x-forwarded-for": "127.0.0.1",
  })),
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

describe("auth actions smoke", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    authenticateWithPasswordMock.mockRejectedValue(new Error("invalid credentials"));
  });

  it("returns an action error for invalid sign-in credentials", async () => {
    const { signInAction } = await import("@/app/actions/auth");
    const formData = new FormData();
    formData.set("email", "user@example.com");
    formData.set("password", "password123");

    await expect(signInAction({ error: null }, formData)).resolves.toEqual({
      error: "Credenciais inválidas.",
    });
  });

  it("creates session cookies and redirects after sign-in", async () => {
    authenticateWithPasswordMock.mockResolvedValue({ idToken: "id-token" });
    const { signInAction } = await import("@/app/actions/auth");
    const formData = new FormData();
    formData.set("email", "user@example.com");
    formData.set("password", "password123");

    await expect(signInAction({ error: null }, formData)).rejects.toThrow("REDIRECT:/knowledge");
    expect(createAuthSessionCookiesMock).toHaveBeenCalledWith("id-token", "pt-BR");
    expect(revalidatePathMock).toHaveBeenCalledWith("/", "layout");
  });

  it("clears auth cookies and redirects on sign-out", async () => {
    const { signOutAction } = await import("@/app/actions/auth");

    await expect(signOutAction()).rejects.toThrow("REDIRECT:/");
    expect(cookieSetMock).toHaveBeenCalledWith("__session", "", expect.objectContaining({ maxAge: 0 }));
    expect(cookieSetMock).toHaveBeenCalledWith("tk_workspace_id", "", expect.objectContaining({ maxAge: 0 }));
    expect(revalidatePathMock).toHaveBeenCalledWith("/", "layout");
  });
});
