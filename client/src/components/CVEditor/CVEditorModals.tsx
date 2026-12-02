import { toast } from "sonner";
import ATSScoreModal from "@/components/CVEditor/ATSScoreModal";
import CoverLetterModal from "@/components/CVEditor/CoverLetterModal";
import InterviewPrepModal from "@/components/CVEditor/InterviewPrepModal";
import TranslateCVModal from "@/components/CVEditor/TranslateCVModal";
import SharePublicModal from "@/components/CVEditor/SharePublicModal";
import StyleCustomizerModal from "@/components/CVEditor/StyleCustomizerModal";
import GrammarCheckModal from "@/components/CVEditor/GrammarCheckModal";
import EmailDraftModal from "@/components/CVEditor/EmailDraftModal";
import JobTrackerModal from "@/components/JobTracker/JobTrackerModal";
import DocumentChecklistModal from "@/components/CVEditor/DocumentChecklistModal";
import SalaryBenchmarkModal from "@/components/CVEditor/SalaryBenchmarkModal";
import CareerPitchModal from "@/components/CVEditor/CareerPitchModal";
import JobMatcherModal from "@/components/CVEditor/JobMatcherModal";
import TemplateGalleryModal from "@/components/CVEditor/TemplateGalleryModal";
import DuplicateCVModal from "@/components/CVEditor/DuplicateCVModal";
import HRScreeningModal from "@/components/CVEditor/HRScreeningModal";
import WhatsAppPitchModal from "@/components/CVEditor/WhatsAppPitchModal";
import CVSnapshotModal from "@/components/CVEditor/CVSnapshotModal";
import type { FullCVData, TemplateId } from "@/types/cv";

interface CVEditorModalsProps {
  cvIdNum: number;
  cvData: FullCVData;
  displayData: FullCVData;
  template: TemplateId;
  setTemplate: (t: TemplateId) => void;
  setPreviewData: React.Dispatch<React.SetStateAction<FullCVData | null>>;
  updateCVMutation: { mutate: (args: { cvId: number; template: TemplateId }) => void };
  handleBackupCV: () => void;
  refetchFullCV: () => void;
  t: (key: string, fallback?: string) => string;
  showATSModal: boolean; setShowATSModal: (v: boolean) => void;
  showHRScreeningModal: boolean; setShowHRScreeningModal: (v: boolean) => void;
  showWAPitchModal: boolean; setShowWAPitchModal: (v: boolean) => void;
  showCoverLetterModal: boolean; setShowCoverLetterModal: (v: boolean) => void;
  showInterviewModal: boolean; setShowInterviewModal: (v: boolean) => void;
  showTranslateModal: boolean; setShowTranslateModal: (v: boolean) => void;
  showShareModal: boolean; setShowShareModal: (v: boolean) => void;
  showStyleModal: boolean; setShowStyleModal: (v: boolean) => void;
  showGrammarModal: boolean; setShowGrammarModal: (v: boolean) => void;
  showEmailDraftModal: boolean; setShowEmailDraftModal: (v: boolean) => void;
  showJobTrackerModal: boolean; setShowJobTrackerModal: (v: boolean) => void;
  showChecklistModal: boolean; setShowChecklistModal: (v: boolean) => void;
  showSalaryModal: boolean; setShowSalaryModal: (v: boolean) => void;
  showPitchModal: boolean; setShowPitchModal: (v: boolean) => void;
  showGalleryModal: boolean; setShowGalleryModal: (v: boolean) => void;
  showJobMatcherModal: boolean; setShowJobMatcherModal: (v: boolean) => void;
  showDuplicateModal: boolean; setShowDuplicateModal: (v: boolean) => void;
  showSnapshotModal: boolean; setShowSnapshotModal: (v: boolean) => void;
}

