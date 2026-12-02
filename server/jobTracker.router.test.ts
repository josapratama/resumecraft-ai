/**
 * Tests for jobTracker router: CV ownership checks and date validation.
 * ./db is mocked so no real database is required.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  getCVById: vi.fn(),
  createJobApplication: vi.fn(async (d: unknown) => ({ id: 1, ...(d as object) })),
  updateJobApplication: vi.fn(async (id: number, _u: number, d: unknown) => ({ id, ...(d as object) })),
  getJobApplicationsByUserId: vi.fn(async () => []),
  deleteJobApplication: vi.fn(async () => ({ success: true })),
}));

vi.mock("./db", () => db);

import { jobTrackerRouter } from "./jobTracker.router";

const user = { id: 7, role: "user" } as any;
const caller = () =>
  jobTrackerRouter.createCaller({
    user,
    req: { protocol: "https", headers: {} } as any,
    res: {} as any,
  } as any);

beforeEach(() => vi.clearAllMocks());

describe("jobTracker router", () => {
  it("rejects create with a CV owned by someone else", async () => {
    db.getCVById.mockResolvedValue({ id: 5, userId: 8 });
    await expect(
      caller().create({ companyName: "A", jobTitle: "B", cvId: 5 })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(db.createJobApplication).not.toHaveBeenCalled();
  });

  it("rejects update with a CV owned by someone else", async () => {
    db.getCVById.mockResolvedValue(undefined);
    await expect(caller().update({ id: 1, cvId: 5 })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(db.updateJobApplication).not.toHaveBeenCalled();
  });

  it("allows owned CV and stores followUpDate", async () => {
    db.getCVById.mockResolvedValue({ id: 5, userId: 7 });
    await caller().create({ companyName: "A", jobTitle: "B", cvId: 5, followUpDate: "2026-12-01" });
    expect(db.createJobApplication).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 7, cvId: 5, followUpDate: "2026-12-01" })
    );
  });

  it("rejects malformed followUpDate", async () => {
    await expect(
      caller().update({ id: 1, followUpDate: "01/12/2026" })
    ).rejects.toThrow();
    expect(db.updateJobApplication).not.toHaveBeenCalled();
  });
});
