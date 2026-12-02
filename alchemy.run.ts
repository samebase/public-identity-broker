// The stack of the public identity broker. The stage `prod` deploys the Worker of src/broker.ts at
// https://login.samebase.com, and examples/better-auth as the demo at
// https://better-auth-example.tsx.md. A stage `pr-<number>` deploys only the pages (src/preview.ts)
// on workers.dev. The stack is named after the repository; its state is in the Cloudflare account's
// state store (`alchemy-state-store`). A run needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID;
// `prod` also needs the broker's secrets GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
// AUTH_GITHUB_CLIENT_ID, AUTH_GITHUB_CLIENT_SECRET, IDENTITY_BROKER_KEYS and
// IDENTITY_BROKER_MODERATION_KEY, and the demo's BETTER_AUTH_SECRET.
import { execFileSync } from "node:child_process";
import process from "node:process";
import * as Cloudflare from "@alchemy.run/cloudflare";
import { withRunRecord } from "@samebase/alchemy-kit/run-record";
import * as Alchemy from "alchemy";
import { Config, Effect } from "effect";
import Broker from "./src/broker.ts";
import PagesPreview from "./src/preview.ts";

/** The GitHub repository, `owner/name`: GITHUB_REPOSITORY in Actions, else the origin remote. */
const repository =
  process.env["GITHUB_REPOSITORY"] ??
  /[:/]([^/:]+\/[^/]+?)(?:\.git)?$/.exec(
    execFileSync("git", ["remote", "get-url", "origin"], { encoding: "utf8" }).trim(),
  )?.[1];
if (repository === undefined) {
  throw new Error("Set GITHUB_REPOSITORY to owner/name: the origin remote names no repository.");
}

export default Alchemy.Stack(
  repository,
  { providers: Cloudflare.providers(), state: withRunRecord(Cloudflare.state()) },
  Effect.gen(function* () {
    const { stage } = yield* Alchemy.Stack;
    // A preview has only the pages: Google and GitHub accept only the callback address of prod.
    if (/^pr-\d+$/.test(stage)) {
      const preview = yield* PagesPreview;
      return { url: preview.url };
    }
    if (stage !== "prod") {
      throw new Error(`The stages are prod and pr-<number>. The stage ${stage} is not deployed.`);
    }
    const broker = yield* Broker;
    // The broker reads the moderation key in each request, so the stack binds it.
    yield* broker.bind("ModerationKey", {
      env: {
        IDENTITY_BROKER_MODERATION_KEY: yield* Config.Redacted("IDENTITY_BROKER_MODERATION_KEY"),
      },
    });
    // The demo of examples/better-auth, with the env of that example's own stack.
    yield* Cloudflare.Worker("BetterAuthExample", {
      main: "./examples/better-auth/src/worker.ts",
      name: "better-auth-example",
      domain: "better-auth-example.tsx.md",
      workersDev: false,
      env: {
        DB: yield* Cloudflare.D1.Database("BetterAuthExampleDB", {
          migrations: "./examples/better-auth/migrations",
        }),
        SITE_URL: "https://better-auth-example.tsx.md",
        BETTER_AUTH_SECRET: yield* Config.Redacted("BETTER_AUTH_SECRET"),
      },
    });
    return { url: broker.url };
  }),
);
