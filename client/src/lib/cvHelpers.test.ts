import { describe, expect, it } from "vitest";
import {
  formatEducationTitle,
  formatDisplayUrl,
  ensureAbsoluteUrl,
  formatCVDate,
} from "./cvFormatters";
import { analyzeKeywordGap, extractKeywords, suggestBulletDrafts } from "./atsKeywordGap";
import { buildJobTrackerCsv } from "./jobTrackerCsv";
import { getInitialCoverLetterData } from "../components/CoverLetter/coverLetterHelpers";

describe("cvFormatters", () => {
  it("formats education titles cleanly", () => {
    expect(formatEducationTitle("S1", "Informatika")).toBe("S1 Informatika");
    expect(formatEducationTitle("", "Informatika")).toBe("Informatika");
    expect(formatEducationTitle("S1", "")).toBe("S1");
  });

  it("formats display URLs and ensures absolute links", () => {
    expect(formatDisplayUrl("https://www.josapratama.com/")).toBe("josapratama.com");
    expect(ensureAbsoluteUrl("github.com/josapratama")).toBe("https://github.com/josapratama");
    expect(ensureAbsoluteUrl("mailto:test@example.com")).toBe("mailto:test@example.com");
  });

  it("formats YYYY-MM dates with locale", () => {
    expect(formatCVDate("2026-07", "en")).toMatch(/Jul.*2026/);
    expect(formatCVDate("", "id")).toBe("");
  });
});

describe("atsKeywordGap", () => {
  it("extracts technical keywords while ignoring stop words", () => {
    const kws = extractKeywords("We are looking for a TypeScript, React, Docker, and PostgreSQL engineer.");
    expect(kws).toContain("typescript");
    expect(kws).toContain("react");
    expect(kws).toContain("docker");
    expect(kws).not.toContain("and");
  });

  it("computes matched and missing keywords against CV text", () => {
    const res = analyzeKeywordGap(
      "Required: TypeScript, React, Kubernetes, GraphQL",
      ["Built web apps with TypeScript and React."]
    );
    expect(res.matched).toEqual(expect.arrayContaining(["typescript", "react"]));
    expect(res.missing).toEqual(expect.arrayContaining(["kubernetes", "graphql"]));
    expect(res.matchPct).toBe(50);

    const drafts = suggestBulletDrafts(res.missing, "Backend Engineer");
    expect(drafts.length).toBe(1);
    expect(drafts[0]).toContain("kubernetes");
  });
});

describe("jobTrackerCsv", () => {
  it("escapes commas and quotes cleanly in CSV export", () => {
    const csv = buildJobTrackerCsv([
      { company: 'PT "Maju", Tbk', role: "Frontend Engineer", status: "interview", notes: "Jam 10:00" },
    ]);
    expect(csv).toContain("Perusahaan,Posisi,Status");
    expect(csv).toContain('"PT ""Maju"", Tbk",Frontend Engineer,interview');
  });
});

describe("coverLetterHelpers", () => {
  it("builds initial cover letter data with defaults", () => {
    const data = getInitialCoverLetterData(undefined, "Software Engineer");
    expect(data.targetRole).toBe("Software Engineer");
    expect(data.subject).toContain("Software Engineer");
    expect(data.attachments.length).toBeGreaterThan(0);
  });
});
