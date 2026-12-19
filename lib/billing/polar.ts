/**
 * Polar billing for the Pro plan (Polar is merchant of record; we never touch
 * card data). The Better Auth plugin mounts /api/auth/checkout,
 * /api/auth/customer/portal, and /api/auth/polar/webhooks; the
 * signature-verified webhook is the ONLY billing writer of `user.plan`.
 * Checkout sets `externalCustomerId = user.id`, so webhook customers carry
 * `external_id = user.id` and plan updates are one indexed D1 UPDATE.
 * Everything keys off `customer.state_changed`: it fires on every transition
 * and carries the FULL current state, so plan derivation is a pure function
 * of the latest event (billing owns paid status; a manual admin plan switch
 * is overwritten by the next event).
 *
 * Config (all optional; billing is inert until set): POLAR_ACCESS_TOKEN,
 * POLAR_WEBHOOK_SECRET, POLAR_PRO_PRODUCT_ID, POLAR_SERVER ("sandbox" while
 * testing, anything else means production).
 */
import { checkout, polar, portal, webhooks } from "@polar-sh/better-auth";
import { createPolarCore } from "@polar-sh/sdk/2026-10";

/** Slugs the client passes to POST /api/auth/checkout to buy Pro. Monthly is
 *  the required product; annual is optional (see POLAR_PRO_ANNUAL_PRODUCT_ID). */
export const PRO_PRODUCT_SLUG = "pro";
export const PRO_ANNUAL_PRODUCT_SLUG = "pro-annual";

/** Where Polar sends the buyer after a completed checkout. The account page
 *  sees `?checkout=success` and polls the session (cookie-cache bypassed)
 *  until the webhook has landed the plan flip. */
export const CHECKOUT_SUCCESS_URL = "/dashboard/account?checkout=success";

/** The slice of Polar's CustomerState that plan derivation reads, in the
 *  snake_case the webhook carries on the wire. SDK 1.x hands the payload over
 *  as parsed, where 0.x renamed it to camelCase, so the SDK's CustomerState is
 *  structurally assignable to this. */
export interface CustomerStateLike {
  external_id?: string | null;
  active_subscriptions?: { product_id: string }[] | null;
}

/**
 * Pure plan derivation from a customer-state snapshot: Pro while any active
 * subscription is for one of the configured Pro products (monthly/annual).
 * With no product ids configured, any active subscription counts (Pro is the
 * only thing we sell); an empty/absent list is always free.
 */
export function derivePlanFromCustomerState(
  state: CustomerStateLike,
  proProductIds: readonly string[],
): "free" | "pro" {
  const subs = state.active_subscriptions ?? [];
  if (subs.length === 0) return "free";
  if (proProductIds.length === 0) return "pro";
  return subs.some((s) => proProductIds.includes(s.product_id))
    ? "pro"
    : "free";
}

/** The configured Pro product ids (monthly required, annual optional). */
function proProductIds(env: CloudflareEnv): string[] {
  return [env.POLAR_PRO_PRODUCT_ID, env.POLAR_PRO_ANNUAL_PRODUCT_ID].filter(
    (id): id is string => Boolean(id),
  );
}

/** Apply one customer-state snapshot to the user's `plan` column. Customers
 *  without an external_id were not created through our checkout, nothing to
 *  update. */
export async function applyCustomerState(
  env: CloudflareEnv,
  state: CustomerStateLike,
): Promise<void> {
  const userId = state.external_id;
  if (!userId) return;
  const plan = derivePlanFromCustomerState(state, proProductIds(env));
  await env.DB.prepare("UPDATE user SET plan = ? WHERE id = ?")
    .bind(plan, userId)
    .run();
}

/**
 * Build the Polar Better Auth plugin for this request, or null when billing
 * isn't configured (token + product id are the minimum for checkout). The
 * webhook endpoint additionally needs its secret; until that's set the
 * endpoint isn't mounted at all, so a misconfigured half rejects loudly
 * (404) rather than accepting unverified payloads.
 */
export function polarPlugin(env: CloudflareEnv) {
  if (!env.POLAR_ACCESS_TOKEN || !env.POLAR_PRO_PRODUCT_ID) return null;

  // A core client: the plugin calls the SDK's standalone functions with it,
  // which keeps the service classes it does not use out of the Worker.
  const client = createPolarCore({
    accessToken: env.POLAR_ACCESS_TOKEN,
    environment: env.POLAR_SERVER === "sandbox" ? "sandbox" : "production",
  });

  const checkoutPlugin = checkout({
    products: [
      { productId: env.POLAR_PRO_PRODUCT_ID, slug: PRO_PRODUCT_SLUG },
      ...(env.POLAR_PRO_ANNUAL_PRODUCT_ID
        ? [
            {
              productId: env.POLAR_PRO_ANNUAL_PRODUCT_ID,
              slug: PRO_ANNUAL_PRODUCT_SLUG,
            },
          ]
        : []),
    ],
    successUrl: CHECKOUT_SUCCESS_URL,
    // The webhook maps customers to users via externalCustomerId, which only
    // exists for signed-in checkouts, so anonymous checkout is off.
    authenticatedUsersOnly: true,
  });
  // Portal return lands the user back on their account page.
  const portalPlugin = portal({ returnUrl: undefined });

  // Customer creation happens lazily at first checkout (the plugin passes
  // externalCustomerId), NOT on sign-up: createCustomerOnSignUp would put a
  // Polar API round-trip, and Polar availability, on the sign-up path.
  if (env.POLAR_WEBHOOK_SECRET) {
    return polar({
      client,
      createCustomerOnSignUp: false,
      use: [
        checkoutPlugin,
        portalPlugin,
        webhooks({
          secret: env.POLAR_WEBHOOK_SECRET,
          onCustomerStateChanged: async (payload) => {
            await applyCustomerState(env, payload.data);
          },
        }),
      ],
    });
  }
  return polar({
    client,
    createCustomerOnSignUp: false,
    use: [checkoutPlugin, portalPlugin],
  });
}
