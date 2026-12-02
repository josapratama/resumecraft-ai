import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Building, ExternalLink, GripVertical, MapPin, Trash2, CalendarClock } from "lucide-react";
import { toast } from "sonner";
import type { JobApplication } from "../../../../drizzle/schema";

export type JobStatus = "applied" | "screening" | "interview" | "offer" | "rejected";

export const STATUS_ORDER: JobStatus[] = ["applied", "screening", "interview", "offer", "rejected"];

export function todayStr() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function isOverdue(app: Pick<JobApplication, "followUpDate" | "status">) {
  return (
    !!app.followUpDate &&
    app.followUpDate < todayStr() &&
    (app.status === "applied" || app.status === "screening" || app.status === "interview")
  );
}

export interface CvOption {
  id: number;
  title: string;
}

interface BoardProps {
  applications: JobApplication[];
  cvs: CvOption[];
  labels: Record<JobStatus, string>;
  onStatusChange: (id: number, status: JobStatus) => void;
  onPatch: (id: number, data: { followUpDate?: string | null; cvId?: number | null }) => void;
  onDelete: (id: number) => void;
}

const COLUMN_COLOR: Record<JobStatus, string> = {
  applied: "bg-blue-50/70 border-blue-200",
  screening: "bg-amber-50/70 border-amber-200",
  interview: "bg-purple-50/70 border-purple-200",
  offer: "bg-emerald-50/70 border-emerald-200",
  rejected: "bg-slate-100/80 border-slate-200",
};

