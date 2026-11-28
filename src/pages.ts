import { Effect } from "effect";
import * as HttpServerRequest from "effect/http/HttpServerRequest";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import { privacy, terms } from "./legal.ts";
import { llmsTxt } from "./llms.ts";

const REPOSITORY = "https://github.com/samebase/public-identity-broker";
const ENGINE_REPOSITORY = "https://github.com/samebase/samebase/tree/main/packages/identity-broker";
const DISCOVERY = "https://login.samebase.com/.well-known/openid-configuration";
const MARK = `<svg viewBox="0 0 60 60" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0h60v60H0z M20 20h20v20H20z" fill="currentColor" fill-rule="evenodd"/></svg>`;
const GOOGLE_ICON = `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
const GITHUB_ICON = `<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></svg>`;

const style = `
  :root {
    color-scheme: light dark;
    --bg: #f8f8f7; --surface: #ffffff; --fg: #141413; --muted: #66645e; --subtle: #8d8a82;
    --line: #e5e4df; --line-strong: #cfcdc6; --slate: #394447; --slate-hover: #293134;
    --slate-fg: #fafaf8; --url: #0f5f6e;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #0c0d0e; --surface: #141618; --fg: #f4f4f2; --muted: #9b9fa3; --subtle: #71767b;
      --line: #23272a; --line-strong: #373d42; --slate: #f4f4f2; --slate-hover: #e0e2e4;
      --slate-fg: #141618; --url: #7dd3e0;
    }
  }
  * { box-sizing: border-box; }
  body { margin: 0; color: var(--fg); background: var(--bg);
    font: 15px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; }
  .frame { width: calc(100% - 2rem); margin: 0 auto; }
  h1 { margin: 0; font-weight: 700; letter-spacing: -0.03em; line-height: 1.16; }
  a { color: inherit; text-underline-offset: 0.22em; text-decoration-thickness: 1px; }
  a:focus-visible, button:focus-visible { outline: 2px solid var(--fg); outline-offset: 2px; }
  .mono { font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace; }

  footer { display: flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; align-items: center;
    justify-content: space-between; margin-top: 1.125rem; font-size: 0.75rem; color: var(--subtle); }
  footer .links { display: flex; flex-wrap: wrap; gap: 0.375rem 1rem; align-items: center; }
  footer a { color: var(--subtle); text-decoration: none; }
  footer a:hover { color: var(--fg); }
  /* The standard Samebase mark: the square, the name in bold, an underline on hover. */
  .samebase { color: var(--muted); }
  .samebase span { border-bottom: 1px solid transparent; white-space: nowrap; }
  .samebase:hover span { border-bottom-color: currentColor; }
  .samebase svg { display: inline-block; width: 0.75em; height: 0.75em; margin-right: 0.25em;
    vertical-align: baseline; }

  /* Keep body in normal block flow so browser extensions that inject hidden elements into body
     (such as LanguageTool) cannot split a body-level grid and cause a layout jump after load. */
  .home .page { display: grid; min-height: 100svh; place-items: center; }
  .home .frame { max-width: 33.5rem; padding: 2.5rem 0 2rem; }
  .kicker { display: inline-flex; align-items: center; gap: 0.45rem; margin: 0 0 0.875rem;
    font-size: 0.8125rem; font-weight: 600; color: var(--muted); letter-spacing: -0.01em; }
  .kicker svg { width: 0.75em; height: 0.75em; color: var(--fg); flex: none; }
  .home h1 { font-size: clamp(1.45rem, 4.4vw, 1.75rem); }
  .lead { margin: 0.75rem 0 0; color: var(--muted); font-size: 0.9375rem; }
  .provider { white-space: nowrap; color: var(--fg); font-weight: 500; }
  .provider svg { display: inline-block; width: 0.92em; height: 0.92em; margin-right: 0.28em;
    vertical-align: -0.14em; }

  .prompt-box { margin-top: 1.5rem; background: var(--surface); border: 1px solid var(--line); }
  .prompt-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
    gap: 0.5rem 0.75rem; padding: 0.5rem 0.875rem; border-bottom: 1px solid var(--line);
    font-size: 0.75rem; color: var(--muted); }
  .copy-btn { appearance: none; background: var(--slate); border: 1px solid var(--slate);
    color: var(--slate-fg); font: 600 0.75rem/1 system-ui, -apple-system, "Segoe UI", sans-serif;
    padding: 0.4375rem 0.75rem; cursor: pointer; }
  .copy-btn:hover { background: var(--slate-hover); border-color: var(--slate-hover); }
  .prompt-body { margin: 0; padding: 1.125rem 1rem; font-size: 0.90625rem; line-height: 1.55;
    color: var(--fg); }
  .prompt-body .url { color: var(--url); font-size: 0.84375rem; text-decoration: none; }
  .prompt-body .url:hover { text-decoration: underline; }

  .cta { display: flex; flex-wrap: wrap; gap: 0.625rem 1.25rem; align-items: center;
    margin-top: 1rem; }
  .dev-link { font-size: 0.875rem; font-weight: 600; color: var(--fg); text-decoration: none; }
  .dev-link:hover { text-decoration: underline; }
  .secondary { font-size: 0.875rem; font-weight: 500; color: var(--muted); text-decoration: none; }
  .secondary:hover { color: var(--fg); text-decoration: underline; }

  .provenance { margin: 2rem 0 0; padding-top: 1rem; border-top: 1px solid var(--line);
    font-size: 0.78125rem; line-height: 1.6; color: var(--muted); }
  .provenance a { color: var(--muted); text-decoration-color: var(--line-strong); }
  .provenance a:hover { color: var(--fg); text-decoration-color: currentColor; }

  .text .frame { max-width: 40rem; padding: 2rem 0 2.5rem; overflow-wrap: break-word; }
  .text .back { display: inline-flex; align-items: center; gap: 0.4rem; color: var(--muted);
    font-size: 0.875rem; font-weight: 500; text-decoration: none; }
  .text .back svg { width: 0.7em; height: 0.7em; color: var(--fg); flex: none; }
  .text .back:hover { color: var(--fg); }
  .text h1 { margin-top: 1.75rem; font-size: clamp(1.5rem, 4.5vw, 1.875rem); }
  .text .date { margin: 0.5rem 0 0; color: var(--muted); font-size: 0.875rem; }
  .text h2 { margin: 2rem 0 0; font-size: 1rem; line-height: 1.4; }
  .text p, .text ul { margin: 0.75rem 0 0; }
  .text ul { padding-left: 1.25rem; }
  .text li + li { margin-top: 0.375rem; }
  .text footer { margin-top: 2.5rem; padding-top: 1rem; border-top: 1px solid var(--line); }