export default function CVEditorModals(props: CVEditorModalsProps) {
  const { cvIdNum, cvData, displayData, template, setTemplate, setPreviewData, updateCVMutation, handleBackupCV, refetchFullCV, t } = props;

  const cvTextParts = [
    displayData.cv.title,
    displayData.cv.targetRole,
    displayData.personalInfo?.professionalSummary,
    ...(displayData.workExperiences || []).flatMap((w) => [w.jobTitle, w.company, w.description]),
    ...(displayData.skills || []).map((s) => s.skillName),
    ...(displayData.projects || []).flatMap((p) => [p.projectName, p.description, p.technologies]),
  ].filter(Boolean) as string[];

  return (
    <>
      <ATSScoreModal
        cvId={cvIdNum}
        isOpen={props.showATSModal}
        onClose={() => props.setShowATSModal(false)}
        defaultRole={cvData.cv.targetRole || cvData.cv.title}
        cvTextParts={cvTextParts}
        latestWorkExp={displayData.workExperiences?.[0] ?? null}
      />
      <HRScreeningModal isOpen={props.showHRScreeningModal} onClose={() => props.setShowHRScreeningModal(false)} cvData={displayData} />
      <WhatsAppPitchModal isOpen={props.showWAPitchModal} onClose={() => props.setShowWAPitchModal(false)} cvData={displayData} />
      <CoverLetterModal cvId={cvIdNum} isOpen={props.showCoverLetterModal} onClose={() => props.setShowCoverLetterModal(false)} defaultRole={cvData.cv.targetRole || cvData.cv.title} cvData={cvData} />
      <InterviewPrepModal cvId={cvIdNum} isOpen={props.showInterviewModal} onClose={() => props.setShowInterviewModal(false)} defaultRole={cvData.cv.targetRole || cvData.cv.title} />
      <TranslateCVModal cvId={cvIdNum} isOpen={props.showTranslateModal} onClose={() => props.setShowTranslateModal(false)} currentTitle={cvData.cv.title} />
      <SharePublicModal cvId={cvIdNum} isOpen={props.showShareModal} onClose={() => props.setShowShareModal(false)} isPublic={cvData.cv.isPublic} shareSlug={cvData.cv.shareSlug} viewsCount={cvData.cv.viewsCount} />
      <StyleCustomizerModal
        cvId={cvIdNum}
        isOpen={props.showStyleModal}
        onClose={() => props.setShowStyleModal(false)}
        currentAccent={cvData.cv.accentColor}
        currentFont={cvData.cv.fontFamily}
        onStyleChange={(style) => {
          setPreviewData((prev) =>
            prev
              ? {
                  ...prev,
                  cv: {
                    ...prev.cv,
                    ...(style.accentColor ? { accentColor: style.accentColor } : {}),
                    ...(style.fontFamily ? { fontFamily: style.fontFamily } : {}),
                  },
                }
              : prev
          );
        }}
      />
      <GrammarCheckModal cvId={cvIdNum} isOpen={props.showGrammarModal} onClose={() => props.setShowGrammarModal(false)} />
      <EmailDraftModal isOpen={props.showEmailDraftModal} onClose={() => props.setShowEmailDraftModal(false)} cvData={cvData} />
      <JobTrackerModal isOpen={props.showJobTrackerModal} onClose={() => props.setShowJobTrackerModal(false)} defaultCvId={cvIdNum} />
      <DocumentChecklistModal isOpen={props.showChecklistModal} onClose={() => props.setShowChecklistModal(false)} cvId={cvIdNum} onBackupCV={handleBackupCV} />
      <SalaryBenchmarkModal isOpen={props.showSalaryModal} onClose={() => props.setShowSalaryModal(false)} defaultRole={cvData.cv.targetRole || ""} defaultLocation={cvData.personalInfo?.location || "Indonesia"} />
      <CareerPitchModal isOpen={props.showPitchModal} onClose={() => props.setShowPitchModal(false)} cvId={cvIdNum} candidateName={cvData.personalInfo?.fullName || "Kandidat"} />
      <TemplateGalleryModal
        isOpen={props.showGalleryModal}
        onClose={() => props.setShowGalleryModal(false)}
        currentTemplate={template}
        onSelectTemplate={(newTemplate) => {
          setTemplate(newTemplate);
          updateCVMutation.mutate({ cvId: cvIdNum, template: newTemplate });
          toast.success(`Template berhasil diubah ke: ${newTemplate}`);
        }}
      />
      <JobMatcherModal isOpen={props.showJobMatcherModal} onClose={() => props.setShowJobMatcherModal(false)} cvId={cvIdNum} defaultRole={cvData.cv.targetRole || cvData.cv.title} />
      <DuplicateCVModal isOpen={props.showDuplicateModal} onClose={() => props.setShowDuplicateModal(false)} cvId={cvIdNum} currentTitle={cvData.cv.title || "CV"} currentTargetRole={cvData.cv.targetRole} />
      <CVSnapshotModal
        cvId={cvIdNum}
        isOpen={props.showSnapshotModal}
        onClose={() => props.setShowSnapshotModal(false)}
        currentCVData={displayData}
        onRestoreSuccess={() => {
          refetchFullCV();
          toast.success(t("snapshot.restored_toast", "Data CV berhasil dipulihkan!"));
        }}
      />
    </>
  );
}
