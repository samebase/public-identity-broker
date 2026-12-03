# Better Auth example

A Cloudflare Worker that signs in with Google through `https://login.samebase.com`, with
[Better Auth](https://www.better-auth.com) and its Generic OAuth plugin. Users and sessions are in
D1. There is no registration and no client secret: the site's `client_id` is the address of its
`/oauth-client.json`. It is live at `https://better-auth-example.tsx.md`.

- `src/worker.ts`: the client file, the Better Auth options, and the page.
- `alchemy.run.ts`: the Worker and its D1 database, deployed with [Alchemy](https://alchemy.run).
- `migrations/0001_better_auth.sql`: Better Auth's tables, written by its CLI (`pnpm run generate`).
  The deploy applies them.

## Deploy

1. Clone this repository and run `pnpm install` at its root.
2. Make a `.env` file in this folder:

   ```sh
   SITE_URL=https://app.example.com
   BETTER_AUTH_SECRET=<the output of openssl rand -hex 32>
   ```

   `SITE_URL` is the site's address. A host on a zone of your Cloudflare account becomes the
   Worker's custom domain. For a `workers.dev` address, such as
   `https://my-app.<your subdomain>.workers.dev`, the first label is the Worker's name.

3. `pnpm run deploy` in this folder. The first run asks you to sign in to Cloudflare.

Open the address and choose **Sign in with Google**. **Delete my account** removes the user, their
sessions and their account from the database. `pnpm run destroy` removes the Worker and its
database.

## The client file

The broker's page shows the host of your site, not `client_name`. The broker reads the file again
after its `Cache-Control: max-age`, one day here.

## Show GitHub too

`authorizationUrlParams` in `src/worker.ts` has `connector: "google"`, so the broker shows only
Google. Use `"google github"` for both, or remove the line to show every provider of the broker, and
change the button's text.
