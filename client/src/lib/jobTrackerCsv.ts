export interface JobCsvRow {
  company?: string | null;
  role?: string | null;
  status?: string | null;
  appliedAt?: string | Date | null;
  followUpAt?: string | Date | null;
  jobUrl?: string | null;
  notes?: string | null;
}

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? "").replace(/\r?\n/g, " ");
  if (/[",]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function buildJobTrackerCsv(rows: JobCsvRow[]): string {
  const header = ["Perusahaan", "Posisi", "Status", "Tanggal Lamar", "Follow-up", "URL", "Catatan"];
  const lines = [header.join(",")];
  for (const r of rows) {
    lines.push(
      [
        escapeCsvCell(r.company),
        escapeCsvCell(r.role),
        escapeCsvCell(r.status),
        escapeCsvCell(r.appliedAt ? String(r.appliedAt).slice(0, 10) : ""),
        escapeCsvCell(r.followUpAt ? String(r.followUpAt).slice(0, 10) : ""),
        escapeCsvCell(r.jobUrl),
        escapeCsvCell(r.notes),
      ].join(",")
    );
  }
  return lines.join("\n");
}

export function downloadJobTrackerCsv(rows: JobCsvRow[], filename = "job-tracker.csv"): void {
  const csv = buildJobTrackerCsv(rows);
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
