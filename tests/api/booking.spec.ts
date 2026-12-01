import { test, expect } from "@playwright/test";
import { BookingClient, BookingSchema, CreatedBookingSchema, buildBooking } from "@api/booking-client";

/**
 * CRUD against a public demo API (restful-booker). It is a shared service that
 * sometimes sleeps: if /ping does not answer, the suite is skipped with a clear
 * reason instead of failing with a misleading error.
 */
test.describe("Booking API", () => {
  test.describe.configure({ mode: "serial" });

  let client: BookingClient;
  let bookingId: number;

  test.beforeAll(async ({ request }) => {
    const ping = await new BookingClient(request).ping().catch(() => null);
    // Conditional skip on purpose: an external outage is not a product failure.
    // eslint-disable-next-line playwright/no-skipped-test
    test.skip(!ping || ping.status() !== 201, "restful-booker is not available right now");
  });

  test.beforeEach(({ request }) => {
    client = new BookingClient(request);
  });

  test("creates a booking that matches the contract", { tag: "@smoke" }, async () => {
    const booking = buildBooking();
    const response = await client.create(booking);
    expect(response.status()).toBe(200);

    const body = CreatedBookingSchema.parse(await response.json());
    expect(body.booking).toEqual(booking);
    bookingId = body.bookingid;
  });

  test("reads the booking back", async () => {
    const response = await client.get(bookingId);
    expect(response.ok()).toBeTruthy();
    expect(BookingSchema.parse(await response.json()).firstname).toBe("Ana");
  });

  test("updates the booking with a token", async () => {
    const token = await client.token();
    const changed = buildBooking({ totalprice: 999, additionalneeds: "Late checkout" });
    const response = await client.update(bookingId, changed, token);
    expect(response.status()).toBe(200);
    expect(BookingSchema.parse(await response.json())).toEqual(changed);
  });

  test("rejects a delete without a token", async () => {
    const response = await client.delete(bookingId);
    expect(response.status()).toBe(403);
  });

  test("deletes the booking and it is gone", async () => {
    const token = await client.token();
    expect((await client.delete(bookingId, token)).status()).toBe(201);
    // The shared demo server is not always immediately consistent: poll for the
    // 404 instead of asserting once (expect.poll retries, a sleep would guess).
    await expect.poll(async () => (await client.get(bookingId)).status(), { timeout: 10_000 }).toBe(404);
  });
});
