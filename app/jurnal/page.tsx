import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { getSiswaSessionId } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { logoutMuridAction } from '../actions/murid';

type StatusJurnal = 'diajukan' | 'disetujui' | 'revisi';

interface JurnalRowRaw {
  id: string | number;
  tanggal: string;
  kompetensi: string;
  durasi_jam?: number | null;
  jam?: number | null;
  kegiatan: string;
  status?: string | null;
  catatan_pembimbing?: string | null;
  catatan_revisi?: string | null;
}

interface JurnalItem {
  id: string | number;
  tanggal: string;
  kompetensi: string;
  durasi_jam: number;
  kegiatan: string;
  status: StatusJurnal;
  catatan_pembimbing?: string | null;
}

interface SiswaProfil {
  id: string | number;
  nama: string;
  kelas: string;
  tempat_pkl: string;
  pembimbing: string;
}

function normalizeStatus(status?: string | null): StatusJurnal {
  const val = (status ?? '').toLowerCase();
  if (val === 'disetujui' || val === 'approved') return 'disetujui';
  if (val === 'revisi' || val === 'revision' || val === 'ditolak') return 'revisi';
  return 'diajukan';
}

function getStatusBadge(status: StatusJurnal) {
  if (status === 'disetujui') {
    return (
      <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
        Disetujui
      </span>
    );
  }
  if (status === 'revisi') {
    return (
      <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
        Revisi
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
      Diajukan
    </span>
  );
}

function JurnalSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-8 space-y-6 animate-pulse">
      <div className="h-44 rounded-xl border border-slate-200 bg-white p-6" />
      <div className="h-32 rounded-xl border border-slate-200 bg-white p-6" />
      <div className="h-32 rounded-xl border border-slate-200 bg-white p-6" />
    </div>
  );
}

async function JurnalWorkspaceContent() {
  const siswaId = await getSiswaSessionId();
  if (!siswaId) {
    redirect('/masuk');
  }

  const supabase = getSupabaseAdmin();

  const { data: siswaData } = await supabase
    .from('siswa')
    .select('id, nama, kelas, tempat_pkl, pembimbing')
    .eq('id', siswaId)
    .single();

  if (!siswaData) {
    redirect('/masuk');
  }

  const siswa = siswaData as SiswaProfil;

  let rawRows: JurnalRowRaw[] = [];

  const resBySiswa = await supabase
    .from('jurnal')
    .select('*')
    .eq('siswa_id', siswa.id)
    .order('tanggal', { ascending: false });

  if (!resBySiswa.error && resBySiswa.data && resBySiswa.data.length > 0) {
    rawRows = resBySiswa.data as JurnalRowRaw[];
  } else {
    const resByMurid = await supabase
      .from('jurnal')
      .select('*')
      .eq('murid_id', siswa.id)
      .order('tanggal', { ascending: false });

    if (!resByMurid.error && resByMurid.data && resByMurid.data.length > 0) {
      rawRows = resByMurid.data as JurnalRowRaw[];
    }
  }

  const jurnalList: JurnalItem[] = rawRows.map((row) => ({
    id: row.id,
    tanggal: row.tanggal,
    kompetensi: row.kompetensi,
    durasi_jam: Number(row.durasi_jam ?? row.jam ?? 0),
    kegiatan: row.kegiatan,
    status: normalizeStatus(row.status),
    catatan_pembimbing: row.catatan_pembimbing ?? row.catatan_revisi ?? null,
  }));

  const totalJam = jurnalList.reduce((acc, item) => acc + Number(item.durasi_jam || 0), 0);
  const totalJurnal = jurnalList.length;
  const totalDisetujui = jurnalList.filter((item) => item.status === 'disetujui').length;
  const totalRevisi = jurnalList.filter((item) => item.status === 'revisi').length;

  return (
    <main className="mx-auto max-w-5xl px-6 py-8 space-y-8">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-600">Profil Peserta PKL</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              {siswa.nama}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {siswa.kelas} &bull; Tempat PKL: <strong>{siswa.tempat_pkl}</strong> &bull; Pembimbing:{' '}
              <strong>{siswa.pembimbing}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/jurnal/baru"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
            >
              <span>+ Tambah Jurnal</span>
            </Link>
            <form action={logoutMuridAction}>
              <button
                type="submit"
                className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <p className="text-xs font-medium text-slate-500">Total Jam PKL</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900">{totalJam} jam</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <p className="text-xs font-medium text-slate-500">Total Jurnal</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900">{totalJurnal}</p>
          </div>
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4">
            <p className="text-xs font-medium text-emerald-700">Disetujui</p>
            <p className="mt-1.5 text-2xl font-bold text-emerald-700">{totalDisetujui}</p>
          </div>
          <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4">
            <p className="text-xs font-medium text-amber-800">Perlu Revisi</p>
            <p className="mt-1.5 text-2xl font-bold text-amber-700">{totalRevisi}</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-bold text-slate-900">Riwayat Jurnal Harian</h2>
          <Link
            href="/"
            className="text-xs font-medium text-slate-500 hover:text-slate-900 transition"
          >
            &larr; Beranda
          </Link>
        </div>

        {jurnalList.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-2xs">
            <p className="text-sm font-medium text-slate-700">Belum ada jurnal harian tercatat.</p>
            <p className="mt-1 text-xs text-slate-500">
              Klik tombol <strong>+ Tambah Jurnal</strong> untuk mulai mencatat aktivitas PKL.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {jurnalList.map((item) => {
              const isLocked = item.status === 'disetujui';
              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5 text-sm">
                      <span className="font-bold text-slate-900">{item.tanggal}</span>
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {item.kompetensi}
                      </span>
                      <span className="text-xs text-slate-500">{item.durasi_jam} jam</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      {getStatusBadge(item.status)}
                      {isLocked ? (
                        <span className="text-xs text-slate-400">Terkunci (disetujui)</span>
                      ) : (
                        <Link
                          href={`/jurnal/${item.id}/ubah`}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                        >
                          Ubah Jurnal
                        </Link>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">{item.kegiatan}</p>

                  {item.catatan_pembimbing && (
                    <div className="rounded-lg border border-amber-200/90 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900">
                      <strong>Catatan Pembimbing:</strong> {item.catatan_pembimbing}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default function JurnalPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar active="jurnal" />
      <Suspense fallback={<JurnalSkeleton />}>
        <JurnalWorkspaceContent />
      </Suspense>
    </div>
  );
}