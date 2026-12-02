# Samebase Login

Google and GitHub sign-in for any site, with no registration and no client secret. Samebase Login is
the public service at `https://login.samebase.com`. A site's `client_id` is the address of a small
JSON file on the site's own host
([OAuth Client ID Metadata Document](https://www.ietf.org/archive/id/draft-ietf-oauth-client-id-metadata-document-03.html)).
The service keeps no user accounts: the site gets a standard OpenID Connect `id_token` and owns its
users.

This repository holds:

- **The service:** the Cloudflare Worker at `login.samebase.com`, under
  [its own terms](https://login.samebase.com/terms) and
  [privacy notice](https://login.samebase.com/privacy).
- **The guide:** [Add sign-in to your site](#add-sign-in-to-your-site), and a whole example site in
  [`examples/better-auth`](./examples/better-auth).

The software is the identity broker,
[`@samebase/identity-broker`](https://www.npmjs.com/package/@samebase/identity-broker), with its
CIMD layer. Its source is in
[samebase/samebase](https://github.com/samebase/samebase/tree/main/packages/identity-broker). To run
it on your own host, see [Run your own](#run-your-own).

## Add sign-in to your site

1. Serve this file at an https address on your site, such as
   `https://app.example.com/oauth-client.json`:

   ```json
   {
     "client_id": "https://app.example.com/oauth-client.json",
     "client_name": "My app",
     "redirect_uris": ["https://app.example.com/auth/callback"],
     "token_endpoint_auth_methods_supported": ["none"]
   }
   ```

   `client_id` is the file's address, character for character, with no query, no port, and the host
   in lower case. Each return address is https on the same origin as the file.

2. Set your OpenID Connect library to:
   - issuer `https://login.samebase.com`
   - `client_id`: the file's address
   - no client secret (a public client)
   - the code flow with PKCE (S256), scope `openid email profile`

With [`openid-client`](https://github.com/panva/openid-client):

```ts
import * as client from "openid-client";

const config = await client.discovery(
  new URL("https://login.samebase.com"),
  "https://app.example.com/oauth-client.json",
  undefined,
  client.None(),
);

// Sign in: keep the three values in the user's session, then send the browser to `url`.
const codeVerifier = client.randomPKCECodeVerifier();
const state = client.randomState();
const nonce = client.randomNonce();
const url = client.buildAuthorizationUrl(config, {
  redirect_uri: "https://app.example.com/auth/callback",
  scope: "openid email profile",
  code_challenge: await client.calculatePKCECodeChallenge(codeVerifier),
  code_challenge_method: "S256",
  state,
  nonce,
});

// The callback: `currentUrl` is the URL that the browser came back to.
const tokens = await client.authorizationCodeGrant(config, currentUrl, {
  pkceCodeVerifier: codeVerifier,
  expectedState: state,
  expectedNonce: nonce,
});
const { sub, email, name } = tokens.claims() ?? {};
```

`sub` is `google:<Google's id of the user>` or `github:<GitHub's id of the user>`, the same at every
broker of this package. The user sees the broker's page with your site's host, and chooses Google or
GitHub there, unless the operator has put your host on the list of hosts that skip the page. Send
`prompt=consent` to show the page also then. The broker reads your file at the first sign-in, and
again after its `Cache-Control: max-age` (1 hour without one, at most 24 hours). The package README
has the
[full rules](https://github.com/samebase/samebase/blob/main/packages/identity-broker/README.md#sign-in-with-a-client-id-metadata-document).

[`examples/better-auth`](./examples/better-auth) is a whole site of this kind: a Cloudflare Worker
with [Better Auth](https://www.better-auth.com), users in D1, and one command to deploy. It is live
at `https://better-auth-example.tsx.md`.

### Show only some providers

Add `connector` to the authorize address, with one provider or several separated by spaces:
`connector=google` shows only Google, and `connector=google github` shows both. Without it, the page
shows every provider. The broker refuses a name it does not have. It is not a standard OpenID
Connect parameter. With `openid-client`, add `connector: "google"` to the parameters of
`buildAuthorizationUrl`.

## Run your own

The service is a small deployment of the package: `alchemy.run.ts` is the stack, `src/broker.ts` the
Worker, `src/limit.ts` the limit for each caller, and `src/pages.ts` with `src/legal.ts` the pages.
For your own broker, copy this repository, set your host in `src/broker.ts`, write your own pages,
and set the values of [Operate](#operate).

### Run a private copy

A copy of this repository accepts sites from each domain, on the copy's own Google client, because
of `hosts: "any"` in `src/broker.ts`. To accept only your own sites, name your domains:
`hosts: ["example.com", "*.example.com"]`. To send those sites straight to the provider with no
broker page, add `skipSignInPage: ["example.com", "*.example.com"]`. The package README has the
[rules](https://github.com/samebase/samebase/blob/main/packages/identity-broker/README.md#the-cimd-layer).

## Operate

`.github/workflows/alchemy.yml` deploys the stack of `alchemy.run.ts`, one stage `prod`, on each
push to `main`, or by hand with **Actions**, **alchemy**, **Run workflow**. Saving a secret does not
start a run. The state is in the Cloudflare account's state store (Alchemy's `alchemy-state-store`
Worker), under the stack name `<owner>/<repository>`. A pull request from a branch of this
repository gets a preview of the pages only (`/`, `/terms`, `/privacy`) on workers.dev, with its
address in a comment. Closing it removes the preview. A preview has no sign-in: a provider accepts
only the exact callback address. `prod` also deploys `examples/better-auth` as the demo at
`https://better-auth-example.tsx.md`, with its own D1 database.

The repository settings (**Settings**, **Secrets and variables**, **Actions**):

| Name                             | Kind     | Value                                                                                                                                                                                                                                                                                                                                      |
| -------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CLOUDFLARE_API_TOKEN`           | secret   | A Cloudflare account token: Workers Scripts Write, Account Settings Read and Secrets Store Write (the state store's key) on the account, and Workers Routes Write, DNS Write and Zone Read on the zone `samebase.com`. For the demo, also D1 Write on the account, and Workers Routes Write, DNS Write and Zone Read on the zone `tsx.md`. |
| `CLOUDFLARE_ACCOUNT_ID`          | variable | The account that holds the zone `samebase.com`.                                                                                                                                                                                                                                                                                            |
| `GOOGLE_CLIENT_ID`               | secret   | A Web application client in the Google Auth Platform, with the redirect URI `https://login.samebase.com/connectors/google/callback`.                                                                                                                                                                                                       |
| `GOOGLE_CLIENT_SECRET`           | secret   | That client's secret.                                                                                                                                                                                                                                                                                                                      |
| `IDENTITY_BROKER_KEYS`           | secret   | The signing keys: the key set that the package README's [command](https://github.com/samebase/samebase/blob/main/packages/identity-broker/README.md#environment-variables) prints. Keep a copy: GitHub cannot show it.                                                                                                                     |
| `AUTH_GITHUB_CLIENT_ID`          | secret   | A GitHub OAuth App (**Settings**, **Developer settings**, **OAuth Apps**) with the callback URL `https://login.samebase.com/connectors/github/callback`.                                                                                                                                                                                   |
| `AUTH_GITHUB_CLIENT_SECRET`      | secret   | That app's client secret.                                                                                                                                                                                                                                                                                                                  |
| `IDENTITY_BROKER_MODERATION_KEY` | secret   | A long random value, for example from `openssl rand -hex 32`. Keep a copy: it is the Bearer token of the moderation API.                                                                                                                                                                                                                   |
| `BETTER_AUTH_SECRET`             | secret   | A long random value, for example from `openssl rand -hex 32`. It signs the demo's session cookies.                                                                                                                                                                                                                                         |

### Block a host

The
[moderation API](https://github.com/samebase/samebase/blob/main/packages/identity-broker/README.md#moderation)
is at `https://login.samebase.com/moderation/`, with the moderation key as a Bearer token.
`POST /moderation/host-blocks` with `{ "action": "block", "host": "bad.example" }` stops every
sign-in of the sites on that host; `"unblock"` removes the block. `GET /moderation/host-blocks`
lists the blocks, and `GET /moderation/clients` lists the newest sites.

`POST /moderation/sign-in-page-hosts` with `{ "pattern": "example.com", "skip": true }` lets the
sites on that host skip the broker's page: a sign-in with one provider in `connector` goes straight
to it. `"skip": false` removes the pattern, and `GET /moderation/sign-in-page-hosts` lists the
patterns. A pattern is a host, or `*.` and a host for each subdomain. A wildcard over a public
suffix, such as `*.workers.dev`, is refused.

### Rotate the signing keys

Make a new key set with the command. To keep the tokens of the last minutes valid, add the old
current key to its `keys` as
`{ "kid": <old kid>, "status": "retired", "retiredAt": <now, in ms>, "publicJwk": <the old privateJwk without d, p, q, dp, dq and qi> }`.
Set the secret and run the workflow. The JWKS keeps a retired key for 14 days; drop it at the next
rotation. A set with no retired key works too: only the tokens issued in the last minutes stop
verifying.

### Limits

- **For each caller:** 30 requests to `/authorize` a minute for each IPv4 address or IPv6 /64
  network (`CF-Connecting-IP`). A request over the limit gets 429 with `Retry-After: 60`. The
  counters are Cloudflare's Workers rate limiting binding: they are kept for each Cloudflare
  location and are approximate. Each `/authorize` request can read a site's file and store a client.
- **For each host** (the package's default): 5 sites at a time. One more gets 429.
- **For the whole broker** (the package's defaults): 120 reads of files a minute and 200 new sites
  an hour. More get 429. A site that the broker already knows keeps working when the reads are used
  up.

### What the broker stores, and for how long

- No user accounts, no sessions, no passwords. Each sign-in goes to Google or GitHub again.
- In its Durable Object: a card of each site's file, kept 24 hours after its last good read, or 14
  days after its last sign-in; and short-lived sign-in records (a sign-in lives 10 minutes, an
  access token 5). A cleanup removes the expired rows every 10 minutes. The broker keeps no record
  of who signed in.
- Workers Logs: one JSON line for each event, with no invocation logs, because a callback address
  carries the provider's code.
- Alchemy keeps the Worker's secrets in the state store, encrypted at rest. A holder of the
  Cloudflare token can read them: treat `CLOUDFLARE_API_TOKEN` as an administrator credential.

The Worker's name `public-identity-broker` is the address of all the broker's data: a new name
starts with empty storage.

### Upgrade

Renovate opens a pull request when a new broker or Alchemy version is out. Read the
[broker's changelog](https://github.com/samebase/samebase/blob/main/packages/identity-broker/CHANGELOG.md)
before you merge.

Report a vulnerability in private: see [SECURITY.md](./SECURITY.md).

## License

[MIT](./LICENSE).
