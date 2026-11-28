// The stack of the public identity broker. The stage `prod` deploys the Worker of src/broker.ts at
// https://login.samebase.com. A stage `pr-<number>` deploys only the pages (src/preview.ts) on
// workers.dev. The stack is named after the repository; its state is in the Cloudflare account's
// state store (`alchemy-state-store`). A run needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID;
// `prod` also needs the broker's secrets GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
// AUTH_GITHUB_CLIENT_ID, AUTH_GITHUB_CLIENT_SECRET, IDENTITY_BROKER_KEYS and
// IDENTITY_BROKER_MODERATION_KEY.
import { execFileSync } from "node:child_process";
import process from "node:process";
import * as Cloudflare from "@alchemy.run/cloudflare";
import * as GitHub from "@alchemy.run/github";
import { withRunRecord } from "@samebase/alchemy-kit/run-record";
import * as Alchemy from "alchemy";
import * as Output from "alchemy/Output";
import { Config, Effect, Layer } from "effect";
import Broker from "./src/broker.ts";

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
  {
    providers: Layer.mergeAll(Cloudflare.providers(), GitHub.providers()),
    state: withRunRecord(Cloudflare.state()),
  },
  Effect.gen(function* () {
    const { stage } = yield* Alchemy.Stack;
    // A preview has only the pages: Google and GitHub accept only the callback address of prod.
    if (/^pr-\d+$/.test(stage)) {
      const preview = yield* Cloudflare.Worker("PagesPreview", {
        main: "./src/preview.ts",
        name: `public-identity-broker-${stage}`,
      });
      const github = yield* GitHub.GitHubEnv;
      if (github?.pr !== undefined) {
        yield* GitHub.Comment("PreviewComment", {
          owner: github.owner,
          repository: github.repository,
          issueNumber: github.pr,
          body: Output.interpolate`Preview of the pages at ${github.sha.slice(0, 7)}: [home](${preview.url}/), [terms](${preview.url}/terms), [privacy](${preview.url}/privacy). No sign-in.`,
          allowDelete: true,
        });
      }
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
    return { url: broker.url };
  }),
);
