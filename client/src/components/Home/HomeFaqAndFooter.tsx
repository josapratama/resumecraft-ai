import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronDown, Sparkles } from "lucide-react";

interface HomeFaqAndFooterProps {
  navigate: (path: string) => void;
  t: (key: string, fallback?: string) => string;
}

const FAQS = [
  {
    q: "Apa itu sistem ATS dan mengapa CV biasa sering gagal lolos?",
    a: "ATS (Applicant Tracking System) adalah perangkat lunak yang digunakan HRD perusahaan untuk menyaring dan membaca ribuan berkas pelamar secara otomatis. Template dengan tabel bertingkat, ikon terpisah, atau layout grafis berantakan di Canva seringkali tidak terbaca oleh ATS sehingga pelamar langsung tereliminasi sebelum dilihat oleh manusia.",
  },
  {
    q: "Apakah format ResumeCraft AI benar-benar lolos screening ATS?",
    a: "Ya, 100%. Setiap dari 29 template di ResumeCraft AI dibangun menggunakan struktur hierarki semantik HTML/CSS standar teks stream yang dapat diurai (parsed) dengan sempurna oleh mesin ATS seperti Workday, Greenhouse, Lever, Taleo, dan Jobstreet.",
  },
  {
    q: "Apakah ekspor PDF di ResumeCraft AI gratis dan tanpa watermark?",
    a: "Benar, Anda dapat mengunduh file PDF beresolusi tinggi maupun dokumen Microsoft Word (.docx) secara gratis tanpa watermark apapun selamanya.",
  },
  {
    q: "Bagaimana cara kerja fitur Visual Page-Break Guide (Garis Batas Cetak)?",
    a: "Di studio editor, terdapat garis penanda batas halaman kertas fisik (A4 maupun Letter) yang otomatis mengukur tinggi konten Anda. Anda bisa memantau apakah isi CV muat dalam 1 halaman atau 2 halaman agar tidak ada teks yang terpotong canggung saat dicetak oleh HRD.",
  },
  {
    q: "Apakah data pribadi saya aman dan terenkripsi?",
    a: "Keamanan dan privasi data Anda adalah prioritas utama kami. Seluruh data CV tersimpan di server aman dengan enkripsi modern dan tidak pernah diperjualbelikan kepada pihak ketiga manapun.",
  },
];

export default function HomeFaqAndFooter({ navigate, t }: HomeFaqAndFooterProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <>
      <section id="faq" className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <Badge className="bg-neutral-800 text-neutral-300 font-bold uppercase text-[10px]">
            {t("faq.badge", "Tanya Jawab")}
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            {t("faq.title", "Pertanyaan yang Sering Diajukan")}
          </h2>
          <p className="text-sm text-neutral-400">
            {t("faq.subtitle", "Pelajari mengapa ResumeCraft AI dirancang khusus untuk memenangkan persaingan karir modern.")}
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => (
            <div
              key={idx}
              className="border border-neutral-800 bg-neutral-900/60 rounded-2xl overflow-hidden transition-colors"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full p-5 text-left flex items-center justify-between text-sm sm:text-base font-bold text-white hover:text-red-400 transition-colors"
              >
                <span>{t(`faq.q${idx + 1}`, faq.q)}</span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-400 transition-transform duration-200 shrink-0 ml-4 ${
                    openFaq === idx ? "rotate-180 text-white" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-5 text-xs sm:text-sm text-neutral-400 leading-relaxed border-t border-neutral-800/80 pt-3">
                  {t(`faq.a${idx + 1}`, faq.a)}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 bg-gradient-to-r from-red-950 via-neutral-950 to-neutral-950 border-t border-neutral-800 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10">
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            {t("landing_page.final_cta_title", "Siap Raih Karir Impian Anda Sekarang?")}
          </h2>
          <p className="text-sm sm:text-base text-neutral-400 max-w-xl mx-auto">
            {t("landing_page.final_cta_desc", "Bergabunglah dengan ribuan profesional dan fresh graduate yang berhasil lolos wawancara kerja dengan ResumeCraft AI.")}
          </p>
          <Button
            size="lg"
            onClick={() => navigate("/login")}
            className="bg-red-600 hover:bg-red-500 text-white font-black text-sm px-8 py-6 rounded-2xl shadow-xl shadow-red-600/30 gap-2"
          >
            <span>{t("landing_page.final_cta_btn", "Mulai Buat Resume Gratis Sekarang")}</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      <footer className="border-t border-neutral-800 py-8 bg-neutral-950 text-neutral-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-neutral-400">
            <Sparkles className="w-4 h-4 text-red-500" />
            <span className="font-bold text-white">ResumeCraft AI</span> — {t("landing_page.footer_tagline", "Standar Keunggulan Karir Profesional.")}
          </div>
          <div>
            © {new Date().getFullYear()} {t("landing_page.footer_copyright", "ResumeCraft AI. Dilindungi Hak Cipta.")}
          </div>
        </div>
      </footer>
    </>
  );
}
