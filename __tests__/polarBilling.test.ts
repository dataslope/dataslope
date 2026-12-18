/**
 * Polar billing: plan derivation from a `customer.state_changed` snapshot.
 *
 * Plan derivation is a pure function (no D1, no network). The webhook route
 * is exercised end to end below: a Standard Webhooks-signed payload, in the
 * snake_case Polar sends, through the real auth handler into a D1 built from
 * the auth migrations.
 */
import { createHmac, randomBytes } from "node:crypto";
import { describe, it, expect } from "vitest";
import { createAuth } from "../lib/auth/server";
import { derivePlanFromCustomerState } from "../lib/billing/polar";
import { asD1, migratedAuthDatabase } from "./sqliteD1";

const PRO = "prod_pro_monthly";
const PRO_ANNUAL = "prod_pro_annual";

function state(productIds: string[]) {
  return {
    external_id: "user-1",
    active_subscriptions: productIds.map((product_id) => ({ product_id })),
  };
}

describe("derivePlanFromCustomerState", () => {
  it("is free with no active subscriptions", () => {
    expect(derivePlanFromCustomerState(state([]), [PRO])).toBe("free");
    expect(
      derivePlanFromCustomerState({ external_id: "u", active_subscriptions: null }, [PRO]),
    ).toBe("free");
    expect(derivePlanFromCustomerState({ external_id: "u" }, [PRO])).toBe(
      "free",
    );
  });

  it("is pro with an active subscription for the configured product", () => {
    expect(derivePlanFromCustomerState(state([PRO]), [PRO])).toBe("pro");
  });

  it("matches the annual product when configured", () => {
    expect(
      derivePlanFromCustomerState(state([PRO_ANNUAL]), [PRO, PRO_ANNUAL]),
    ).toBe("pro");
  });

  it("ignores subscriptions for other products", () => {
    expect(derivePlanFromCustomerState(state(["prod_other"]), [PRO])).toBe(
      "free",
    );
    expect(
      derivePlanFromCustomerState(state(["prod_other", PRO]), [PRO]),
    ).toBe("pro");
  });

  it("treats any active subscription as pro when no product ids are configured", () => {
    expect(derivePlanFromCustomerState(state(["prod_other"]), [])).toBe("pro");
    expect(derivePlanFromCustomerState(state([]), [])).toBe("free");
  });
});

/** A `customer.state_changed` delivery as Polar sends it: snake_case JSON,
 *  signed per Standard Webhooks with the base64 key after `whsec_`. */
function signedStateChanged(secret: string, externalId: string, productIds: string[]) {
  const body = JSON.stringify({
    type: "customer.state_changed",
    timestamp: new Date().toISOString(),
    data: {
      id: "cus_1",
      type: "individual",
      external_id: externalId,
      email: "buyer@example.com",
      active_subscriptions: productIds.map((product_id, i) => ({ id: `sub_${i}`, product_id })),
      granted_benefits: [],
      active_meters: [],
    },
  });
  const id = "msg_1";
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const key = Buffer.from(secret.slice("whsec_".length), "base64");
  const signature = createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest("base64");
  return new Request("https://dataslope.com/api/auth/polar/webhooks", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "webhook-id": id,
      "webhook-timestamp": timestamp,
      "webhook-signature": `v1,${signature}`,
    },
    body,
  });
}

describe("POST /api/auth/polar/webhooks", () => {
  const secret = `whsec_${randomBytes(24).toString("base64")}`;

  async function deliver(request: Request) {
    const db = migratedAuthDatabase();
    db.prepare(
      "INSERT INTO user (id, name, email, emailVerified, createdAt, updatedAt) VALUES (?, ?, ?, 1, ?, ?)",
    ).run("user-1", "Buyer", "buyer@example.com", "2026-01-01", "2026-01-01");
    const env = {
      BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret",
      BETTER_AUTH_URL: "https://dataslope.com",
      POLAR_ACCESS_TOKEN: "polar_oat_test",
      POLAR_WEBHOOK_SECRET: secret,
      POLAR_PRO_PRODUCT_ID: PRO,
      DB: asD1(db),
    } as unknown as CloudflareEnv;
    const res = await (await createAuth(env, request)).handler(request);
    const row = db.prepare("SELECT plan FROM user WHERE id = 'user-1'").get() as { plan: string };
    return { status: res.status, plan: row.plan };
  }

  it("flips the buyer to pro on an active Pro subscription", async () => {
    expect(await deliver(signedStateChanged(secret, "user-1", [PRO]))).toEqual({
      status: 200,
      plan: "pro",
    });
  });

  it("leaves the plan alone when the signature does not verify", async () => {
    const forged = signedStateChanged(`whsec_${randomBytes(24).toString("base64")}`, "user-1", [PRO]);
    const { status, plan } = await deliver(forged);
    expect(status).toBe(403);
    expect(plan).toBe("free");
  });
});
