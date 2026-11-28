// The Worker of a pull request's preview: the pages of src/pages.ts and nothing else.
import * as Cloudflare from "@alchemy.run/cloudflare";
import { Effect } from "effect";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import { withPages } from "./pages.ts";

export default Cloudflare.Worker(
  "PagesPreview",
  { main: import.meta.url },
  Effect.succeed({
    fetch: withPages(Effect.succeed(HttpServerResponse.text("Not found", { status: 404 }))).pipe(
      // A preview changes with each push, and is not for search engines.
      Effect.map(
        HttpServerResponse.setHeaders({ "cache-control": "no-store", "x-robots-tag": "noindex" }),
      ),
    ),
  }),
);
