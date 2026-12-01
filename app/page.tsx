import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <Navbar active="beranda" />

      {/* Main Split Content */}
      <main className="flex-1 flex items-center">
        <div className="mx-auto w-full max-w-6xl px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Kolom Kiri: Value Proposition & Alur Singkat */}
            <div className="lg:col-span-7 space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                <span>Praktik Kerja Lapangan (PKL)</span>
              </div>

              <div className="space-y-4">
                <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-slate-900 leading-[1.18]">
                  Catat progres PKL lebih tertib dan terpantau pembimbing.
                </h1>
                <p className="max-w-xl text-base text-slate-600 leading-relaxed">
                  Kelola log aktivitas harian, pantau akumulasi jam praktik, dan cek status
                  validasi maupun catatan revisi dari guru pembimbing dalam satu sistem terpadu.
                </p>
              </div>

              {/* 3 Langkah Alur Kerja Ringkas */}
              <div className="pt-2 border-t border-slate-200/80">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
                  Alur Penggunaan
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-blue-700">
                      1
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">Masuk Kode Siswa</h2>
                      <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                        Akses cepat memakai kode unik pribadi tanpa registrasi rumit.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-blue-700">
                      2
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">Isi Jurnal Harian</h2>
                      <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                        Catat kegiatan, kompetensi, dan durasi jam kerja tiap hari.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-blue-700">
                      3
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900">Validasi Pembimbing</h2>
                      <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                        Pantau status disetujui atau perbaiki jika ada catatan revisi.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Kolom Kanan: Kartu Akses Portal */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Pilih Akses Portal</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Silakan masuk sesuai peran Anda di kegiatan PKL.
                  </p>
                </div>

                {/* Akses Utama: Peserta PKL / Murid */}
                <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">Portal Murid PKL</h3>
                        <p className="text-xs text-slate-600">
                          Isi jurnal harian &amp; cek akumulasi jam
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      Siswa
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <Link
                      href="/masuk"
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 transition"
                    >
                      <span>Masuk Kode Siswa</span>
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                    </Link>
                    <Link
                      href="/jurnal"
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                    >
                      Daftar Jurnal
                    </Link>
                  </div>
                </div>

                {/* Pembatas */}
                <div className="relative flex items-center py-1">
                  <div className="grow border-t border-slate-200" />
                  <span className="shrink mx-3 text-xs font-medium text-slate-400">
                    Akses Pengelola
                  </span>
                  <div className="grow border-t border-slate-200" />
                </div>

                {/* Akses Kedua: Guru Pembimbing / Admin */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                          />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          Guru Pembimbing / Admin
                        </h3>
                        <p className="text-xs text-slate-600">
                          Validasi jurnal, beri catatan &amp; kelola siswa
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      Admin
                    </span>
                  </div>

                  <Link
                    href="/login"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition"
                  >
                    <span>Masuk Portal Pembimbing</span>
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Minimalis */}
      <footer className="border-t border-slate-200/70 bg-white py-4">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-2 px-6 text-xs text-slate-500">
          <span>© 2026 Jurnal Harian PKL • Rekayasa Perangkat Lunak</span>
          <span>Data tersimpan aman &amp; terverifikasi pembimbing</span>
        </div>
      </footer>
    </div>
  );
}