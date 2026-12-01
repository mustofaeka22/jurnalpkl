'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface TambahSiswaFormProps {
  onCreateSiswa?: (payload: {
    nama: string;
    kelas: string;
    tempat_pkl: string;
    pembimbing: string;
  }) => Promise<{ ok?: boolean; error?: string; kode?: string }>;
}

function generateKodeAkses(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PKL-${suffix}`;
}

export default function TambahSiswaForm({ onCreateSiswa }: TambahSiswaFormProps) {
  const router = useRouter();
  const [nama, setNama] = useState('');
  const [kelas, setKelas] = useState('');
  const [tempatPkl, setTempatPkl] = useState('');
  const [pembimbing, setPembimbing] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdKode, setCreatedKode] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setCreatedKode(null);

    const cleanNama = nama.trim();
    const cleanKelas = kelas.trim();
    const cleanTempat = tempatPkl.trim();
    const cleanPembimbing = pembimbing.trim();

    if (cleanNama.length < 3 || cleanNama.length > 40) {
      setErrorMsg('Nama lengkap harus terdiri dari 3 sampai 40 karakter.');
      return;
    }
    if (!cleanKelas || !cleanTempat || !cleanPembimbing) {
      setErrorMsg('Kelas, Tempat PKL, dan Pembimbing wajib diisi.');
      return;
    }

    const kodeOtomatis = generateKodeAkses();

    startTransition(async () => {
      if (onCreateSiswa) {
        const res = await onCreateSiswa({
          nama: cleanNama,
          kelas: cleanKelas,
          tempat_pkl: cleanTempat,
          pembimbing: cleanPembimbing,
        });
        if (res?.error) {
          setErrorMsg(res.error);
          return;
        }
        setCreatedKode(res?.kode ?? kodeOtomatis);
      } else {
        const res = await fetch('/api/admin/siswa', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nama: cleanNama,
            kelas: cleanKelas,
            tempat_pkl: cleanTempat,
            pembimbing: cleanPembimbing,
            kode: kodeOtomatis,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setErrorMsg(data?.error ?? 'Gagal menambahkan data siswa.');
          return;
        }
        setCreatedKode(data?.kode ?? kodeOtomatis);
      }

      setNama('');
      setKelas('');
      setTempatPkl('');
      setPembimbing('');
      router.refresh();
    });
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs max-w-3xl">
      <h2 className="text-lg font-bold text-slate-900">Tambah Siswa Baru</h2>
      <p className="mt-1 text-xs text-slate-500">
        Isi data peserta PKL dengan lengkap. Kode akses siswa akan dibuatkan otomatis.
      </p>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMsg}
        </div>
      )}

      {createdKode && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex flex-wrap items-center justify-between gap-2">
          <span>
            Siswa berhasil ditambahkan dengan kode akses: <strong>{createdKode}</strong>
          </span>
          <Link href="/admin/siswa" className="font-semibold underline hover:text-emerald-950">
            Lihat di Daftar Siswa &rarr;
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="nama" className="block text-sm font-medium text-slate-700 mb-1.5">
              Nama Lengkap (3&ndash;40 huruf)
            </label>
            <input
              id="nama"
              name="nama"
              type="text"
              minLength={3}
              maxLength={40}
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Bima Saputra"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="kelas" className="block text-sm font-medium text-slate-700 mb-1.5">
              Kelas
            </label>
            <input
              id="kelas"
              name="kelas"
              type="text"
              required
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              placeholder="Contoh: XII RPL 1"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="tempat_pkl" className="block text-sm font-medium text-slate-700 mb-1.5">
              Tempat PKL
            </label>
            <input
              id="tempat_pkl"
              name="tempat_pkl"
              type="text"
              required
              value={tempatPkl}
              onChange={(e) => setTempatPkl(e.target.value)}
              placeholder="Contoh: CV Nusantara Digital"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="pembimbing" className="block text-sm font-medium text-slate-700 mb-1.5">
              Pembimbing
            </label>
            <input
              id="pembimbing"
              name="pembimbing"
              type="text"
              required
              value={pembimbing}
              onChange={(e) => setPembimbing(e.target.value)}
              placeholder="Contoh: Bu Ratna Sari"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 transition cursor-pointer"
          >
            {isPending ? 'Menyimpan...' : 'Tambah Siswa & Buat Kode'}
          </button>

          <Link
            href="/admin/siswa"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            Kembali ke Daftar Siswa
          </Link>
        </div>
      </form>
    </div>
  );
}