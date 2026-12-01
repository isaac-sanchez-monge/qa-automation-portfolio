/**
 * Saucedemo publishes these demo accounts on its own login page; they are not secrets.
 * The password can still be overridden from the environment, the same way a real
 * project would read it from a CI secret.
 */
export const PASSWORD = process.env.SAUCE_PASSWORD ?? "secret_sauce";

export const USERS = {
  standard: "standard_user",
  lockedOut: "locked_out_user",
  problem: "problem_user",
  performanceGlitch: "performance_glitch_user",
} as const;

export type UserKey = keyof typeof USERS;