`;

const copyPromptScript = `<script>
(() => {
  const btn = document.getElementById("copy-prompt");
  const prompt = document.getElementById("prompt-text");
  if (!btn || !prompt) return;
  btn.addEventListener("click", async () => {
    const text = (prompt.textContent || "").trim();
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = "Copied";
      setTimeout(() => { btn.textContent = "Copy prompt"; }, 1600);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(prompt);
      const sel = window.getSelection();
      if (sel) { sel.removeAllRanges(); sel.addRange(range); }
      btn.textContent = "Select & copy";
    }
  });
})();
</script>`;

const footer = (extraLinks = "") => `<footer>
<div class="links">
<a href="/privacy">Privacy</a>
<a href="/terms">Terms</a>${extraLinks}
</div>
<a class="samebase" href="https://samebase.com" target="_blank" rel="noopener noreferrer"><span><b>${MARK}Samebase</b></span></a>
</footer>`;

/** A whole page of this host: the shared look around `body`, centered for `home`. */
const document = (args: {
  readonly kind: "home" | "text";
  readonly title: string;
  readonly description: string;
  readonly body: string;
  readonly extraFooterLinks?: string;
  readonly script?: string;
}) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${args.title}</title>
<meta name="description" content="${args.description}">
<link rel="alternate" type="text/markdown" href="/llms.txt">
<style>${style}</style>
</head>
<body class="${args.kind}"><main class="page"><div class="frame">
${args.body}
${footer(args.extraFooterLinks)}
</div></main>${args.script ?? ""}</body>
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
    body: `<a class="back" href="/">${MARK}Samebase Login</a>
