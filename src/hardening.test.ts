import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { acquire, release } from "@/lib/inflight";

const m = vi.hoisted(() => ({ getUser: vi.fn() }));
vi.mock("@/lib/auth", () => ({ getUserFromCookies: m.getUser }));
vi.mock("@/lib/db", () => ({ default: vi.fn() }));
vi.mock("@/lib/aiClient", () => ({ runPrompt: vi.fn() }));
vi.mock("@/models/GlobalProblems", () => ({
  default: { findOne: vi.fn(), create: vi.fn() },
}));
vi.mock("@/lib/questionsCache", () => ({
  getQuestions: () => ({ "1": { title: "Two Sum", slug: "two-sum" } }),
}));

import { GET } from "@/app/api/problem/get/statement/[slug]/route";

beforeEach(() => {
  m.getUser.mockResolvedValue({ id: "507f1f77bcf86cd799439011" });
});

describe("FR-2.5 one evaluation at a time", () => {
  it("refuses a second evaluation until the first is released", () => {
    expect(acquire("u1:two-sum")).toBe(true);
    expect(acquire("u1:two-sum")).toBe(false);
    expect(acquire("u1:other")).toBe(true);
    release("u1:two-sum");
    expect(acquire("u1:two-sum")).toBe(true);
  });
});

describe("FR-2.10 statement route", () => {
  it("returns 404 for a slug that is not a LeetCode problem", async () => {
    const res = await GET(
      new NextRequest("http://localhost/api/problem/get/statement/made-up"),
      { params: Promise.resolve({ slug: "made-up" }) }
    );
    expect(res.status).toBe(404);
  });
});
