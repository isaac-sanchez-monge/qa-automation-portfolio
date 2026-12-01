import type { APIRequestContext, APIResponse } from "@playwright/test";
import { z } from "zod";

/** Response contracts. If the API changes shape, the parse fails with a clear diff. */
export const BookingSchema = z.object({
  firstname: z.string(),
  lastname: z.string(),
  totalprice: z.number().int().nonnegative(),
  depositpaid: z.boolean(),
  bookingdates: z.object({ checkin: z.string().date(), checkout: z.string().date() }),
  additionalneeds: z.string().optional(),
});
export const CreatedBookingSchema = z.object({ bookingid: z.number().int().positive(), booking: BookingSchema });
export type Booking = z.infer<typeof BookingSchema>;

export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    firstname: "Ana",
    lastname: `Tester-${Date.now()}`,
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: "2027-01-10", checkout: "2027-01-15" },
    additionalneeds: "Breakfast",
    ...overrides,
  };
}

/** Thin client: tests talk about bookings, not about URLs and headers. */
export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  ping(): Promise<APIResponse> {
    return this.request.get("/ping");
  }

  async token(): Promise<string> {
    // restful-booker publishes these demo admin credentials in its docs.
    const response = await this.request.post("/auth", {
      data: { username: process.env.BOOKER_USER ?? "admin", password: process.env.BOOKER_PASSWORD ?? "password123" },
    });
    const body = z.object({ token: z.string().min(1) }).parse(await response.json());
    return body.token;
  }

  create(booking: Booking): Promise<APIResponse> {
    return this.request.post("/booking", { data: booking });
  }

  get(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  update(id: number, booking: Booking, token: string): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data: booking, headers: { Cookie: `token=${token}` } });
  }

  delete(id: number, token?: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: token ? { Cookie: `token=${token}` } : {} });
  }
}
