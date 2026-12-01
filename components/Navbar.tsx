import Link from 'next/link';

export type NavActiveKey = 'beranda' | 'jurnal' | 'jurnal-baru' | 'masuk' | 'admin';

interface NavbarProps {
  active?: NavActiveKey;
  showAdminLink?: boolean;
}

export default function Navbar({ active, showAdminLink = true }: NavbarProps) {
  const isMuridWorkspace = active === 'jurnal' || active === 'jurnal-baru';

  const navItems: { key: NavActiveKey; label: string; href: string }[] = isMuridWorkspace
    ? [
        { key: 'jurnal', label: 'Riwayat Jurnal', href: '/jurnal' },
        { key: 'jurnal-baru', label: 'Tulis Jurnal', href: '/jurnal/baru' },
      ]
    : [
        { key: 'jurnal', label: 'Jurnal', href: '/jurnal' },
        { key: 'jurnal-baru', label: 'Jurnal Baru', href: '/jurnal/baru' },
        { key: 'masuk', label: 'Masuk Siswa', href: '/masuk' },
      ];

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-3.5">
        <div className="flex items-center gap-6 sm:gap-8">
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-2xs transition group-hover:bg-blue-700">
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
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-slate-900">
                Jurnal Harian PKL
              </span>
              <span className="block text-[11px] text-slate-500">
                {isMuridWorkspace ? 'Workspace Peserta PKL' : 'Pencatatan & Monitoring PKL'}
              </span>
            </div>
          </Link>

          <nav aria-label="Navigasi Utama" className="flex items-center gap-1.5">
            {navItems.map((item) => {
              const isActive = active === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isMuridWorkspace ? (
            active !== 'jurnal-baru' && (
              <Link
                href="/jurnal/baru"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-slate-800 transition"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                <span>Jurnal Baru</span>
              </Link>
            )
          ) : (
            showAdminLink && (
              <Link
                href="/login"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                  active === 'admin'
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <svg
                  className="h-4 w-4 opacity-80"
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
                <span>Portal Admin</span>
              </Link>
            )
          )}
        </div>
      </div>
    </header>
  );
}