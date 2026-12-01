'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';

export interface SiswaItem {
  id: number;
  nama: string;
  kelas: string;
  tempat_pkl: string;
  pembimbing: string;
  kode: string;
  jumlah_jurnal: number;
}

interface SiswaManagerProps {
  initialSiswa: SiswaItem[];
  onDeleteSiswa?: (id: number) => Promise<{ ok?: boolean; error?: string }>;
}

export default function SiswaManager({ initialSiswa, onDeleteSiswa }: SiswaManagerProps) {
  const [siswaList, setSiswaList] = useState<SiswaItem[]>(initialSiswa);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'info'; text: string } | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete(item: SiswaItem) {
    setFeedback(null);

    if (item.jumlah_jurnal > 0) {
      setFeedback({
        type: 'error',
        text: `Siswa "${item.nama}" sudah memiliki ${item.jumlah_jurnal} jurnal sehingga tidak dapat dihapus.`,
      });
      return;
    }

    if (!onDeleteSiswa) {
      setFeedback({
        type: 'info',
        text: 'Aksi hapus siswa belum dihubungkan ke server action.',
      });
      return;
    }

    setDeletingId(item.id);
    startTransition(async () => {
      const res = await onDeleteSiswa(item.id);
      setDeletingId(null);

      if (res?.error) {
        setFeedback({ type: 'error', text: res.error });
        return;
      }

      setSiswaList((prev) => prev.filter((row) => row.id !== item.id));
      setFeedback({ type: 'info', text: `Data siswa "${item.nama}" berhasil dihapus.` });
    });
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Daftar Siswa Terdaftar</h2>
          <p className="text-xs text-slate-500">
            Total {siswaList.length} peserta PKL terdaftar. Siswa berjurnal tidak dapat dihapus.
          </p>
        </div>

        <Link
          href="/admin/siswa/baru"
          className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition"
        >
          + Tambah Siswa Baru
        </Link>
      </div>

      {feedback && (
        <div
          role="alert"
          className={`mx-6 mt-4 rounded-lg border px-4 py-3 text-sm ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-slate-200 bg-slate-50 text-slate-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-6 py-3">Nama</th>
              <th className="px-4 py-3">Kelas</th>
              <th className="px-4 py-3">Tempat PKL</th>
              <th className="px-4 py-3">Pembimbing</th>
              <th className="px-4 py-3">Kode Siswa</th>
              <th className="px-4 py-3 text-center">Jurnal</th>
              <th className="px-6 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {siswaList.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-sm text-slate-500">
                  Belum ada data siswa terdaftar. Klik <strong>+ Tambah Siswa</strong> untuk
                  menambahkan peserta PKL.
                </td>
              </tr>
            ) : (
              siswaList.map((item) => {
                const hasJurnal = item.jumlah_jurnal > 0;
                const isRowDeleting = isPending && deletingId === item.id;

                return (
                  <tr key={item.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-6 py-3.5 font-semibold text-slate-900">{item.nama}</td>
                    <td className="px-4 py-3.5">{item.kelas}</td>
                    <td className="px-4 py-3.5">{item.tempat_pkl}</td>
                    <td className="px-4 py-3.5">{item.pembimbing}</td>
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-800">
                      {item.kode}
                    </td>
                    <td className="px-4 py-3.5 text-center">{item.jumlah_jurnal}</td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={hasJurnal || isRowDeleting}
                        onClick={() => handleDelete(item)}
                        className="rounded-lg border border-red-200 bg-white px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-45 disabled:cursor-not-allowed transition cursor-pointer"
                      >
                        {isRowDeleting ? 'Menghapus...' : 'Hapus'}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}