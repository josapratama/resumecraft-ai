import { Download, Edit3, Eye, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { SignaturePadModal } from "./SignaturePadModal";
import CoverLetterGrammarModal from "./CoverLetterGrammarModal";
import type { CoverLetterData } from "./types";

interface CoverLetterMobileAndModalsProps {
  mobileTab: "editor" | "preview";
  setMobileTab: (tab: "editor" | "preview") => void;
  handleExportPDF: () => void;
  handleCopyWhatsAppText: () => void;
  isSignatureModalOpen: boolean;
  setIsSignatureModalOpen: (v: boolean) => void;
  showGrammarModal: boolean;
  setShowGrammarModal: (v: boolean) => void;
  letterData: CoverLetterData;
  setLetterData: React.Dispatch<React.SetStateAction<CoverLetterData>>;
  t: (key: string, fallback?: string) => string;
}

export default function CoverLetterMobileAndModals({
  mobileTab,
  setMobileTab,
  handleExportPDF,
  handleCopyWhatsAppText,
  isSignatureModalOpen,
  setIsSignatureModalOpen,
  showGrammarModal,
  setShowGrammarModal,
  letterData,
  setLetterData,
  t,
}: CoverLetterMobileAndModalsProps) {
  return (
    <>
      <div className="md:hidden fixed bottom-4 left-0 right-0 z-40 px-4 flex justify-center pointer-events-none">
        <div className="pointer-events-auto bg-slate-900/95 backdrop-blur-md text-white border border-slate-700/80 shadow-2xl rounded-full p-1.5 flex items-center gap-2">
          {mobileTab === "editor" ? (
            <button
              type="button"
              onClick={() => {
                setMobileTab("preview");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-full text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{t("cover_letter.btn_preview_mobile", "Lihat Surat A4")}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileTab("editor");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-900 rounded-full text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{t("cover_letter.btn_edit_mobile", "Sunting Surat")}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
            title="Download PDF Surat Lamaran"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>

          <button
            type="button"
            onClick={handleCopyWhatsAppText}
            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-700/90 hover:bg-emerald-600 text-white rounded-full text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
            title="Salin Format WhatsApp HRD"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>WA</span>
          </button>
        </div>
      </div>

      <SignaturePadModal
        isOpen={isSignatureModalOpen}
        onClose={() => setIsSignatureModalOpen(false)}
        initialSignature={letterData.signatureDataUrl}
        fullName={letterData.fullName}
        onSave={(dataUrl, type) => {
          setLetterData((prev) => ({
            ...prev,
            includeSignature: true,
            signatureDataUrl: dataUrl,
            signatureType: type,
          }));
          toast.success("Tanda tangan digital berhasil diterapkan!");
        }}
      />

      <CoverLetterGrammarModal
        isOpen={showGrammarModal}
        onClose={() => setShowGrammarModal(false)}
        fullLetterText={
          letterData.fullLetterText ||
          `${letterData.salutation}\n\n${letterData.opening}\n\n${letterData.body}\n\n${letterData.closing}`
        }
        onApplyPolished={(polished) => {
          setLetterData((prev) => ({
            ...prev,
            body: polished,
            fullLetterText: polished,
          }));
        }}
      />
    </>
  );
}
