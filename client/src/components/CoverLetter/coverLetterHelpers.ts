import type { FullCVData } from "@/types/cv";
import type { CoverLetterData } from "./types";

export const ACCENT_COLORS = [
  { name: "Navy Blue", value: "#1e3a8a" },
  { name: "Royal Blue", value: "#2563eb" },
  { name: "Indigo", value: "#4f46e5" },
  { name: "Emerald Green", value: "#059669" },
  { name: "Rose Crimson", value: "#e11d48" },
  { name: "Purple Creative", value: "#7c3aed" },
  { name: "Amber Orange", value: "#d97706" },
  { name: "Slate Charcoal", value: "#0f172a" },
];

/**
 * Builds clean, dynamic cover letter data from the user's CV data.
 * Falls back to standard professional dummy values if CV data is empty.
 */
export function getInitialCoverLetterData(cvData?: FullCVData, defaultRole = ""): CoverLetterData {
  const fullName = cvData?.personalInfo?.fullName || "Nama Lengkap Pelamar";
  const email = cvData?.personalInfo?.email || "nama.pelamar@example.com";
  const phone = cvData?.personalInfo?.phone || "+62 812-3456-7890";
  const location = cvData?.personalInfo?.location || "Jakarta, Indonesia";
  const targetRole = defaultRole || cvData?.cv.targetRole || "Staff Administrasi";
  const portfolioUrl = cvData?.projects?.[0]?.link || "";

  const educationDegree = cvData?.educations?.[0]?.degree || "Sarjana (S1)";
  const educationSchool = cvData?.educations?.[0]?.school || "Universitas Terkemuka";
  const educationGpa = cvData?.educations?.[0]?.description?.match(/\d+\.\d+/)?.[0] || "";

  const firstExp = cvData?.workExperiences?.[0];
  const previousField = firstExp
    ? `Selain latar belakang akademis, saya juga memiliki pengalaman kerja sebagai ${firstExp.jobTitle} di ${firstExp.company}. Pengalaman tersebut semakin mengasah keterampilan teknis saya, pemahaman mendalam terhadap Standar Operasional Prosedur (SOP), ketelitian verifikasi data, serta kemampuan adaptasi kerja secara profesional.`
    : "Selain latar belakang akademis, saya juga memiliki pengalaman kerja praktik / magang yang semakin mengasah kemampuan teknis, kepatuhan terhadap Standar Operasional Prosedur (SOP), ketelitian administrasi dan verifikasi data, serta komunikasi profesional lintas fungsi.";

  const city = cvData?.personalInfo?.location?.split(",")?.[0]?.trim() || "Jakarta";

  return {
    fullName,
    email,
    phone,
    location,
    photoUrl: cvData?.personalInfo?.photoUrl || null,
    targetRole,
    portfolioUrl,

    recipientName: "Bapak/Ibu HRD",
    recipientTitle: "HRD Manager / Tim Rekrutmen",
    companyName: "PT Perusahaan Tujuan",
    companyAddress: "Di Tempat",
    jobTitle: targetRole,
    jobSource: "Portal Karir Resmi",
    date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }),
    city,

    includeLetterTitle: true,
    letterTitle: "SURAT LAMARAN KERJA",
    includeReferenceNumber: false,
    includeAttachmentsHeader: false,
    includeBiodataTable: false,

    subject: `Lamaran Pekerjaan – ${targetRole}`,
    referenceNumber: "LP/2026/XI/01",
    salutation: "Dengan Hormat,",
    opening: `Berdasarkan informasi lowongan pekerjaan yang saya peroleh mengenai posisi ${targetRole} di PT Perusahaan Tujuan, bersama surat ini saya bermaksud mengajukan permohonan diri untuk dapat bergabung dan berkontribusi sebagai tenaga profesional pada perusahaan/instansi yang Bapak/Ibu pimpin.`,
    body: `Saya merupakan lulusan ${educationDegree} dari ${educationSchool}${educationGpa ? ` (IPK ${educationGpa})` : ""} dengan keterampilan analitis yang baik, ketelitian tinggi, dan manajemen waktu yang terstruktur. Memiliki keahlian dalam administrasi dokumen, pengolahan data, serta pengoperasian perangkat lunak produktivitas yang relevan. Berbekal latar belakang tersebut, saya mampu beradaptasi dengan cepat dan siap memberikan kontribusi nyata bagi operasional perusahaan.`,
    previousField,
    skillsHighlight: [
      "Kemampuan komunikasi profesional, ramah, dan orientasi hasil kerja",
      "Ketelitian tinggi dalam administrasi data dan pengoperasian komputer",
      "Kedisiplinan kerja tim, kepatuhan terhadap SOP, serta adaptabilitas tinggi",
    ],
    attachments: [
      "Curriculum Vitae (CV) Terbaru",
      "Salinan Ijazah dan Transkrip Nilai Terlegalisir",
      "Salinan Sertifikat Keahlian / Kompetensi",
      "Pas Foto Berwarna Terbaru",
      "Salinan Dokumen Pendukung Lainnya",
    ],
    closing:
      "Demikian surat lamaran pekerjaan ini saya sampaikan. Besar harapan saya untuk diberikan kesempatan menghadiri tahapan wawancara agar dapat menjelaskan lebih mendalam mengenai kompetensi dan komitmen kerja yang saya miliki. Atas perhatian dan kesempatan yang Bapak/Ibu berikan, saya ucapkan terima kasih.",
    signOff: "Hormat Saya,",

    educationDegree,
    educationSchool,
    educationGpa,

    accentColor: cvData?.cv.accentColor || "#1e3a8a",
    fontFamily: "'Times New Roman', Times, serif",
    includeSignature: true,
  };
}
