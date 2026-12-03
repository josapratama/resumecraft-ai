import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Wand2, Circle, User, Mail, Phone, MapPin, Check, Save, Camera, Trash2, Upload, Briefcase, QrCode, Globe, Crop, ImagePlus, X } from "lucide-react";
import AIAssistant from "./AIAssistant";
import PhotoCropperModal from "./PhotoCropperModal";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import type { PersonalInfo } from "@/types/cv";

interface PersonalInfoFormProps {
  cvId: number;
  initialData: PersonalInfo | null;
  initialTargetRole?: string | null;
  initialPortfolioUrl?: string | null;
  initialShowQrCode?: number;
  onDataChange?: (personalInfo: PersonalInfo) => void;
  onTargetRoleChange?: (targetRole: string) => void;
  onPortfolioUrlChange?: (portfolioUrl: string) => void;
  onShowQrCodeChange?: (showQrCode: number) => void;
}

export default function PersonalInfoForm({
  cvId,
  initialData,
  initialTargetRole,
  initialPortfolioUrl,
  initialShowQrCode,
  onDataChange,
  onTargetRoleChange,
  onPortfolioUrlChange,
  onShowQrCodeChange,
}: PersonalInfoFormProps) {
  const { t } = useI18n();
  const [targetRole, setTargetRole] = useState(initialTargetRole || "");
  const [savedTargetRole, setSavedTargetRole] = useState(initialTargetRole || "");
  const [portfolioUrl, setPortfolioUrl] = useState(initialPortfolioUrl || "");
  const [savedPortfolioUrl, setSavedPortfolioUrl] = useState(initialPortfolioUrl || "");
  const [showQrCode, setShowQrCode] = useState(initialShowQrCode !== undefined ? initialShowQrCode !== 0 : true);
  const [savedShowQrCode, setSavedShowQrCode] = useState(initialShowQrCode !== undefined ? initialShowQrCode !== 0 : true);

  const [savedData, setSavedData] = useState({
    fullName: initialData?.fullName || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    location: initialData?.location || "",
    professionalSummary: initialData?.professionalSummary || "",
    photoUrl: initialData?.photoUrl || "",
  });

  const [formData, setFormData] = useState({ ...savedData });
  const [isImprovingText, setIsImprovingText] = useState(false);

  // True when any field differs from the last saved value
  const isDirty = useMemo(
    () =>
      targetRole !== savedTargetRole ||
      portfolioUrl !== savedPortfolioUrl ||
      showQrCode !== savedShowQrCode ||
      (Object.keys(formData) as (keyof typeof formData)[]).some(
        k => formData[k] !== savedData[k]
      ),
    [formData, savedData, targetRole, savedTargetRole, portfolioUrl, savedPortfolioUrl, showQrCode, savedShowQrCode]
  );

  const updateMutation = trpc.cv.personalInfo.update.useMutation({
    onSuccess: result => {
      setSavedData({ ...formData });
      toast.success(t("personal.saved", "Personal information saved"));
      if (onDataChange && result) {
        onDataChange(result as PersonalInfo);
      }
    },
    onError: () => {
      toast.error(t("personal.save_failed", "Failed to save personal information"));
    },
  });

  const updateDesignMutation = trpc.cv.updateDesign.useMutation({
    onSuccess: () => {
      setSavedTargetRole(targetRole);
      setSavedPortfolioUrl(portfolioUrl);
      setSavedShowQrCode(showQrCode);
      onTargetRoleChange?.(targetRole);
      onPortfolioUrlChange?.(portfolioUrl);
      onShowQrCodeChange?.(showQrCode ? 1 : 0);
    },
  });

  const improveTextMutation = trpc.cvAI.improveText.useMutation({
    onSuccess: (data: any) => {
      const improved =
        typeof data.improvedText === "string"
          ? data.improvedText
          : String(data.improvedText);
      setFormData(prev => ({ ...prev, professionalSummary: improved }));
      setIsImprovingText(false);
      toast.success(t("personal.summary_improved", "Ringkasan profesional berhasil ditingkatkan dengan AI!"));
    },
    onError: () => {
      setIsImprovingText(false);
      toast.error(t("personal.summary_improve_failed", "Gagal meningkatkan ringkasan dengan AI"));
    },
  });

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const [rawImageForCrop, setRawImageForCrop] = useState<string>("");
  const [showCropperModal, setShowCropperModal] = useState<boolean>(false);
  const [summaryPosterImage, setSummaryPosterImage] = useState<string>("");
  const [summaryTargetPosition, setSummaryTargetPosition] = useState<string>("");
  const [previousSummary, setPreviousSummary] = useState<string | null>(null);

  const handleSummaryPosterUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t("personal.invalid_image_type", "Harap unggah file gambar yang valid (JPG, PNG, WebP)"));
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      toast.error(t("personal.image_too_large", "Ukuran gambar maksimal 6MB"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSummaryPosterImage(reader.result);
        toast.success(t("personal.poster_attached", "Gambar lowongan dilampirkan. Klik 'Tingkatkan dengan AI' untuk mencocokkan ringkasan."));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(t("personal.invalid_image_type", "Harap unggah file gambar yang valid (JPG, PNG, WebP)"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result) {
        setRawImageForCrop(reader.result as string);
        setShowCropperModal(true);
      }
    };
    reader.readAsDataURL(file);
    // Clear input so same file can be re-selected
    e.target.value = "";
  };

  const handleCropComplete = (croppedDataUrl: string) => {
    handleChange("photoUrl", croppedDataUrl);
    toast.success(t("personal.photo_cropped_success", "Foto berhasil dipotong & disesuaikan! Klik Simpan untuk menerapkan."));
  };

  const handleRemovePhoto = () => {
    handleChange("photoUrl", "");
    toast.info(t("personal.photo_removed", "Foto profil dihapus. Klik Simpan untuk menerapkan."));
  };

  const handleSave = () => {
    updateMutation.mutate({ cvId, ...formData });
    if (
      targetRole !== savedTargetRole ||
      portfolioUrl !== savedPortfolioUrl ||
      showQrCode !== savedShowQrCode
    ) {
      updateDesignMutation.mutate({
        cvId,
        targetRole,
        portfolioUrl: portfolioUrl.trim(),
        showQrCode: showQrCode ? 1 : 0,
      });
    }
  };

  const handleImproveText = () => {
    if (!formData.professionalSummary.trim() && !summaryTargetPosition.trim() && !summaryPosterImage) {
      toast.error(t("personal.write_summary_first", "Tulis draf ringkasan, isi posisi target, atau lampirkan gambar lowongan terlebih dahulu"));
      return;
    }
    setPreviousSummary(formData.professionalSummary);
    setIsImprovingText(true);
    improveTextMutation.mutate({
      cvId,
      text: formData.professionalSummary,
      context: "summary",
      targetRole: summaryTargetPosition.trim() || undefined,
      imageUrl: summaryPosterImage || undefined,
    });
  };

  return (
    <Card className="p-5 sm:p-6 border border-neutral-200 bg-white rounded-2xl shadow-xs">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-100">
        <div>
          <h3 className="text-base font-bold text-neutral-900 leading-tight">
            {t("personal.title", "Personal Information")}
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            {t("personal.subtitle", "Your name, contact details, and career overview")}
          </p>
        </div>
        {isDirty && (
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            {t("personal.unsaved", "Unsaved changes")}
          </span>
        )}
      </div>

      <div className="space-y-4">
        {/* Profile Photo (Pas Foto) */}
        <div className="p-4 bg-neutral-50/80 border border-neutral-200/80 rounded-xl">
          <Label className="text-xs font-semibold text-neutral-600 uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
            <Camera className="w-3.5 h-3.5 text-neutral-500" />
            {t("personal.photo_label", "Profile Photo / Pas Foto (Optional)")}
          </Label>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative group w-20 h-20 rounded-full border-2 border-neutral-200 overflow-hidden bg-white flex items-center justify-center shrink-0 shadow-xs">
              {formData.photoUrl ? (
                <img
                  src={formData.photoUrl}
                  alt="Profile Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-8 h-8 text-neutral-300" />
              )}
            </div>
            <div className="flex-1 w-full space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer inline-flex items-center gap-1.5 bg-neutral-900 text-white hover:bg-neutral-800 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors shadow-xs">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t("personal.choose_photo", "Choose Photo")}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                {formData.photoUrl && (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setRawImageForCrop(formData.photoUrl);
                        setShowCropperModal(true);
                      }}
                      className="text-xs h-8 px-2.5 rounded-lg border-neutral-300 gap-1 text-neutral-700 hover:bg-neutral-100"
                    >
                      <Crop className="w-3.5 h-3.5 text-blue-600" />
                      <span>{t("personal.adjust_photo", "Paskan Foto")}</span>
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleRemovePhoto}
                      className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 h-8 px-2.5 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      {t("personal.remove_photo", "Remove")}
                    </Button>
                  </>
                )}
              </div>
              <Input
                value={formData.photoUrl}
                onChange={e => handleChange("photoUrl", e.target.value)}
                placeholder={t("personal.photo_placeholder", "or paste image URL (e.g. https://...)")}
                className="text-xs h-8 bg-white border-neutral-200 focus:border-neutral-900 rounded-lg"
              />
              <p className="text-[11px] text-neutral-400">
                {t("personal.photo_hint", "Supports JPG, PNG, WebP or direct image links. Compressed automatically for sharp PDF export.")}
              </p>
            </div>
          </div>
        </div>

        {/* Full Name */}
        <div>
          <Label className="text-xs font-semibold text-neutral-600 uppercase tracking-wider flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-neutral-400" />
            {t("personal.full_name", "Full Name")}
          </Label>
          <Input
            value={formData.fullName}
            onChange={e => handleChange("fullName", e.target.value)}
            placeholder="e.g. Johnathan Doe"
            className="mt-1.5 border-neutral-200 focus:border-neutral-900 rounded-xl"
          />
        </div>

        {/* Target Role / Subtitle Profesi */}
        <div>
          <Label className="text-xs font-semibold text-neutral-600 uppercase tracking-wider flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-neutral-400" />
              {t("personal.target_role", "Posisi / Subtitle Profesi")}
            </span>
            <span className="text-[11px] text-neutral-400 font-normal lowercase tracking-normal">
              {t("personal.optional", "opsional")}
            </span>
          </Label>
          <Input
            value={targetRole}
            onChange={e => {
              const val = e.target.value;
              setTargetRole(val);
              onTargetRoleChange?.(val);
            }}
            placeholder={t("personal.target_role_placeholder", "Contoh: Guru Kimia / Tenaga Pendidik / Data Analyst")}
            className="mt-1.5 border-neutral-200 focus:border-neutral-900 rounded-xl"
          />
          <p className="text-[11px] text-neutral-400 mt-1">
            {t("personal.target_role_hint", "Teks ini muncul tepat di bawah nama pada CV. Kosongkan jika ingin disembunyikan.")}
          </p>
        </div>

        {/* Email & Phone Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-semibold text-neutral-600 uppercase tracking-wider flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-neutral-400" />
              {t("personal.email", "Email Address")}
            </Label>
            <Input
              type="email"
              value={formData.email}
              onChange={e => handleChange("email", e.target.value)}
              placeholder="e.g. john@example.com"
              className="mt-1.5 border-neutral-200 focus:border-neutral-900 rounded-xl"
            />
          </div>
          <div>
            <Label className="text-xs font-semibold text-neutral-600 uppercase tracking-wider flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-neutral-400" />
              {t("personal.phone", "Phone Number")}
            </Label>
            <Input
              value={formData.phone}
              onChange={e => handleChange("phone", e.target.value)}
              placeholder="e.g. +1 (555) 123-4567"
              className="mt-1.5 border-neutral-200 focus:border-neutral-900 rounded-xl"
            />
          </div>
        </div>

        {/* Location */}
        <div>
          <Label className="text-xs font-semibold text-neutral-600 uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-neutral-400" />
            {t("personal.location", "Location (City, Country)")}
          </Label>
          <Input
            value={formData.location}
            onChange={e => handleChange("location", e.target.value)}
            placeholder="e.g. San Francisco, CA or Jakarta, Indonesia"
            className="mt-1.5 border-neutral-200 focus:border-neutral-900 rounded-xl"
          />
        </div>

        {/* Portfolio / LinkedIn / Personal Website */}
        <div>
          <Label className="text-xs font-semibold text-neutral-600 uppercase tracking-wider flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-neutral-400" />
              {t("personal.portfolio_label", "Tautan Portofolio / LinkedIn / Web Pribadi")}
            </span>
            <span className="text-[11px] text-neutral-400 font-normal lowercase tracking-normal">
              {t("personal.optional", "opsional")}
            </span>
          </Label>
          <Input
            value={portfolioUrl}
            onChange={e => {
              const val = e.target.value;
              setPortfolioUrl(val);
              onPortfolioUrlChange?.(val);
            }}
            placeholder={t("personal.portfolio_placeholder", "Contoh: https://linkedin.com/in/nama atau https://portfolio.example.com")}
            className="mt-1.5 border-neutral-200 focus:border-neutral-900 rounded-xl"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            <span className="text-[10px] text-neutral-400 font-medium self-center">{t("personal.quick_preset", "Preset Cepat:")}</span>
            <button
              type="button"
              onClick={() => {
                const url = "https://linkedin.com/in/";
                setPortfolioUrl(url);
                onPortfolioUrlChange?.(url);
              }}
              className="text-[10px] px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors cursor-pointer"
            >
              {t("personal.preset_linkedin", "💼 LinkedIn")}
            </button>
            <button
              type="button"
              onClick={() => {
                const nameSlug = (formData.fullName || "profil").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-");
                const url = `https://${nameSlug}.example.com`;
                setPortfolioUrl(url);
                onPortfolioUrlChange?.(url);
              }}
              className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer"
            >
              {t("personal.preset_web", "🌐 Portofolio Web Pribadi")}
            </button>
            <button
              type="button"
              onClick={() => {
                setPortfolioUrl("");
                onPortfolioUrlChange?.("");
              }}
              className="text-[10px] px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 hover:bg-neutral-200 border border-neutral-200 transition-colors cursor-pointer"
              title={t("personal.preset_public_title", "Jika dikosongkan, QR code otomatis mengarah ke Link Publik CV ini")}
            >
              {t("personal.preset_public", "🔗 Link Publik CV")}
            </button>
          </div>
        </div>

        {/* Professional Summary */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <Label className="text-xs font-semibold text-neutral-600 uppercase tracking-wider">
              {t("personal.summary", "Professional Summary")}
            </Label>
            <div className="flex flex-wrap items-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 h-7 rounded-lg border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 text-xs font-medium transition-colors">
                <ImagePlus className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t("personal.attach_job_image", "Gambar Loker")}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleSummaryPosterUpload}
                  className="hidden"
                />
              </label>
              <Button
                variant="outline"
                size="sm"
                onClick={handleImproveText}
                disabled={isImprovingText || (!formData.professionalSummary.trim() && !summaryTargetPosition.trim() && !summaryPosterImage)}
                className="gap-1.5 border-neutral-200 text-neutral-700 hover:bg-neutral-100 text-xs h-7 px-2.5 rounded-lg"
              >
                {isImprovingText ? (
                  <Spinner className="w-3 h-3" />
                ) : (
                  <Wand2 className="w-3 h-3 text-indigo-600" />
                )}
                <span>{t("personal.enhance_ai", "Enhance with AI")}</span>
              </Button>
              <AIAssistant
                cvId={cvId}
                type="summary"
                onTextGenerated={text =>
                  handleChange("professionalSummary", text)
                }
              />
            </div>
          </div>
          <div className="mb-2.5 flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Briefcase className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <Input
                value={summaryTargetPosition}
                onChange={e => setSummaryTargetPosition(e.target.value)}
                placeholder={t("personal.target_position_placeholder", "Posisi yang dilamar (opsional, cth: Data Analyst / Admin)")}
                className="pl-8 h-8 text-xs border-neutral-200 focus:border-indigo-500 rounded-lg bg-neutral-50/70"
              />
            </div>
            {summaryPosterImage && (
              <span className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px]">
                <img src={summaryPosterImage} alt="Job poster" className="w-4 h-4 rounded object-cover" />
                <span>{t("personal.poster_ready", "Gambar loker terlampir")}</span>
                <button
                  type="button"
                  onClick={() => setSummaryPosterImage("")}
                  className="text-emerald-700 hover:text-red-600"
                  title="Hapus gambar"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {previousSummary !== null && (
              <button
                type="button"
                onClick={() => {
                  handleChange("professionalSummary", previousSummary);
                  setPreviousSummary(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-medium transition-colors"
              >
                ↺ {t("personal.undo_ai", "Kembalikan Sebelum AI")}
              </button>
            )}
          </div>
          <Textarea
            value={formData.professionalSummary}
            onChange={e => handleChange("professionalSummary", e.target.value)}
            placeholder={t("personal.summary_placeholder", "Write 2-4 sentences highlighting your years of experience, core expertise, and notable career achievements...")}
            className="border-neutral-200 focus:border-neutral-900 rounded-xl min-h-28 text-sm leading-relaxed"
          />
        </div>

        {/* QR Code Portofolio Setting */}
        <div className="p-3.5 bg-neutral-50/80 rounded-xl border border-neutral-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                <QrCode className="w-4 h-4" />
              </div>
              <div>
                <Label htmlFor="toggle-qr" className="text-xs font-semibold text-neutral-800 cursor-pointer block">
                  {t("personal.qr_label", "Tampilkan QR Code Portofolio di CV")}
                </Label>
                <p className="text-[11px] text-neutral-500">
                  {t("personal.qr_desc", "Scan kamera HP langsung membuka tautan portofolio / LinkedIn yang diisi di atas")}
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              id="toggle-qr"
              checked={showQrCode}
              onChange={e => setShowQrCode(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
            />
          </div>
        </div>

        {/* Save Button */}
        <Button
          onClick={handleSave}
          disabled={updateMutation.isPending || !isDirty}
          className={`w-full gap-2 rounded-xl h-10 font-semibold text-xs sm:text-sm transition-all shadow-xs ${
            isDirty
              ? "bg-neutral-900 text-white hover:bg-neutral-800"
              : "bg-neutral-100 text-neutral-400 cursor-not-allowed hover:bg-neutral-100"
          }`}
        >
          {updateMutation.isPending ? (
            <>
              <Spinner className="w-4 h-4" />
              <span>{t("personal.saving", "Saving Changes...")}</span>
            </>
          ) : isDirty ? (
            <>
              <Save className="w-4 h-4" />
              <span>{t("personal.save_changes", "Save Changes")}</span>
            </>
          ) : (
            <>
              <Check className="w-4 h-4 text-emerald-600" />
              <span>{t("personal.saved", "Saved & Up to Date")}</span>
            </>
          )}
        </Button>
      </div>

      <PhotoCropperModal
        isOpen={showCropperModal}
        onClose={() => setShowCropperModal(false)}
        imageSrc={rawImageForCrop}
        onCropComplete={handleCropComplete}
      />
    </Card>
  );
}
