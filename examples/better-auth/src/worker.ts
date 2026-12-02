import { betterAuth } from "better-auth";
import { genericOAuth } from "better-auth/plugins/generic-oauth";

export interface Env {
  DB: D1Database;
  /** The site's origin, such as `https://app.example.com`. */
  SITE_URL: string;
  BETTER_AUTH_SECRET: string;
}

const providerId = "samebase";
const clientPath = "/oauth-client.json";
// Sign-in answers hold one-time values: no cache keeps them and no Referer header names them.
const privateHeaders = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };

/** The Client ID Metadata Document: the broker reads it, and its address is the `client_id`. */
export function clientMetadata(origin: string) {
  return {
    client_id: `${origin}${clientPath}`,
    client_name: "Better Auth example",
    redirect_uris: [`${origin}/api/auth/callback/${providerId}`],
    token_endpoint_auth_methods_supported: ["none"],
  };
}

/** Better Auth's options without the database and the secret, which `auth.ts` shares. */
export function authOptions(origin: string) {
  return {
    baseURL: origin,
    user: { deleteUser: { enabled: true } },
    // A session of any age may delete its user: there is no password to confirm with.
    session: { freshAge: 0 },
    plugins: [
      genericOAuth({
        config: [
          {
            providerId,
            clientId: `${origin}${clientPath}`,
            discoveryUrl: "https://login.samebase.com/.well-known/openid-configuration",
            tokenEndpointAuth: { method: "none" },
            pkce: true,
            requireIdTokenVerification: true,
            scopes: ["openid", "email", "profile"],
            // Not OpenID Connect: the broker shows only these providers ("google github" for both).
            authorizationUrlParams: { connector: "google" },
          },
        ],
      }),
    ],
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = new URL(env.SITE_URL).origin;
    const { pathname } = new URL(request.url);
    if (pathname === clientPath) {
      return Response.json(clientMetadata(origin), {
        headers: { "Cache-Control": "public, max-age=86400" },
      });
    }

    const auth = betterAuth({
      ...authOptions(origin),
      database: env.DB,
      secret: env.BETTER_AUTH_SECRET,
    });
    if (pathname.startsWith("/api/auth/")) {
      const answer = await auth.handler(request);
      const response = new Response(answer.body, answer);
      for (const [name, value] of Object.entries(privateHeaders)) response.headers.set(name, value);
      return response;
    }
    if (request.method === "POST") {
      if (request.headers.get("Origin") !== origin) return new Response(null, { status: 403 });
      const headers = new Headers({ Location: "/", ...privateHeaders });
      if (pathname === "/sign-in") {
        const result = await auth.api.signInSocial({
          headers: request.headers,
          body: { provider: providerId, callbackURL: "/" },
          returnHeaders: true,
        });
        if (result.response.url !== undefined) headers.set("Location", result.response.url);
        for (const cookie of result.headers.getSetCookie()) headers.append("Set-Cookie", cookie);
      } else if (pathname === "/sign-out") {
        const result = await auth.api.signOut({ headers: request.headers, returnHeaders: true });
        for (const cookie of result.headers.getSetCookie()) headers.append("Set-Cookie", cookie);
      } else if (pathname === "/delete-account") {
        // Removes the user, each of their sessions, and the account with the tokens of the sign-in.
        if (await auth.api.getSession({ headers: request.headers })) {
          const result = await auth.api.deleteUser({
            headers: request.headers,
            body: {},
            returnHeaders: true,
          });
          for (const cookie of result.headers.getSetCookie()) headers.append("Set-Cookie", cookie);
        }
      } else {
        return new Response("Not found", { status: 404 });
      }
      return new Response(null, { status: 303, headers });
    }
    if (pathname !== "/") return new Response("Not found", { status: 404 });

    const session = await auth.api.getSession({ headers: request.headers });
    const body = session
      ? `<p>${escape(session.user.name)}</p>
<p>${escape(session.user.email)}</p>
<p>This site keeps your name, email address and the address of your picture in its own database.</p>
<form method="post" action="/sign-out"><button>Sign out</button></form>
<form method="post" action="/delete-account"><button>Delete my account</button></form>`
      : `<form method="post" action="/sign-in"><button>Sign in with Google</button></form>`;
    return new Response(
      `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Better Auth example</title>
<body style="font: 1rem/1.5 system-ui, sans-serif; max-width: 30rem; margin: 3rem auto; padding: 0 1rem">
<h1>Better Auth example</h1>
${body}
</body>
</html>`,
      // No `Referrer-Policy: no-referrer` here: a browser then sends the forms with `Origin: null`.
      { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
    );
  },
};

function escape(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
