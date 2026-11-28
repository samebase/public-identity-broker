// The Worker of a pull request's preview: the pages of src/pages.ts and nothing else. It holds no
// secret and no store, and it signs no one in.
import { pages } from "./pages.ts";

export default {
  fetch(request) {
    const page = pages.get(new URL(request.url).pathname);
    if (page === undefined || (request.method !== "GET" && request.method !== "HEAD")) {
      return new Response("Not found", { status: 404, headers: { "x-robots-tag": "noindex" } });
    }
    return new Response(request.method === "HEAD" ? null : page, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "x-robots-tag": "noindex",
      },
    });
  },
} satisfies ExportedHandler;
