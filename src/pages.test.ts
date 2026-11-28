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

test("the pages answer GET with HTML", () => {
  for (const path of ["/", "/terms", "/privacy?from=signin"]) {
    const response = run(path);
    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toBe("text/html; charset=utf-8");
  }
});

test("other paths and methods reach the broker", () => {
  expect(run("/authorize").status).toBe(299);
  expect(run("/terms/").status).toBe(299);
  expect(run("/terms", "POST").status).toBe(299);
});
