import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/session';
import TambahSiswaForm from './TambahSiswaForm';

async function TambahSiswaContent() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect('/login');
  }

  return <TambahSiswaForm />;
}

export default function TambahSiswaPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin/siswa"
              className="text-xs font-medium text-slate-600 hover:underline"
            >
              &larr; Kembali ke Daftar Siswa
            </Link>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">Tambah Peserta PKL Baru</h1>
            <p className="mt-1 text-sm text-slate-600">
              Formulir terpisah untuk mendaftarkan siswa PKL beserta pembuatan kode akses otomatis.
            </p>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-sm text-slate-500">
              Memuat formulir tambah siswa...
            </div>
          }
        >
          <TambahSiswaContent />
        </Suspense>
      </div>
    </main>
  );
}