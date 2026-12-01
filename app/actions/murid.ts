'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { clearSiswaSession, getSiswaSessionId, setSiswaSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export interface JurnalFormValues {
  tanggal?: string;
  kompetensi?: string;
  durasi_jam?: string;
  kegiatan?: string;
}

export interface JurnalFieldErrors {
  tanggal?: string;
  kompetensi?: string;
  durasi_jam?: string;
  kegiatan?: string;
}

export interface JurnalFormState {
  ok?: boolean;
  message?: string;
  error?: string;
  values?: JurnalFormValues;
  errors?: JurnalFieldErrors;
}

export interface MasukMuridState {
  ok?: boolean;
  message?: string;
  error?: string;
  kode?: string;
  values?: {
    kode?: string;
    nis?: string;
    email?: string;
    identifier?: string;
  };
}

const MIN_JAM = 1;
const MAX_JAM = 12;
const MAX_BACKDAYS = 30;

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getMinDateString(): string {
  const now = new Date();
  now.setDate(now.getDate() - MAX_BACKDAYS);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function validateJurnalFields(input: {
  tanggal: string;
  kompetensi: string;
  durasiJamRaw: string;
  kegiatan: string;
}): JurnalFieldErrors {
  const errors: JurnalFieldErrors = {};
  const today = getTodayDateString();
  const minDate = getMinDateString();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.tanggal)) {
    errors.tanggal = 'Format tanggal tidak valid.';
  } else if (input.tanggal > today) {
    errors.tanggal = 'Tanggal jurnal tidak boleh melebihi hari ini.';
  } else if (input.tanggal < minDate) {
    errors.tanggal = `Tanggal jurnal maksimal ${MAX_BACKDAYS} hari ke belakang (${minDate}).`;
  }

  if (!input.kompetensi.trim()) {
    errors.kompetensi = 'Kompetensi atau topik kegiatan wajib diisi.';
  }

  const durasiNum = Number(input.durasiJamRaw);
  if (
    !input.durasiJamRaw.trim() ||
    !Number.isInteger(durasiNum) ||
    durasiNum < MIN_JAM ||
    durasiNum > MAX_JAM
  ) {
    errors.durasi_jam = `Durasi harus angka bulat ${MIN_JAM}–${MAX_JAM} jam.`;
  }

  if (input.kegiatan.trim().length < 10) {
    errors.kegiatan = 'Uraian kegiatan minimal 10 karakter.';
  }

  return errors;
}