function CardBody({
  app,
  cvs,
  onPatch,
  onDelete,
  dragHandle,
}: {
  app: JobApplication;
  cvs: CvOption[];
  onPatch?: BoardProps["onPatch"];
  onDelete?: BoardProps["onDelete"];
  dragHandle?: React.ReactNode;
}) {
  const { t } = useI18n();
  const overdue = isOverdue(app);
  return (
    <div
      className={`p-2.5 bg-white rounded-lg border shadow-2xs space-y-2 text-xs ${
        overdue ? "border-red-300 ring-1 ring-red-200" : "border-neutral-200"
      }`}
    >
      <div className="flex items-start gap-1">
        {dragHandle}
        <div className="min-w-0 flex-1">
          <h5 className="font-bold text-neutral-900 leading-tight">{app.jobTitle}</h5>
          <p className="text-[11px] text-neutral-600 font-medium mt-0.5 flex items-center gap-1">
            <Building className="w-3 h-3 text-neutral-400 shrink-0" />
            <span className="truncate">{app.companyName}</span>
          </p>
        </div>
      </div>
      {app.location && (
        <p className="text-[10px] text-neutral-500 flex items-center gap-1">
          <MapPin className="w-3 h-3 text-neutral-400 shrink-0" />
          <span className="truncate">{app.location}</span>
        </p>
      )}
      {app.notes && (
        <p className="text-[10px] text-neutral-600 bg-neutral-50 p-1.5 rounded border border-neutral-100 leading-relaxed line-clamp-3">
          {app.notes}
        </p>
      )}
      {overdue && (
        <div className="p-1.5 rounded-md bg-red-50 border border-red-200 text-[10px] text-red-800 font-semibold flex items-center justify-between gap-2">
          <span>⚠ {t("job_tracker.overdue", "Follow-up terlewat")}</span>
          <button
            type="button"
            className="underline"
            onPointerDown={e => e.stopPropagation()}
            onClick={() => {
              const msg = `Selamat pagi/siang Bapak/Ibu Tim Rekrutmen ${app.companyName}.\n\nSaya pelamar posisi ${app.jobTitle} (berkas dikirim ${app.appliedDate ?? "-"}). Saya ingin menanyakan perkembangan proses seleksi. Terima kasih atas waktu dan perhatian Bapak/Ibu. 🙏`;
              navigator.clipboard.writeText(msg);
              toast.success(t("job_tracker.follow_up_copied", "Draf pesan follow-up disalin!"));
            }}
          >
            {t("actions.copy", "Salin Teks")}
          </button>
        </div>
      )}
      {onPatch && (
        <div className="space-y-1" onPointerDown={e => e.stopPropagation()}>
          <label className="flex items-center gap-1 text-[10px] text-neutral-500">
            <CalendarClock className={`w-3 h-3 shrink-0 ${overdue ? "text-red-500" : ""}`} />
            <input
              type="date"
              value={app.followUpDate ?? ""}
              onChange={e => onPatch(app.id, { followUpDate: e.target.value || null })}
              aria-label={t("job_tracker.follow_up_date", "Tanggal follow-up")}
              className={`flex-1 min-w-0 border rounded px-1 py-0.5 text-[10px] ${
                overdue ? "border-red-300 text-red-700" : "border-neutral-200"
              }`}
            />
          </label>
          <select
            value={app.cvId ?? ""}
            onChange={e => onPatch(app.id, { cvId: e.target.value ? Number(e.target.value) : null })}
            aria-label={t("job_tracker.cv_label", "CV yang dipakai")}
            className="w-full border border-neutral-200 rounded px-1 py-0.5 text-[10px] text-neutral-700"
          >
            <option value="">{t("job_tracker.cv_none", "— Tanpa CV —")}</option>
            {cvs.map(cv => (
              <option key={cv.id} value={cv.id}>
                {cv.title}
              </option>
            ))}
          </select>
        </div>
      )}
      {onDelete && (
        <div className="flex items-center justify-end gap-1 pt-1 border-t border-neutral-100" onPointerDown={e => e.stopPropagation()}>
          {app.jobUrl && (
            <a
              href={app.jobUrl}
              target="_blank"
              rel="noreferrer"
              className="w-5 h-5 flex items-center justify-center rounded hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700"
              title={t("job_tracker.open_link_tooltip", "Buka Link Lowongan")}
            >
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <button
            type="button"
            onClick={() => onDelete(app.id)}
            className="w-5 h-5 flex items-center justify-center rounded hover:bg-red-50 text-neutral-400 hover:text-red-600"
            title={t("actions.delete", "Hapus")}
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}

function DraggableCard({ app, cvs, onPatch, onDelete }: { app: JobApplication; cvs: CvOption[] } & Pick<BoardProps, "onPatch" | "onDelete">) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: app.id });
  return (
    <div ref={setNodeRef} className={isDragging ? "opacity-40" : ""}>
      <CardBody
        app={app}
        cvs={cvs}
        onPatch={onPatch}
        onDelete={onDelete}
        dragHandle={
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="mt-0.5 cursor-grab active:cursor-grabbing text-neutral-300 hover:text-neutral-600 touch-none"
            aria-label="Drag"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </button>
        }
      />
    </div>
  );
}

function Column({
  status,
  label,
  apps,
  cvs,
  onPatch,
  onDelete,
}: { status: JobStatus; label: string; apps: JobApplication[]; cvs: CvOption[] } & Pick<BoardProps, "onPatch" | "onDelete">) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <div
      ref={setNodeRef}
      className={`rounded-xl p-2.5 border flex flex-col gap-2 min-h-[160px] transition-colors ${COLUMN_COLOR[status]} ${
        isOver ? "ring-2 ring-indigo-400" : ""
      }`}
    >
      <div className="flex items-center justify-between pb-1.5 border-b border-neutral-200">
        <span className="text-[11px] font-bold text-neutral-700 uppercase tracking-wider">{label}</span>
        <span className="text-[10px] font-bold px-1.5 rounded-full bg-neutral-200 text-neutral-700">{apps.length}</span>
      </div>
      <div className="space-y-2 flex-1">
        {apps.map(app => (
          <DraggableCard key={app.id} app={app} cvs={cvs} onPatch={onPatch} onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
}

export default function JobTrackerBoard({ applications, cvs, labels, onStatusChange, onPatch, onDelete }: BoardProps) {
  const [activeId, setActiveId] = useState<number | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } })
  );
  const active = applications.find(a => a.id === activeId) ?? null;

  const handleStart = (e: DragStartEvent) => setActiveId(Number(e.active.id));
  const handleEnd = (e: DragEndEvent) => {
    setActiveId(null);
    if (!e.over) return;
    const target = String(e.over.id) as JobStatus;
    const app = applications.find(a => a.id === Number(e.active.id));
    if (app && STATUS_ORDER.includes(target) && app.status !== target) {
      onStatusChange(app.id, target);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleStart}
      onDragEnd={handleEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="grid grid-cols-5 gap-3 min-w-[900px]">
        {STATUS_ORDER.map(s => (
          <Column
            key={s}
            status={s}
            label={labels[s]}
            apps={applications.filter(a => a.status === s)}
            cvs={cvs}
            onPatch={onPatch}
            onDelete={onDelete}
          />
        ))}
      </div>
      <DragOverlay>{active ? <CardBody app={active} cvs={cvs} /> : null}</DragOverlay>
    </DndContext>
  );
}
