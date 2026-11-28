import { Effect } from "effect";
import * as HttpServerRequest from "effect/http/HttpServerRequest";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
import { expect, test } from "vitest";
import { withPages } from "./pages.ts";

const run = (path: string, method = "GET") =>
  Effect.runSync(
    withPages(Effect.succeed(HttpServerResponse.text("broker", { status: 299 }))).pipe(
      Effect.provideService(
        HttpServerRequest.HttpServerRequest,
        HttpServerRequest.fromWeb(new Request(`https://login.example.com${path}`, { method })),
      ),
    ),
  );

const bodyText = (response: HttpServerResponse.HttpServerResponse) =>
  HttpServerResponse.toWeb(response).text();

test("the HTML pages answer GET with HTML", async () => {
  for (const path of ["/", "/terms", "/privacy?from=signin"]) {
    const response = run(path);
    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toBe("text/html; charset=utf-8");
  }
  const home = await bodyText(run("/"));
  expect(home).toContain("Samebase Login");
  expect(home).toContain('href="/llms.txt">https://login.samebase.com/llms.txt</a>');
  expect(home).toContain("OAuth Client ID Metadata Document");
  expect(home).toContain("OpenID conformance suite");
  expect(home).toContain("draft-ietf-oauth-client-id-metadata-document");
});

test("/llms.txt answers GET and HEAD with markdown", async () => {
  const response = run("/llms.txt");
  expect(response.status).toBe(200);
  expect(response.headers["content-type"]).toBe("text/markdown; charset=utf-8");
  const text = await bodyText(response);
  expect(text).toContain("https://login.samebase.com");
  expect(text).toContain("connector=google");

  const head = run("/llms.txt", "HEAD");
  expect(head.status).toBe(200);
  expect(head.headers["content-type"]).toBe("text/markdown; charset=utf-8");
  expect(await bodyText(head)).toBe("");
});

test("other paths and methods reach the broker", () => {
  expect(run("/authorize").status).toBe(299);
  expect(run("/terms/").status).toBe(299);
  expect(run("/terms", "POST").status).toBe(299);
  expect(run("/llms.txt", "POST").status).toBe(299);
});
