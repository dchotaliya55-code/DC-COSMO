import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createSessionToken,
  isAuthConfigured,
  verifyCredentials,
  verifySessionToken,
} from "../app/studio-session.ts";

const cfg = {
  OWNER_EMAIL: "Owner@Example.test",
  STUDIO_PASSWORD: "correct-horse-battery-staple",
  STUDIO_SESSION_SECRET: "test-signing-secret-123",
};

test("studio credentials require configured owner email and exact password", () => {
  assert.equal(isAuthConfigured({}), false);
  assert.equal(isAuthConfigured({ OWNER_EMAIL: "a@b.c" }), false);
  assert.equal(isAuthConfigured(cfg), true);

  assert.equal(verifyCredentials("owner@example.test", cfg.STUDIO_PASSWORD, cfg), true);
  assert.equal(verifyCredentials("other@example.test", cfg.STUDIO_PASSWORD, cfg), false);
  assert.equal(verifyCredentials("owner@example.test", "wrong-password", cfg), false);
  assert.equal(verifyCredentials("owner@example.test", cfg.STUDIO_PASSWORD, {}), false);
});

test("studio session tokens verify signature, expiry, and secret rotation", () => {
  const now = 1_700_000_000;
  const token = createSessionToken("owner@example.test", cfg, now);
  assert.ok(token);

  assert.equal(verifySessionToken(token, cfg, now + 60), true);
  assert.equal(verifySessionToken(token, cfg, now + 60 * 60 * 24 * 8), false);

  const [payload, sig] = token.split(".");
  const tamperedPayload = Buffer.from(
    JSON.stringify({ email: "owner@example.test", exp: now + 99_999_999 }),
  ).toString("base64url");
  assert.equal(verifySessionToken(`${tamperedPayload}.${sig}`, cfg, now + 60), false);
  assert.equal(verifySessionToken(`${payload}.invalid`, cfg, now + 60), false);

  assert.equal(
    verifySessionToken(
      token,
      { ...cfg, STUDIO_SESSION_SECRET: "rotated-secret" },
      now + 60,
    ),
    false,
  );
  assert.equal(verifySessionToken(null, cfg, now + 60), false);
});
