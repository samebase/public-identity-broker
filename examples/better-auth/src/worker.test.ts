import { betterAuth } from "better-auth";
import { afterEach, expect, test, vi } from "vitest";
import { authOptions, clientMetadata } from "./worker.ts";

const origin = "https://app.example.com";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("the client file names its own address, one return address on its origin, and a public client", () => {
  expect(clientMetadata(origin)).toStrictEqual({
    client_id: "https://app.example.com/oauth-client.json",
    client_name: "Better Auth example",
    redirect_uris: ["https://app.example.com/api/auth/callback/samebase"],
    token_endpoint_auth_methods_supported: ["none"],
  });
});

test("sign-in goes to the broker with the file's address, only Google, and PKCE S256", async () => {
  // The broker's discovery document, without the network.
  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url !== "https://login.samebase.com/.well-known/openid-configuration") {
      return new Response(null, { status: 404 });
    }
    return Response.json({
      issuer: "https://login.samebase.com",
      authorization_endpoint: "https://login.samebase.com/authorize",
      token_endpoint: "https://login.samebase.com/token",
      userinfo_endpoint: "https://login.samebase.com/userinfo",
      jwks_uri: "https://login.samebase.com/.well-known/jwks.json",
      code_challenge_methods_supported: ["S256"],
      token_endpoint_auth_methods_supported: ["none"],
    });
  });
  const auth = betterAuth({ ...authOptions(origin), secret: "a test secret of 32 characters.." });
  const { url } = await auth.api.signInSocial({ body: { provider: "samebase", callbackURL: "/" } });

  const authorize = new URL(url ?? "");
  expect(`${authorize.origin}${authorize.pathname}`).toBe("https://login.samebase.com/authorize");
  const params = authorize.searchParams;
  expect(params.get("client_id")).toBe(clientMetadata(origin).client_id);
  expect(params.get("redirect_uri")).toBe(clientMetadata(origin).redirect_uris[0]);
  expect(params.get("connector")).toBe("google");
  expect(params.get("code_challenge_method")).toBe("S256");
  expect(params.get("scope")).toBe("openid email profile");
});
