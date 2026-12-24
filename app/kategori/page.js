'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Shell from '../shell'

const input = 'w-full rounded-xl border border-gray-300 bg-white p-3 outline-none focus:border-[#1b3f8f]'
const kartu = 'rounded-3xl bg-white p-6 shadow-sm'

export default function Kategori() {
  const router = useRouter()
  const [rumahId, setRumahId] = useState('')
  const [daftar, setDaftar] = useState([])
  const [editId, setEditId] = useState(null)
  const [nama, setNama] = useState('')
  const [emoji, setEmoji] = useState('')
  const [jenis, setJenis] = useState('keluar')
  const [pesan, setPesan] = useState('')

  const muat = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return router.replace('/login')

    const [r, k] = await Promise.all([
      supabase.from('households').select('id').maybeSingle(),
      supabase.from('categories').select('*').order('nama'),
    ])
    const error = r.error || k.error
    if (error) return setPesan(error.message)
    setRumahId(r.data?.id || '')
    setDaftar(k.data)
  }, [router])

  useEffect(() => {
    muat()
  }, [muat])

  function kosongkan() {
    setEditId(null)
    setNama('')
    setEmoji('')
  }

  async function simpan(e) {
    e.preventDefault()
    setPesan('')
    const supabase = createClient()
    const isi = { nama: nama.trim(), emoji: emoji.trim() }

    const { data, error } = editId
      ? await supabase.from('categories').update(isi).eq('id', editId).select()
      : await supabase.from('categories').insert({ ...isi, jenis, household_id: rumahId }).select()

    if (error) return setPesan(error.message)
    if (data.length === 0) return setPesan('Ga ada yang berubah. Cek policy categories.')
    kosongkan()
    muat()
  }

  async function hapus(k) {
    setPesan('')
    const supabase = createClient()
    const { count, error: gagalCek } = await supabase
      .from('transactions')
      .select('id', { count: 'exact', head: true })
      .eq('category_id', k.id)

    if (gagalCek) return setPesan(gagalCek.message)
    if (count > 0) return setPesan(`"${k.nama}" masih dipakai ${count} transaksi, jadi ga bisa dihapus.`)
    if (!window.confirm(`Hapus kategori ${k.nama}?`)) return

    const { data, error } = await supabase.from('categories').delete().eq('id', k.id).select()
    if (error) return setPesan(error.message)
    if (data.length === 0) return setPesan('Gagal hapus. Cek policy categories.')
    if (editId === k.id) kosongkan()
    muat()
  }

  return (
    <Shell judul="Kategori">

        <form onSubmit={simpan} className={`${kartu} space-y-3`}>
          <input className={input} placeholder="Emoji (misal: 🎮)" maxLength={8} value={emoji} onChange={(e) => setEmoji(e.target.value)} required />
          <input className={input} placeholder="Nama kategori" maxLength={30} value={nama} onChange={(e) => setNama(e.target.value)} required />
          {!editId && (
            <select className={input} value={jenis} onChange={(e) => setJenis(e.target.value)}>
              <option value="keluar">Pengeluaran</option>
              <option value="masuk">Pemasukan</option>
            </select>
          )}
          <button disabled={!rumahId} className="w-full rounded-full bg-[#1b3f8f] p-3 font-medium text-white disabled:opacity-50">
            {editId ? 'Simpan perubahan' : 'Tambah'}
          </button>
          {editId && <button type="button" onClick={kosongkan} className="w-full text-sm text-[#1b3f8f]">Batal</button>}
          {pesan && <p className="text-sm text-red-600">{pesan}</p>}
        </form>

        <ul className={`${kartu} divide-y divide-gray-200`}>
          {daftar.map((k) => (
            <li key={k.id} className="flex items-center justify-between gap-3 py-3">
              <p>{k.emoji} {k.nama} <span className="text-sm text-gray-500">· {k.jenis}</span></p>
              <div className="flex gap-4 text-sm">
                <button onClick={() => { setEditId(k.id); setNama(k.nama); setEmoji(k.emoji || ''); window.scrollTo(0, 0) }} className="text-[#1b3f8f]">Edit</button>
                <button onClick={() => hapus(k)} className="text-red-600">Hapus</button>
              </div>
            </li>
          ))}
        </ul>
      </Shell>
  )
}