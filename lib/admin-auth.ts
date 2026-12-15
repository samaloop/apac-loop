import "server-only";
import { timingSafeEqual } from "node:crypto";

// Minimal shared-secret gate for the admin API routes: the admin page sends
// the ADMIN_SECRET the operator typed in as an x-admin-secret header.
export function isAdminRequest(request: Request): boolean {
  const expectedSecret = process.env.ADMIN_SECRET;
  const receivedSecret = request.headers.get("x-admin-secret");
  if (!expectedSecret || !receivedSecret) return false;

  const expected = Buffer.from(expectedSecret);
  const received = Buffer.from(receivedSecret);
  if (expected.length !== received.length) return false;

  return timingSafeEqual(expected, received);
}

export function unauthorizedResponse() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

// Check-in desk access (/admin/checkin): door staff use CHECKIN_SECRET so they
// never need the full ADMIN_SECRET; the admin secret also works.
export function isCheckinRequest(request: Request): boolean {
  const received = request.headers.get("x-checkin-key");
  if (!received) return false;
  return [process.env.CHECKIN_SECRET, process.env.ADMIN_SECRET].some((expected) => {
    if (!expected) return false;
    const a = Buffer.from(expected);
    const b = Buffer.from(received);
    return a.length === b.length && timingSafeEqual(a, b);
  });
}