export async function loginMuridAction(
  _prevState: MasukMuridState,
  formData: FormData
): Promise<MasukMuridState> {
  const kode = String(formData.get('kode') ?? '').trim().toUpperCase();
  const nis = String(formData.get('nis') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const identifier = String(formData.get('identifier') ?? kode ?? nis ?? email).trim();
  const password = String(formData.get('password') ?? '').trim();

  const values = { kode, nis, email, identifier };

  if (kode) {
    if (kode.length < 6 || kode.length > 12) {
      const msg = 'Kode siswa harus terdiri dari 6–12 karakter.';
      return { ok: false, message: msg, error: msg, kode, values };
    }

    const supabase = getSupabaseAdmin();
    const { data: siswa, error } = await supabase
      .from('siswa')
      .select('*')
      .eq('kode', kode)
      .maybeSingle();

    if (error || !siswa) {
      const msg = 'Kode siswa tidak ditemukan. Periksa kembali kode yang diberikan pembimbing.';
      return { ok: false, message: msg, error: msg, kode, values };
    }

    await setSiswaSession(siswa.id);
    revalidatePath('/jurnal');
    redirect('/jurnal');
  }

  if (!identifier) {
    const msg = 'Kode siswa wajib diisi.';
    return { ok: false, message: msg, error: msg, kode, values };
  }

  const supabase = getSupabaseAdmin();

  let query = supabase.from('siswa').select('*');
  if (nis) {
    query = query.eq('nis', nis);
  } else if (email) {
    query = query.eq('email', email);
  } else {
    query = query.or(`kode.eq.${identifier.toUpperCase()},nis.eq.${identifier},email.eq.${identifier}`);
  }

  const { data: siswa, error } = await query.maybeSingle();

  if (error || !siswa) {
    const msg = 'Akun peserta PKL tidak ditemukan. Periksa kembali data masuk Anda.';
    return { ok: false, message: msg, error: msg, kode, values };
  }

  if (password && 'password' in siswa && siswa.password && String(siswa.password) !== password) {
    const msg = 'Kata sandi tidak sesuai.';
    return { ok: false, message: msg, error: msg, kode, values };
  }

  await setSiswaSession(siswa.id);
  revalidatePath('/jurnal');
  redirect('/jurnal');
}

export async function createJurnalAction(
  _prevState: JurnalFormState,
  formData: FormData
): Promise<JurnalFormState> {
  const siswaId = await getSiswaSessionId();
  if (!siswaId) {
    return {
      ok: false,
      message: 'Sesi Anda telah berakhir. Silakan masuk kembali.',
      error: 'Sesi Anda telah berakhir. Silakan masuk kembali.',
    };
  }

  const tanggal = String(formData.get('tanggal') ?? '').trim();
  const kompetensi = String(formData.get('kompetensi') ?? '').trim();
  const durasiJamRaw = String(formData.get('durasi_jam') ?? formData.get('jam') ?? '').trim();
  const kegiatan = String(formData.get('kegiatan') ?? '').trim();

  const values: JurnalFormValues = {
    tanggal,
    kompetensi,
    durasi_jam: durasiJamRaw,
    kegiatan,
  };

  const fieldErrors = validateJurnalFields({ tanggal, kompetensi, durasiJamRaw, kegiatan });
  if (Object.keys(fieldErrors).length > 0) {
    const msg = 'Periksa kembali isian jurnal Anda.';
    return { ok: false, message: msg, error: msg, values, errors: fieldErrors };
  }

  const durasiJam = Number(durasiJamRaw);
  const supabase = getSupabaseAdmin();

  const { data: existing, error: cekError } = await supabase
    .from('jurnal')
    .select('id')
    .eq('siswa_id', siswaId)
    .eq('tanggal', tanggal)
    .maybeSingle();

  if (cekError) {
    const msg = 'Gagal memeriksa riwayat jurnal harian. Coba lagi beberapa saat.';
    return { ok: false, message: msg, error: msg, values };
  }

  if (existing) {
    const msg = `Jurnal untuk tanggal ${tanggal} sudah ada. Maksimal 1 jurnal per hari.`;
    return {
      ok: false,
      message: msg,
      error: msg,
      values,
      errors: { tanggal: msg },
    };
  }

  const { error: insertError } = await supabase.from('jurnal').insert({
    siswa_id: siswaId,
    tanggal,
    kompetensi,
    durasi_jam: durasiJam,
    kegiatan,
    status: 'diajukan',
  });

  if (insertError) {
    if (insertError.code === '23505') {
      const msg = `Jurnal untuk tanggal ${tanggal} sudah tercatat. Maksimal 1 jurnal per hari.`;
      return { ok: false, message: msg, error: msg, values, errors: { tanggal: msg } };
    }
    const msg = 'Jurnal gagal disimpan. Periksa kembali isian Anda.';
    return { ok: false, message: msg, error: msg, values };
  }

  revalidatePath('/jurnal');
  redirect('/jurnal');
}

export async function ubahJurnalAction(
  jurnalId: number,
  _prevState: JurnalFormState,
  formData: FormData
): Promise<JurnalFormState> {
  const siswaId = await getSiswaSessionId();
  if (!siswaId) {
    const msg = 'Sesi Anda telah berakhir. Silakan masuk kembali.';
    return { ok: false, message: msg, error: msg };
  }

  const tanggal = String(formData.get('tanggal') ?? '').trim();
  const kompetensi = String(formData.get('kompetensi') ?? '').trim();
  const durasiJamRaw = String(formData.get('durasi_jam') ?? formData.get('jam') ?? '').trim();
  const kegiatan = String(formData.get('kegiatan') ?? '').trim();

  const values: JurnalFormValues = {
    tanggal,
    kompetensi,
    durasi_jam: durasiJamRaw,
    kegiatan,
  };

  const fieldErrors = validateJurnalFields({ tanggal, kompetensi, durasiJamRaw, kegiatan });
  if (Object.keys(fieldErrors).length > 0) {
    const msg = 'Periksa kembali isian perubahan jurnal Anda.';
    return { ok: false, message: msg, error: msg, values, errors: fieldErrors };
  }

  const durasiJam = Number(durasiJamRaw);
  const supabase = getSupabaseAdmin();

  const { data: current, error: fetchError } = await supabase
    .from('jurnal')
    .select('id, siswa_id, status')
    .eq('id', jurnalId)
    .single();

  if (fetchError || !current) {
    const msg = 'Data jurnal tidak ditemukan.';
    return { ok: false, message: msg, error: msg, values };
  }

  if (String(current.siswa_id) !== String(siswaId)) {
    const msg = 'Anda tidak memiliki izin untuk mengubah jurnal ini.';
    return { ok: false, message: msg, error: msg, values };
  }

  if (String(current.status).toLowerCase() === 'disetujui') {
    const msg = 'Jurnal yang sudah disetujui tidak dapat diubah.';
    return { ok: false, message: msg, error: msg, values };
  }

  const { data: duplicateDate } = await supabase
    .from('jurnal')
    .select('id')
    .eq('siswa_id', siswaId)
    .eq('tanggal', tanggal)
    .neq('id', jurnalId)
    .maybeSingle();

  if (duplicateDate) {
    const msg = `Tanggal ${tanggal} sudah dipakai jurnal lain. Maksimal 1 jurnal per hari.`;
    return { ok: false, message: msg, error: msg, values, errors: { tanggal: msg } };
  }

  const { error: updateError } = await supabase
    .from('jurnal')
    .update({
      tanggal,
      kompetensi,
      durasi_jam: durasiJam,
      kegiatan,
      status: 'diajukan',
    })
    .eq('id', jurnalId)
    .eq('siswa_id', siswaId);

  if (updateError) {
    if (updateError.code === '23505') {
      const msg = `Tanggal ${tanggal} sudah dipakai jurnal lain. Maksimal 1 jurnal per hari.`;
      return { ok: false, message: msg, error: msg, values, errors: { tanggal: msg } };
    }
    const msg = 'Perubahan jurnal gagal disimpan.';
    return { ok: false, message: msg, error: msg, values };
  }

  revalidatePath('/jurnal');
  revalidatePath(`/jurnal/${jurnalId}/ubah`);
  redirect('/jurnal');
}

export async function logoutMuridAction(): Promise<void> {
  await clearSiswaSession();
  redirect('/masuk');
}