import { describe, expect, it, vi } from "vitest";
import { handleEnquiryPost } from "@/app/api/v1/enquiries/route";

const payload = {
  company: "Example Co",
  industry: "education",
  name: "Example User",
  jobTitle: "",
  workEmail: "example@example.com",
  phone: "",
  preferredContact: "email",
  serviceInterest: "solutions-enterprise-ai",
  requirement: "Evaluate a private knowledge assistant.",
  sourcePage: "/solutions/enterprise-ai"
};
const key = "123e4567-e89b-42d3-a456-426614174000";

function request(body: unknown, headers: Record<string, string> = {}) {
  return new Request("http://localhost/api/v1/enquiries", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body)
  });
}

describe("enquiry API contract", () => {
  it("returns 201 only after the durable store returns a receipt", async () => {
    const store = vi.fn().mockResolvedValue({ enquiryId: key, status: "received" });
    const response = await handleEnquiryPost(request(payload, { "idempotency-key": key }), store, true);
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ enquiryId: key, status: "received" });
    expect(store).toHaveBeenCalledOnce();
  });

  it("returns field errors without calling storage for invalid requests", async () => {
    const store = vi.fn();
    const response = await handleEnquiryPost(request({ ...payload, workEmail: "invalid" }, { "idempotency-key": key }), store, true);
    expect(response.status).toBe(422);
    expect(store).not.toHaveBeenCalled();
  });

  it("never confirms receipt when the intake service is disabled or storage fails", async () => {
    const disabled = await handleEnquiryPost(request(payload, { "idempotency-key": key }), vi.fn(), false);
    expect(disabled.status).toBe(503);
    const unavailable = await handleEnquiryPost(request(payload, { "idempotency-key": key }), vi.fn().mockRejectedValue(new Error("database down")), true);
    expect(unavailable.status).toBe(503);
    expect((await unavailable.json()).message).toContain("not been confirmed as received");
  });

  it("rejects oversized payloads and idempotency keys before storage", async () => {
    const store = vi.fn();
    const oversized = new Request("http://localhost/api/v1/enquiries", {
      method: "POST",
      headers: { "content-type": "application/json", "content-length": "20000" },
      body: JSON.stringify(payload)
    });
    expect((await handleEnquiryPost(oversized, store, true)).status).toBe(413);
    expect((await handleEnquiryPost(request(payload), store, true)).status).toBe(400);
    expect(store).not.toHaveBeenCalled();
  });
});