<h1>${page.title}</h1>
<p class="date">${page.date}</p>
${page.body}`,
  });

type StaticResponse = {
  readonly body: string;
  readonly contentType: string;
};

/** The static pages and text files of this host, by path. */
const pages = new Map<string, StaticResponse>([
  [
    "/",
    {
      contentType: "text/html; charset=utf-8",
      body: document({
        kind: "home",
        title: "Samebase Login",
        description:
          "Add Google, GitHub, and other sign-in providers to your site without creating an OAuth app or managing client secrets.",
        body: `<p class="kicker">${MARK}Samebase Login</p>
<h1>Add sign-in to your site without creating an OAuth app.</h1>
<p class="lead"><span class="provider">${GOOGLE_ICON}Google</span>, <span class="provider">${GITHUB_ICON}GitHub</span>, and more, with no cloud consoles or client secrets. Paste one line into ChatGPT, Claude, or Cursor. No accounts are stored here.</p>
<div class="prompt-box">
<div class="prompt-top">
<span>Paste into ChatGPT, Claude, or Cursor</span>
<button type="button" class="copy-btn" id="copy-prompt">Copy prompt</button>
</div>
<p class="prompt-body" id="prompt-text">Add sign-in to my site using <a class="mono url" href="/llms.txt">https://login.samebase.com/llms.txt</a></p>
</div>
<div class="cta">
<a class="dev-link" href="${REPOSITORY}#add-sign-in-to-your-site">Developer guide &rarr;</a>
<a class="secondary" href="${ENGINE_REPOSITORY}">Source on GitHub</a>
</div>
<p class="provenance">Open-source OpenID Connect provider implementing the IETF <a href="https://datatracker.ietf.org/doc/draft-ietf-oauth-client-id-metadata-document/">OAuth Client ID Metadata Document</a> draft, tested against the <a href="${ENGINE_REPOSITORY}/test/conformance">OpenID conformance suite</a>.</p>`,
        extraFooterLinks: `
<a class="mono" href="${DISCOVERY}">/.well-known/openid-configuration</a>`,
        script: copyPromptScript,
      }),
    },
  ],
  ["/terms", { contentType: "text/html; charset=utf-8", body: textPage(terms) }],
  ["/privacy", { contentType: "text/html; charset=utf-8", body: textPage(privacy) }],
  ["/llms.txt", { contentType: "text/markdown; charset=utf-8", body: llmsTxt }],
]);

/** The icon of samebase.com, its 32 px PNG. A browser asks for it on every page of this host. */
const icon = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAABmJLR0QA/wD/AP+gvaeTAAAAU0lEQVRIiWP8//8/Ay0BE01NHxYWsCBzrFw9qGLosd074OyhH0SjFowAC1gIK0FN18iAmHwz9INo1IIRYAFR+YCSemLoB9GoBSPAAsbRtumAWwAAJY0NBvWVM2kAAAAASUVORK5CYII=",
  ),
  (char) => char.charCodeAt(0),
);

/**
 * The broker with the static pages of this host: `/`, `/terms`, `/privacy`, `/llms.txt`, and the
 * icon at `/favicon.ico`.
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
    return HttpServerResponse.text(head ? "" : page.body, {
      contentType: page.contentType,
      headers: { "cache-control": "public, max-age=3600" },
    });
  });
