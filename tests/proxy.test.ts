import { test } from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { proxy } from "../src/proxy";

// Returns where the proxy redirects to, or null if it lets the request through
function visit(path: string, signedIn = false) {
  const headers = signedIn ? { cookie: "better-auth.session_token=test" } : undefined;
  const location = proxy(new NextRequest(`http://localhost${path}`, { headers })).headers.get(
    "location",
  );
  return location ? new URL(location).pathname : null;
}

test("signed out: chat redirects to login", () => {
  assert.equal(visit("/chat"), "/login");
  assert.equal(visit("/chat/abc"), "/login");
});

test("signed out: login and register are open", () => {
  assert.equal(visit("/login?expired=1"), null);
  assert.equal(visit("/register"), null);
});

test("with a session cookie: auth pages redirect to chat", () => {
  assert.equal(visit("/login", true), "/chat");
  assert.equal(visit("/register", true), "/chat");
  assert.equal(visit("/chat/abc", true), null);
});
