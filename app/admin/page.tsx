import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { isAdminAuthenticated } from '@/lib/session';
import { logoutAdminAction } from '@/app/actions/admin';
import ReviewJurnalCard from './ReviewJurnalCard';

interface SiswaItem {
  id: number;
  nama: string;
  kelas: string;
  tempat_pkl: string;
  pembimbing: string;
}

interface JurnalItem {
  id: number;
  siswa_id: number;
  tanggal: string;
  kegiatan: string;
  kompetensi: string;
  durasi_jam: number;
  status: 'diajukan' | 'disetujui' | 'revisi';
  catatan: string | null;
}

async function AdminDashboardContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; siswa?: string }>;
}) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect('/login');
  }

  const sp = await searchParams;
  const statusFilter =
    sp.status === 'diajukan' || sp.status === 'disetujui' || sp.status === 'revisi'
      ? sp.status
      : 'semua';
  const siswaFilterId = sp.siswa && /^\d+$/.test(sp.siswa) ? Number(sp.siswa) : null;

  const supabase = getSupabaseAdmin();
  const [{ data: siswaRows }, { data: jurnalRows }] = await Promise.all([
    supabase
      .from('siswa')
      .select('id, nama, kelas, tempat_pkl, pembimbing')
      .order('nama', { ascending: true }),
    supabase
      .from('jurnal')
      .select('id, siswa_id, tanggal, kegiatan, kompetensi, durasi_jam, status, catatan')
      .order('tanggal', { ascending: false }),
  ]);

  const siswaList = (siswaRows ?? []) as SiswaItem[];
  const semuaJurnal = (jurnalRows ?? []) as JurnalItem[];

  const siswaMap = new Map<number, SiswaItem>();
  for (const s of siswaList) {
    siswaMap.set(s.id, s);
  }

  const rekapPerSiswa = siswaList.map((s) => {
    const milikSiswa = semuaJurnal.filter((j) => j.siswa_id === s.id);
    const totalJam = milikSiswa.reduce((sum, j) => sum + j.durasi_jam, 0);
    const jumlahJurnal = milikSiswa.length;
    const jumlahDisetujui = milikSiswa.filter((j) => j.status === 'disetujui').length;
    return {
      ...s,
      totalJam,
      jumlahJurnal,
      jumlahDisetujui,
    };
  });

  const totalJamSemua = semuaJurnal.reduce((sum, j) => sum + j.durasi_jam, 0);
  const totalDiajukan = semuaJurnal.filter((j) => j.status === 'diajukan').length;
  const totalDisetujui = semuaJurnal.filter((j) => j.status === 'disetujui').length;

  const jurnalTersaring = semuaJurnal
    .filter((j) => (statusFilter === 'semua' ? true : j.status === statusFilter))
    .filter((j) => (siswaFilterId ? j.siswa_id === siswaFilterId : true))
    .map((j) => {
      const infoSiswa = siswaMap.get(j.siswa_id);
      return {
        ...j,
        siswa_nama: infoSiswa?.nama ?? 'Siswa',
        siswa_kelas: infoSiswa?.kelas ?? '-',
        tempat_pkl: infoSiswa?.tempat_pkl ?? '-',
      };
    });

  const siswaTerpilih = siswaFilterId ? siswaMap.get(siswaFilterId) : null;

  return (
    <>
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Portal Admin / Pembimbing</p>
            <h1 className="text-xl font-bold text-slate-900">Rekap & Verifikasi Jurnal PKL</h1>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin/siswa/baru"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition"
            >
              + Tambah Siswa
            </Link>
            <Link
              href="/admin/siswa"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition"
            >
              Kelola Siswa
            </Link>
            <form action={logoutAdminAction}>
              <button
                type="submit"
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Bagian baru: Kartu ringkasan keseluruhan */}
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-medium text-slate-500">Peserta PKL</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900">{siswaList.length}</p>
            <p className="mt-1 text-[11px] text-slate-500">Siswa terdaftar aktif</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-medium text-slate-500">Total Jurnal Masuk</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900">{semuaJurnal.length}</p>
            <p className="mt-1 text-[11px] text-slate-500">{totalDiajukan} menunggu verifikasi</p>
          </div>

          <div className="bg-white rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
            <p className="text-xs font-medium text-emerald-700">Jurnal Disetujui</p>
            <p className="mt-1.5 text-2xl font-bold text-emerald-700">{totalDisetujui}</p>
            <p className="mt-1 text-[11px] text-emerald-700/80">Sudah terverifikasi</p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-medium text-slate-500">Akumulasi Jam</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900">{totalJamSemua} jam</p>
            <p className="mt-1 text-[11px] text-slate-500">Seluruh catatan siswa</p>
          </div>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Rekap Per Siswa</h2>
              <p className="text-xs text-slate-500">
                Klik nama siswa untuk memfilter riwayat jurnal pada bagian verifikasi di bawah.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-6">Nama Siswa</th>
                  <th className="py-3 px-4">Kelas</th>
                  <th className="py-3 px-4">Tempat PKL</th>
                  <th className="py-3 px-4 text-right">Jumlah Jurnal</th>
                  <th className="py-3 px-4 text-right">Disetujui</th>
                  <th className="py-3 px-6 text-right">Total Jam</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rekapPerSiswa.map((row) => {
                  const hrefFilter =
                    statusFilter !== 'semua'
                      ? `/admin?siswa=${row.id}&status=${statusFilter}`
                      : `/admin?siswa=${row.id}`;
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-6 font-medium text-slate-900">
                        <Link href={hrefFilter} className="hover:text-blue-600 hover:underline">
                          {row.nama}
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{row.kelas}</td>
                      <td className="py-3 px-4 text-slate-600">{row.tempat_pkl}</td>
                      <td className="py-3 px-4 text-right text-slate-900">{row.jumlahJurnal}</td>
                      <td className="py-3 px-4 text-right text-emerald-700 font-medium">
                        {row.jumlahDisetujui}
                      </td>
                      <td className="py-3 px-6 text-right font-semibold text-slate-900">
                        {row.totalJam} jam
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-wrap items-end justify-between gap-4">
            <form method="GET" className="flex flex-wrap items-end gap-4">
              <div>
                <label htmlFor="status" className="block text-xs font-medium text-slate-700 mb-1">
                  Filter Status
                </label>
                <select
                  id="status"
                  name="status"
                  defaultValue={statusFilter}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="semua">Semua Status</option>
                  <option value="diajukan">Diajukan</option>
                  <option value="disetujui">Disetujui</option>
                  <option value="revisi">Revisi</option>
                </select>
              </div>

              <div>
                <label htmlFor="siswa" className="block text-xs font-medium text-slate-700 mb-1">
                  Filter Siswa
                </label>
                <select
                  id="siswa"
                  name="siswa"
                  defaultValue={siswaFilterId ? String(siswaFilterId) : ''}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="">Semua Siswa</option>
                  {siswaList.map((s) => (
                    <option key={s.id} value={String(s.id)}>
                      {s.nama} ({s.kelas})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition cursor-pointer"
              >
                Terapkan Filter
              </button>

              {(statusFilter !== 'semua' || siswaFilterId) && (
                <Link
                  href="/admin"
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-600 hover:bg-slate-50"
                >
                  Reset
                </Link>
              )}
            </form>

            <div className="text-xs text-slate-500 text-right">
              <p>
                Menampilkan <strong>{jurnalTersaring.length}</strong> jurnal
              </p>
              {(statusFilter !== 'semua' || siswaTerpilih) && (
                <p className="mt-0.5 text-slate-600">
                  Filter: {statusFilter !== 'semua' ? `Status ${statusFilter}` : 'Semua status'}
                  {siswaTerpilih ? ` • ${siswaTerpilih.nama}` : ''}
                </p>
              )}
            </div>
          </div>

          {jurnalTersaring.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500 space-y-2">
              <p>Tidak ada jurnal yang cocok dengan filter yang dipilih.</p>
              {(statusFilter !== 'semua' || siswaFilterId) && (
                <Link
                  href="/admin"
                  className="inline-block text-xs font-medium text-slate-800 underline"
                >
                  Tampilkan semua jurnal
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {jurnalTersaring.map((item) => (
                <ReviewJurnalCard key={item.id} jurnal={item} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; siswa?: string }>;
}) {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <Suspense
        fallback={
          <div className="max-w-6xl mx-auto px-6 py-12 text-sm text-slate-500">
            Memuat dasbor admin...
          </div>
        }
      >
        <AdminDashboardContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}