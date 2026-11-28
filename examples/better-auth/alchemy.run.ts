import * as Cloudflare from "@alchemy.run/cloudflare";
import * as Alchemy from "alchemy";
import { Config, Effect } from "effect";

export default Alchemy.Stack(
  "better-auth-example",
  { providers: Cloudflare.providers(), state: Alchemy.localState() },
  Effect.gen(function* () {
    const site = new URL(yield* Config.String("SITE_URL"));
    const host = site.hostname;
    const worker = yield* Cloudflare.Worker("Site", {
      main: "./src/worker.ts",
      env: {
        DB: yield* Cloudflare.D1.Database("DB", { migrations: "./migrations" }),
        SITE_URL: site.origin,
        BETTER_AUTH_SECRET: yield* Config.Redacted("BETTER_AUTH_SECRET"),
      },
      // On workers.dev the first label is the Worker's name; any other host is a custom domain.
      ...(host.endsWith(".workers.dev")
        ? { name: host.slice(0, host.indexOf(".")) }
        : { domain: host, workersDev: false }),
    });
    return { url: worker.url };
  }),
);
