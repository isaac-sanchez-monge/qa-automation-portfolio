export type Customer = { firstName: string; lastName: string; postalCode: string };

/** Builds a unique customer so parallel runs never depend on shared data. */
export function buildCustomer(overrides: Partial<Customer> = {}): Customer {
  const id = Math.random().toString(36).slice(2, 7);
  return { firstName: `Ana${id}`, lastName: "Tester", postalCode: "20501", ...overrides };
}
