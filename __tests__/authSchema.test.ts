/**
 * The D1 schema `migrations/auth/` builds must hold everything Better Auth
 * writes, for the configuration `createAuth` actually runs.
 *
 * Better Auth can check this itself on first use (`validateSchema`, on by
 * default since 1.7), but `createAuth` builds a fresh instance per request, so
 * in the Worker that check would introspect D1 on every auth request. It is
 * switched off there and run here instead: the same check, over a database
 * built from the same migration files, so a dependency bump that needs a new
 * column fails CI rather than every sign-in after the deploy.
 */
import { schemaCheckFor } from "@better-auth/core/db/internal";
import { describe, expect, it } from "vitest";
import { createAuth } from "../lib/auth/server";
import { asD1, migratedAuthDatabase as migratedDatabase } from "./sqliteD1";

/** Every optional integration configured, so each plugin's tables and fields
 *  are part of the expected schema. */
const FULL_ENV = {
  BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret",
  BETTER_AUTH_URL: "https://dataslope.com",
  GOOGLE_CLIENT_ID: "g",
  GOOGLE_CLIENT_SECRET: "g",
  GITHUB_CLIENT_ID: "gh",
  GITHUB_CLIENT_SECRET: "gh",
  RESEND_API_KEY: "re_test",
  POLAR_ACCESS_TOKEN: "polar_oat_test",
  POLAR_WEBHOOK_SECRET: "whsec_test",
  POLAR_PRO_PRODUCT_ID: "prod_pro",
  POLAR_PRO_ANNUAL_PRODUCT_ID: "prod_pro_annual",
};

async function schemaCheck(env: Record<string, string>) {
  const DB = asD1(migratedDatabase());
  const auth = await createAuth({ ...env, DB } as unknown as CloudflareEnv);
  const { adapter } = await auth.$context;
  const check = schemaCheckFor(adapter);
  if (!check) throw new Error("the adapter registered no schema check");
  return check;
}

describe("auth migrations hold Better Auth's schema", () => {
  it("with every integration configured", async () => {
    const check = await schemaCheck(FULL_ENV);
    await expect(Promise.resolve(check())).resolves.toBeUndefined();
  });

  it("with only the required secret", async () => {
    const check = await schemaCheck({ BETTER_AUTH_SECRET: FULL_ENV.BETTER_AUTH_SECRET });
    await expect(Promise.resolve(check())).resolves.toBeUndefined();
  });

  it("reports a column the migrations do not create", async () => {
    const db = migratedDatabase();
    db.exec("ALTER TABLE session DROP COLUMN ipAddress");
    const auth = await createAuth({
      BETTER_AUTH_SECRET: FULL_ENV.BETTER_AUTH_SECRET,
      DB: asD1(db),
    } as unknown as CloudflareEnv);
    const check = schemaCheckFor((await auth.$context).adapter);
    await expect(Promise.resolve(check?.())).rejects.toThrow(/ipAddress/);
  });

  it("is not re-run by the Worker on every request", async () => {
    const auth = await createAuth({
      BETTER_AUTH_SECRET: FULL_ENV.BETTER_AUTH_SECRET,
      DB: asD1(migratedDatabase()),
    } as unknown as CloudflareEnv);
    expect(auth.options.advanced?.database?.validateSchema).toBe(false);
  });
});
