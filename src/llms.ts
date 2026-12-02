// The machine-readable guide at `/llms.txt`, for coding agents and LLMs integrating a site with
// Samebase Login. Keep every rule aligned with `@samebase/identity-broker`, `src/broker.ts`, and
// `src/limit.ts`.

export const llmsTxt = `# Samebase Login

> Google and GitHub OpenID Connect sign-in at https://login.samebase.com with no registration and no client secret. A site identifies itself by hosting a JSON file on its own HTTPS origin (OAuth Client ID Metadata Documents, draft-ietf-oauth-client-id-metadata-document-03). Samebase Login keeps no user accounts and returns a standard signed OIDC id_token.

## Quick integration

1. Serve a JSON file on your site's HTTPS origin (for example https://app.example.com/oauth-client.json) with \`Cache-Control: public, max-age=86400\`:

\`\`\`json
{
  "client_id": "https://app.example.com/oauth-client.json",
  "client_name": "My app",
  "redirect_uris": ["https://app.example.com/auth/callback"],
  "token_endpoint_auth_methods_supported": ["none"]
}
\`\`\`

2. Point any standard OpenID Connect client at:
- Issuer: \`https://login.samebase.com\`
- Discovery: \`https://login.samebase.com/.well-known/openid-configuration\`
- \`client_id\`: the exact URL of your JSON file
- Auth method: public client (\`none\`, no client secret)
- Flow: authorization code with PKCE (\`S256\`), \`state\`, and \`nonce\`
- Scopes: \`openid email profile\`

## Rules and gotchas

- Exact \`client_id\` match: \`client_id\` must match the file's URL character for character, with lowercase scheme and host, no query string, and no explicit port.
- Redirect URIs: must be \`https://\` on the exact same origin as the metadata file. Up to 8 are kept; loopback or other origins are ignored.
- Provider selection (\`connector\`): append \`connector=google\` or \`connector=github\` (or \`connector=google github\`) to \`/authorize\` to restrict which provider buttons appear. Without it, both Google and GitHub are shown. Unknown connector names return 400. This is not a standard OIDC parameter.
- User identifier (\`sub\`): format is \`google:<provider_user_id>\` or \`github:<provider_user_id>\`, consistent across any broker running \`@samebase/identity-broker\`.
- Browser-only / SPA apps: supported. Discovery, JWKS, \`/token\`, and \`/userinfo\` send \`Access-Control-Allow-Origin: *\`, so public PKCE works directly from the browser.
- Caching and limits: metadata is re-fetched after its \`Cache-Control: max-age\` (default 1 hour, capped at 24 hours). Limits are 30 \`/authorize\` requests per minute per caller and 5 client documents per host.
- Unsupported parameters: \`max_age\` (forced recent login) is refused because Google and GitHub do not confirm auth time.
- Sign-in screen: shows your site's validated hostname, not \`client_name\`.
- App response headers: send \`Cache-Control: no-store\` and \`Referrer-Policy: no-referrer\` on sign-in start and callback responses.

## Examples and links

- [Guide and README](https://github.com/samebase/public-identity-broker#readme): \`openid-client\` snippet and full setup instructions
- [Better Auth + Cloudflare Workers + D1 example](https://github.com/samebase/public-identity-broker/tree/main/examples/better-auth): complete working app using \`genericOAuth\` with \`connector=google\`, live at https://better-auth-example.tsx.md
- [OpenID Configuration](https://login.samebase.com/.well-known/openid-configuration): live OIDC discovery metadata
- [Privacy Notice](https://login.samebase.com/privacy) and [Terms](https://login.samebase.com/terms)
- [Self-hostable engine (@samebase/identity-broker)](https://github.com/samebase/samebase/tree/main/packages/identity-broker): Apache-2.0 source and full CIMD specification notes
`;
