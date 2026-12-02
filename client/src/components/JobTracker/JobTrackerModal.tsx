import { useMemo, useState } from "react";
import { downloadJobTrackerCsv } from "@/lib/jobTrackerCsv";
import JobTrackerBoard, { isOverdue, type CvOption, type JobStatus } from "./JobTrackerBoard";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import {
  Briefcase,
  Building,
  Plus,
  Trash2,
  ExternalLink,
  MapPin,
  Calendar,
  DollarSign,
  CheckCircle2,
  Clock,
  HelpCircle,
  XCircle,
  FileText,
  LayoutGrid,
  List,
} from "lucide-react";
import { toast } from "sonner";

interface JobTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCvId?: number;
}

export default function JobTrackerModal({
  isOpen,
  onClose,
  defaultCvId,
}: JobTrackerModalProps) {
  const { t } = useI18n();
  const utils = trpc.useUtils();
  const { data: applications = [], isLoading } = trpc.jobTracker.list.useQuery(undefined, {
    enabled: isOpen,
  });

  const STATUS_COLUMNS = [
    { id: "applied", label: t("job_tracker.status_applied", "Terkirim"), color: "bg-blue-50 text-blue-700 border-blue-200" },
    { id: "screening", label: t("job_tracker.status_screening", "Skrining / Tes"), color: "bg-amber-50 text-amber-700 border-amber-200" },
    { id: "interview", label: t("job_tracker.status_interview", "Wawancara"), color: "bg-purple-50 text-purple-700 border-purple-200" },
    { id: "offer", label: t("job_tracker.status_offer", "Tawaran Kerja (Offer)"), color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    { id: "rejected", label: t("job_tracker.status_rejected", "Belum Berhasil"), color: "bg-slate-100 text-slate-600 border-slate-200" },
  ];

  const labels: Record<JobStatus, string> = {
    applied: t("job_tracker.status_applied", "Terkirim"),
    screening: t("job_tracker.status_screening", "Skrining / Tes"),
    interview: t("job_tracker.status_interview", "Wawancara"),
    offer: t("job_tracker.status_offer", "Tawaran Kerja (Offer)"),
    rejected: t("job_tracker.status_rejected", "Belum Berhasil"),
  };
  const { data: cvData } = trpc.cv.list.useQuery(undefined, { enabled: isOpen });
  const cvs: CvOption[] = useMemo(
    () => ((cvData as any[]) ?? []).map(c => ({ id: c.id as number, title: (c.title as string) || `CV #${c.id}` })),
    [cvData]
  );
  const [view, setView] = useState<"board" | "list">("board");
  const [followUpDate, setFollowUpDate] = useState("");
  const [formCvId, setFormCvId] = useState<number | undefined>(defaultCvId);

  const stats = useMemo(() => {
    const counts: Record<JobStatus, number> = { applied: 0, screening: 0, interview: 0, offer: 0, rejected: 0 };
    for (const a of applications) if (a.status in counts) counts[a.status as JobStatus]++;
    const total = applications.length;
    const responded = total - counts.applied;
    return {
      counts,
      total,
      overdue: applications.filter(isOverdue).length,
      responseRate: total ? Math.round((responded / total) * 100) : 0,
    };
  }, [applications]);

  const [isAdding, setIsAdding] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [status, setStatus] = useState<"applied" | "screening" | "interview" | "offer" | "rejected">("applied");
  const [salaryExpectation, setSalaryExpectation] = useState("");
  const [notes, setNotes] = useState("");

  const createMutation = trpc.jobTracker.create.useMutation({
    onSuccess: () => {
      utils.jobTracker.list.invalidate();
      setIsAdding(false);
      setCompanyName("");
      setJobTitle("");
      setLocation("");
      setJobUrl("");
      setSalaryExpectation("");
      setNotes("");
      setFollowUpDate("");
      toast.success(t("job_tracker.created_toast", "Lamaran berhasil ditambahkan ke pelacak!"));
    },
    onError: err => {
      toast.error(err.message || t("job_tracker.create_error_toast", "Gagal menyimpan lamaran"));
    },
  });

  const updateMutation = trpc.jobTracker.update.useMutation({
    onMutate: async vars => {
      await utils.jobTracker.list.cancel();
      const prev = utils.jobTracker.list.getData();
      utils.jobTracker.list.setData(undefined, old =>
        old?.map(a => {
          if (a.id !== vars.id) return a;
          const { id: _id, ...patch } = vars;
          return { ...a, ...(Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)) as any) };
        })
      );
      return { prev };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) utils.jobTracker.list.setData(undefined, ctx.prev);
      toast.error(err.message || t("job_tracker.update_error_toast", "Gagal memperbarui"));
    },
    onSettled: () => {
      utils.jobTracker.list.invalidate();
    },
  });
  const changeStatus = (id: number, status: JobStatus) => updateMutation.mutate({ id, status });
  const patchApp = (id: number, data: { followUpDate?: string | null; cvId?: number | null }) =>
    updateMutation.mutate({ id, ...data });
  const removeApp = (id: number) => deleteMutation.mutate({ id });

  const deleteMutation = trpc.jobTracker.delete.useMutation({
    onSuccess: () => {
      utils.jobTracker.list.invalidate();
      toast.info(t("job_tracker.deleted_toast", "Lamaran dihapus"));
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !jobTitle.trim()) {
      toast.error(t("job_tracker.required_error", "Nama perusahaan dan posisi wajib diisi"));
      return;
    }
    createMutation.mutate({
      companyName: companyName.trim(),
      jobTitle: jobTitle.trim(),
      location: location.trim() || undefined,
      jobUrl: jobUrl.trim() || undefined,
      status,
      salaryExpectation: salaryExpectation.trim() || undefined,
      notes: notes.trim() || undefined,
      followUpDate: followUpDate || undefined,
      cvId: formCvId,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden rounded-2xl bg-white border border-neutral-200 shadow-2xl">
        {/* Header */}
        <DialogHeader className="p-5 pb-3 border-b border-neutral-100 bg-neutral-50/60 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-neutral-900">
                  {t("job_tracker.modal_title", "Pelacak Lamaran Kerja (Job Application Tracker)")}
                </DialogTitle>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {t("job_tracker.modal_desc", "Pantau dan kelola seluruh status lowongan yang sudah Anda lamar dalam satu tempat.")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-neutral-200 overflow-hidden" role="group">
              <button
                type="button"
                onClick={() => setView("board")}
                className={`px-2 h-8 text-xs flex items-center gap-1 ${view === "board" ? "bg-indigo-600 text-white" : "bg-white text-neutral-600"}`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                {t("job_tracker.view_board", "Papan")}
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                className={`px-2 h-8 text-xs flex items-center gap-1 ${view === "list" ? "bg-indigo-600 text-white" : "bg-white text-neutral-600"}`}
              >
                <List className="w-3.5 h-3.5" />
                {t("job_tracker.view_list", "Daftar")}
              </button>
            </div>
            <Button
              size="sm"
              variant="outline"
              disabled={applications.length === 0}
              onClick={() => {
                downloadJobTrackerCsv(applications);
                toast.success(t("job_tracker.export_csv_toast", "Daftar lamaran diekspor ke job-tracker.csv!"));
              }}
              className="text-xs h-8 rounded-xl border-neutral-200"
              title={t("job_tracker.export_csv_title", "Unduh daftar lamaran sebagai CSV")}
            >
              {t("job_tracker.export_csv", "CSV")}
            </Button>
            <Button
              size="sm"
              onClick={() => setIsAdding(v => !v)}
              className="gap-1.5 text-xs h-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAdding ? t("actions.cancel", "Batal") : t("job_tracker.add_btn", "Tambah Lamaran Baru")}</span>
            </Button>
            </div>
          </div>
        </DialogHeader>

        {/* Form Tambah Baru (Collapsible) */}
        {isAdding && (
          <form
            onSubmit={handleCreate}
            className="p-4 bg-indigo-50/40 border-b border-indigo-100 space-y-3 animate-in fade-in slide-in-from-top duration-200"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Label className="text-[11px] font-semibold text-neutral-700">{t("job_tracker.company_label", "Nama Perusahaan / Sekolah *")}</Label>
                <Input
                  required
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  placeholder={t("job_tracker.company_ph", "cth: SMP Angelly Prabumulih")}
                  className="h-8 text-xs bg-white mt-1 border-neutral-200 rounded-lg"
                />
              </div>

              <div>
                <Label className="text-[11px] font-semibold text-neutral-700">{t("job_tracker.job_title_label", "Posisi Pekerjaan *")}</Label>
                <Input
                  required
                  value={jobTitle}
                  onChange={e => setJobTitle(e.target.value)}
                  placeholder={t("job_tracker.job_title_ph", "cth: Guru Kimia / IPA")}
                  className="h-8 text-xs bg-white mt-1 border-neutral-200 rounded-lg"
                />
              </div>

              <div>
                <Label className="text-[11px] font-semibold text-neutral-700">{t("job_tracker.status_label", "Status Saat Ini")}</Label>
                <Select value={status} onValueChange={(val: any) => setStatus(val)}>
                  <SelectTrigger className="h-8 text-xs bg-white mt-1 border-neutral-200 rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="applied">{t("job_tracker.status_applied", "Terkirim")}</SelectItem>
                    <SelectItem value="screening">{t("job_tracker.status_screening", "Skrining / Tes")}</SelectItem>
                    <SelectItem value="interview">{t("job_tracker.status_interview", "Wawancara")}</SelectItem>
                    <SelectItem value="offer">{t("job_tracker.status_offer", "Tawaran Kerja (Offer)")}</SelectItem>
                    <SelectItem value="rejected">{t("job_tracker.status_rejected", "Belum Berhasil")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Label className="text-[11px] font-semibold text-neutral-700">{t("job_tracker.location_label", "Lokasi / Domisili")}</Label>
                <Input
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder={t("job_tracker.location_ph", "cth: Prabumulih / Palembang")}
                  className="h-8 text-xs bg-white mt-1 border-neutral-200 rounded-lg"
                />
              </div>

              <div>
                <Label className="text-[11px] font-semibold text-neutral-700">{t("job_tracker.job_url_label", "Link Lowongan (URL)")}</Label>
                <Input
                  value={jobUrl}
                  onChange={e => setJobUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-8 text-xs bg-white mt-1 border-neutral-200 rounded-lg"
                />
              </div>

              <div>
                <Label className="text-[11px] font-semibold text-neutral-700">{t("job_tracker.salary_label", "Ekspektasi Gaji (Opsional)")}</Label>
                <Input
                  value={salaryExpectation}
                  onChange={e => setSalaryExpectation(e.target.value)}
                  placeholder={t("job_tracker.salary_ph", "cth: Rp 4.500.000 / bln")}
                  className="h-8 text-xs bg-white mt-1 border-neutral-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-[11px] font-semibold text-neutral-700">{t("job_tracker.follow_up_date", "Tanggal follow-up")}</Label>
                <Input
                  type="date"
                  value={followUpDate}
                  onChange={e => setFollowUpDate(e.target.value)}
                  className="h-8 text-xs bg-white mt-1 border-neutral-200 rounded-lg"
                />
              </div>
              <div>
                <Label className="text-[11px] font-semibold text-neutral-700">{t("job_tracker.cv_label", "CV yang dipakai")}</Label>
                <Select value={formCvId ? String(formCvId) : "none"} onValueChange={v => setFormCvId(v === "none" ? undefined : Number(v))}>
                  <SelectTrigger className="h-8 text-xs bg-white mt-1 border-neutral-200 rounded-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t("job_tracker.cv_none", "— Tanpa CV —")}</SelectItem>
                    {cvs.map(cv => (
                      <SelectItem key={cv.id} value={String(cv.id)}>{cv.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-[11px] font-semibold text-neutral-700">{t("job_tracker.notes_label", "Catatan Tambahan (Kontak HRD, Jadwal Wawancara, dll)")}</Label>
              <Input
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder={t("job_tracker.notes_ph", "cth: Interview tanggal 25 Nov via Zoom dengan Bu Rina")}
                className="h-8 text-xs bg-white mt-1 border-neutral-200 rounded-lg"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsAdding(false)}
                className="text-xs h-8"
              >
                {t("actions.cancel", "Batal")}
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={createMutation.isPending}
                className="text-xs h-8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4"
              >
                {createMutation.isPending ? <Spinner className="w-3.5 h-3.5" /> : t("job_tracker.save_btn", "Simpan Lamaran")}
              </Button>
            </div>
          </form>
        )}

        {/* Stats */}
        {applications.length > 0 && (
          <div className="px-4 pt-3 flex flex-wrap items-center gap-2 text-[11px]">
            {(Object.keys(labels) as JobStatus[]).map(s => (
              <span key={s} className="px-2 py-1 rounded-full bg-neutral-100 text-neutral-700 font-semibold">
                {labels[s]}: {stats.counts[s]}
              </span>
            ))}
            <span className="px-2 py-1 rounded-full bg-indigo-50 text-indigo-700 font-semibold">
              {t("job_tracker.response_rate", "Tingkat respons")}: {stats.responseRate}%
            </span>
            {stats.overdue > 0 && (
              <span className="px-2 py-1 rounded-full bg-red-50 text-red-700 font-semibold">
                ⚠ {t("job_tracker.overdue_count", "Follow-up terlewat")}: {stats.overdue}
              </span>
            )}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-x-auto overflow-y-auto p-4">
          {isLoading ? (
            <div className="py-16 text-center space-y-2">
              <Spinner className="w-8 h-8 text-indigo-600 mx-auto" />
              <p className="text-xs text-neutral-500">{t("job_tracker.loading", "Memuat daftar lamaran...")}</p>
            </div>
          ) : applications.length === 0 && !isAdding ? (
            <div className="py-16 text-center space-y-3 max-w-sm mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto border border-indigo-100">
                <Briefcase className="w-7 h-7" />
              </div>
              <h4 className="text-sm font-bold text-neutral-800">{t("job_tracker.empty_title", "Belum Ada Lamaran yang Dicatat")}</h4>
              <p className="text-xs text-neutral-500 leading-relaxed">
                {t("job_tracker.empty_desc", "Mulai catat setiap lamaran yang Anda kirim ke perusahaan atau sekolah agar proses rekrutmen terorganisir rapi.")}
              </p>
              <Button onClick={() => setIsAdding(true)} className="text-xs gap-1.5 h-8 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl">
                <Plus className="w-3.5 h-3.5" />
                {t("job_tracker.first_app_btn", "Catat Lamaran Pertama")}
              </Button>
            </div>
          ) : view === "board" ? (
            <JobTrackerBoard
              applications={applications}
              cvs={cvs}
              labels={labels}
              onStatusChange={changeStatus}
              onPatch={patchApp}
              onDelete={removeApp}
            />
          ) : (
            <ul className="space-y-2">
              {applications.map(app => {
                const overdue = isOverdue(app);
                return (
                  <li
                    key={app.id}
                    className={`flex flex-wrap items-center gap-3 p-2.5 rounded-lg border bg-white text-xs ${overdue ? "border-red-300" : "border-neutral-200"}`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-neutral-900 truncate">{app.jobTitle}</p>
                      <p className="text-[11px] text-neutral-600 truncate">{app.companyName}</p>
                    </div>
                    {app.followUpDate && (
                      <span className={`text-[10px] font-semibold ${overdue ? "text-red-600" : "text-neutral-500"}`}>
                        {overdue ? "⚠ " : ""}{app.followUpDate}
                      </span>
                    )}
                    <select
                      value={app.status}
                      onChange={e => changeStatus(app.id, e.target.value as JobStatus)}
                      className="text-[11px] font-semibold bg-neutral-100 border border-neutral-200 rounded px-1 py-0.5"
                    >
                      {(Object.keys(labels) as JobStatus[]).map(s => (
                        <option key={s} value={s}>{labels[s]}</option>
                      ))}
                    </select>
                    {app.jobUrl && (
                      <a href={app.jobUrl} target="_blank" rel="noreferrer" className="text-neutral-400 hover:text-neutral-700">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button type="button" onClick={() => removeApp(app.id)} className="text-neutral-400 hover:text-red-600" title={t("actions.delete", "Hapus")}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>


        {/* Footer */}
        <div className="p-3 bg-neutral-50 border-t border-neutral-100 flex items-center justify-between px-5">
          <span className="text-xs text-neutral-500">
            {t("job_tracker.total_active", "Total Lamaran Aktif:")} <strong>{applications.length}</strong>
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-xs h-8 border-neutral-200 rounded-lg"
          >
            {t("actions.close", "Tutup")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
