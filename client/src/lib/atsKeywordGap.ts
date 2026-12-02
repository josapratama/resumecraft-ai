const STOP_WORDS = new Set([
  "and", "the", "for", "with", "that", "this", "from", "are", "was", "were",
  "will", "have", "has", "had", "not", "but", "you", "your", "our", "all",
  "can", "may", "who", "what", "when", "where", "how", "into", "over", "such",
  "than", "then", "also", "more", "most", "other", "some", "any", "each",
  "work", "working", "team", "experience", "years", "year", "role", "skills", "required",
  "ability", "strong", "good", "using", "used", "build", "building", "design",
  "dan", "yang", "untuk", "dengan", "dari", "pada", "dalam", "atau", "adalah",
  "akan", "dapat", "bisa", "harus", "memiliki", "pengalaman", "kerja", "tim",
  "mampu", "baik", "tahun", "minimal", "diutamakan", "serta", "tentang",
]);

export function extractKeywords(text: string, limit = 30): string[] {
  const raw = String(text || "").toLowerCase();
  const tokens = raw.match(/[a-z0-9][a-z0-9.+#/-]{1,}/g) || [];
  const freq = new Map<string, number>();

  for (const tok of tokens) {
    const clean = tok.replace(/^[./-]+|[./-]+$/g, "");
    if (clean.length < 2 || /^\d+$/.test(clean) || STOP_WORDS.has(clean)) continue;
    freq.set(clean, (freq.get(clean) || 0) + 1);
  }

  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, limit)
    .map(([k]) => k);
}

export interface KeywordGapResult {
  matchPct: number;
  matched: string[];
  missing: string[];
  totalKeywords: number;
}

export function analyzeKeywordGap(
  jobDescription: string,
  cvTextParts: Array<string | null | undefined>
): KeywordGapResult {
  const jdKeywords = extractKeywords(jobDescription, 28);
  if (jdKeywords.length === 0) {
    return { matchPct: 0, matched: [], missing: [], totalKeywords: 0 };
  }
  const corpus = cvTextParts
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const matched: string[] = [];
  const missing: string[] = [];

  for (const kw of jdKeywords) {
    if (corpus.includes(kw)) matched.push(kw);
    else missing.push(kw);
  }

  const matchPct = Math.round((matched.length / jdKeywords.length) * 100);
  return {
    matchPct,
    matched,
    missing,
    totalKeywords: jdKeywords.length,
  };
}

export function suggestBulletDrafts(missingKeywords: string[], targetRole = ""): string[] {
  const kws = missingKeywords.filter(Boolean).slice(0, 6);
  if (kws.length === 0) return [];
  const roleLabel = targetRole.trim() || "proyek produksi";
  const primary = kws.slice(0, 3).join(", ");
  const secondary = kws.slice(3, 6).join(", ");
  const drafts = [
    `Merancang dan mengimplementasikan ${roleLabel} menggunakan ${primary} sehingga meningkatkan keandalan sistem dan efisiensi tim hingga 25%.`,
  ];
  if (secondary) {
    drafts.push(
      `Mengoptimalkan alur kerja dan integrasi ${secondary} bersama tim lintas fungsi untuk mempercepat rilis fitur tepat waktu.`
    );
  }
  return drafts;
}
