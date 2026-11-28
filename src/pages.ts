import { Effect } from "effect";
import * as HttpServerRequest from "effect/http/HttpServerRequest";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import { privacy, terms } from "./legal.ts";

const REPOSITORY = "https://github.com/samebase/public-identity-broker";

const style = `
  :root { color-scheme: light dark; --fg: #18181b; --muted: #71717a; --bg: #fafafa;
    --line: #e4e4e7; --slate: #394447; --slate-fg: #fff; }
  @media (prefers-color-scheme: dark) {
    :root { --fg: #fafafa; --muted: #a1a1aa; --bg: #09090b; --line: #27272a;
      --slate: #fafafa; --slate-fg: #18181b; }
  }
  body { margin: 0; color: var(--fg); background: var(--bg);
    font: 16px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; }
  .frame { width: calc(100% - 2rem); margin: 0 auto; }
  h1 { margin: 0; font-weight: 700; letter-spacing: -0.03em; line-height: 1.15; }
  a { color: inherit; text-underline-offset: 0.2em; text-decoration-thickness: 1px; }
  a:focus-visible { outline: 2px solid var(--fg); outline-offset: 2px; }
  footer { display: flex; flex-wrap: wrap; gap: 0.25rem 1.25rem; align-items: center;
    margin-top: 3rem; font-size: 0.75rem; }
  footer a { color: var(--muted); text-decoration: none; }
  footer a:hover { color: var(--fg); }
  /* The standard Samebase mark: the square, the name in bold, an underline on hover. */
  .samebase span { border-bottom: 1px solid transparent; white-space: nowrap; }
  .samebase:hover span { border-bottom-color: currentColor; }
  .samebase svg { display: inline-block; width: 0.75em; height: 0.75em; margin-right: 0.15em;
    vertical-align: baseline; }

  .home { display: grid; min-height: 100svh; place-items: center; }
  .home .frame { max-width: 38rem; padding: 2rem 0; text-align: center; }
  .home .name { margin: 0 0 1rem; font-weight: 600; }
  .home h1 { font-size: clamp(1.75rem, 5vw, 2.25rem); }
  .home footer { justify-content: center; }
  .lead { margin: 1rem 0 0; color: var(--muted); font-size: 1.0625rem; }
  .cta { display: flex; flex-wrap: wrap; gap: 1.25rem; align-items: center; justify-content: center;
    margin-top: 1.75rem; }
  .button { display: inline-flex; align-items: center; min-height: 2.5rem; padding: 0 1.125rem;
    color: var(--slate-fg); background: var(--slate); font-size: 0.9375rem; font-weight: 600;
    text-decoration: none; }

  .text .frame { max-width: 40rem; padding: 2rem 0 2.5rem; overflow-wrap: break-word; }
  .text .back { color: var(--muted); font-size: 0.875rem; text-decoration: none; }
  .text .back:hover { color: var(--fg); }
  .text h1 { margin-top: 2rem; font-size: clamp(1.625rem, 5vw, 2rem); }
  .text .date { margin: 0.5rem 0 0; color: var(--muted); font-size: 0.875rem; }
  .text h2 { margin: 2.25rem 0 0; font-size: 1.0625rem; line-height: 1.4; }
  .text p, .text ul { margin: 0.75rem 0 0; }
  .text ul { padding-left: 1.25rem; }
  .text li + li { margin-top: 0.375rem; }
`;

const footer = `<footer>
<a href="/privacy">Privacy</a>
<a href="/terms">Terms</a>
<a class="samebase" href="https://samebase.com" target="_blank" rel="noopener noreferrer"><span><b><svg viewBox="0 0 60 60" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0h60v60H0z M20 20h20v20H20z" fill="currentColor" fill-rule="evenodd"/></svg>Samebase</b></span></a>
</footer>`;

/** A whole page of this host: the shared look around `body`, centered for `home`. */
const document = (args: {
  readonly kind: "home" | "text";
  readonly title: string;
  readonly description: string;
  readonly body: string;
}) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${args.title}</title>
<meta name="description" content="${args.description}">
<style>${style}</style>
</head>
<body class="${args.kind}"><div class="frame">
${args.body}
${footer}
</div></body>
</html>
`;

/** A page of text: a link home, the title, its date, and the sections. */
const textPage = (page: {
  readonly title: string;
  readonly description: string;
  readonly date: string;
  readonly body: string;
}) =>
  document({
    kind: "text",
    title: page.title,
    description: page.description,
    body: `<a class="back" href="/">Samebase Login</a>
<h1>${page.title}</h1>
<p class="date">${page.date}</p>
${page.body}`,
  });

/** The HTML of each page, by path. */
const pages = new Map([
  [
    "/",
    document({
      kind: "home",
      title: "Samebase Login",
      description:
        "Google and GitHub sign-in for any site, with no registration and no client secret.",
      body: `<p class="name">Samebase Login</p>
<h1>Google and GitHub sign-in for any site</h1>
<p class="lead">An OpenID Connect provider that implements <a href="https://datatracker.ietf.org/doc/draft-ietf-oauth-client-id-metadata-document/">OAuth Client ID Metadata Documents</a>: your site's client id is the URL of a JSON file on your site. No registration, no client secret.</p>
<div class="cta">
<a class="button" href="${REPOSITORY}#add-sign-in-to-your-site">Read the guide</a>
<a href="${REPOSITORY}">Source on GitHub</a>
</div>`,
    }),
  ],
  ["/terms", textPage(terms)],
  ["/privacy", textPage(privacy)],
]);

/** The icon of samebase.com, its 32 px PNG. A browser asks for it on every page of this host. */
const icon = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAABmJLR0QA/wD/AP+gvaeTAAAAU0lEQVRIiWP8//8/Ay0BE01NHxYWsCBzrFw9qGLosd074OyhH0SjFowAC1gIK0FN18iAmHwz9INo1IIRYAFR+YCSemLoB9GoBSPAAsbRtumAWwAAJY0NBvWVM2kAAAAASUVORK5CYII=",
  ),
  (char) => char.charCodeAt(0),
);

/**
 * The broker with the pages of this host, for a person who opens them: `/`, `/terms`, `/privacy`,
 * and the icon at `/favicon.ico`.
 */
export const withPages = <E, R>(
  fetch: Effect.Effect<HttpServerResponse.HttpServerResponse, E, R>,
) =>
  Effect.gen(function* () {
    const request = yield* HttpServerRequest.HttpServerRequest;
    const head = request.method === "HEAD";
    if (request.method !== "GET" && !head) {
      return yield* fetch;
    }
    const path = request.url.split("?", 1)[0] ?? "";
    if (path === "/favicon.ico") {
      return HttpServerResponse.uint8Array(head ? new Uint8Array() : icon, {
        contentType: "image/png",
        headers: { "cache-control": "public, max-age=86400" },
      });
    }
    const page = pages.get(path);
    if (page === undefined) {
      return yield* fetch;
    }
    return HttpServerResponse.text(head ? "" : page, {
      contentType: "text/html; charset=utf-8",
      headers: { "cache-control": "public, max-age=3600" },
    });
  });
