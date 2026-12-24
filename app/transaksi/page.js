'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Shell from '../shell'
import Menu from './menu'

const input = 'w-full rounded-xl border border-gray-300 bg-white p-3 outline-none focus:border-[#1b3f8f]'
const kartu = 'rounded-3xl bg-white p-6 shadow-sm'
const hariIni = () => new Date().toLocaleDateString('en-CA')
const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID')

export default function Transaksi() {
  const router = useRouter()
  const [userId, setUserId] = useState('')
  const [editId, setEditId] = useState(null)
  const [kategori, setKategori] = useState([])
  const [orang, setOrang] = useState([])
  const [daftar, setDaftar] = useState([])
  const [jenis, setJenis] = useState('keluar')
  const [nominal, setNominal] = useState('')
  const [kategoriId, setKategoriId] = useState('')
  const [tanggal, setTanggal] = useState('')
  const [catatan, setCatatan] = useState('')
  const [pesan, setPesan] = useState('')
  const [loading, setLoading] = useState(false)

  const muat = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return router.replace('/login')
    setUserId(user.id)
    setTanggal((lama) => lama || hariIni())

    const [k, p, t] = await Promise.all([
      supabase.from('categories').select('*'),
      supabase.from('profiles').select('*'),
      supabase.from('transactions').select('*').order('tanggal', { ascending: false }).limit(50),
    ])
    const error = k.error || p.error || t.error
    if (error) return setPesan(error.message)

    setKategori(k.data)
    setOrang(p.data)
    setDaftar(t.data)
  }, [router])

  useEffect(() => {
    muat()
  }, [muat])

  function kosongkan() {
    setEditId(null)
    setNominal('')
    setCatatan('')
    setTanggal(hariIni())
  }

  function mulaiEdit(t) {
    setEditId(t.id)
    setJenis(t.jenis)
    setNominal(String(t.nominal))
    setKategoriId(t.category_id)
    setTanggal(t.tanggal)
    setCatatan(t.catatan || '')
    setPesan('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function simpan(e) {
    e.preventDefault()
    if (loading) return
    setPesan('')
    setLoading(true)

    const supabase = createClient()
    const isi = { category_id: kategoriId, jenis, nominal: Number(nominal), tanggal, catatan: catatan.trim() }

    const { data, error } = editId
      ? await supabase.from('transactions').update(isi).eq('id', editId).select()
      : await supabase.from('transactions').insert({ ...isi, user_id: userId }).select()

    if (error) setPesan(error.message)
    else if (data.length === 0) setPesan('Ga ada yang berubah. Mungkin bukan punya lo.')
    else {
      kosongkan()
      await muat()
    }
    setLoading(false)
  }

  async function hapus(t) {
    if (!window.confirm(`Hapus ${rupiah(t.nominal)}?`)) return
    setPesan('')
    const { data, error } = await createClient().from('transactions').delete().eq('id', t.id).select()
    if (error) return setPesan(error.message)
    if (data.length === 0) return setPesan('Gagal hapus. Mungkin bukan punya lo.')
    if (editId === t.id) kosongkan()
    await muat()
  }

  return (
    <Shell judul="Transaksi">

        <form onSubmit={simpan} className={`${kartu} space-y-3`}>
          <select className={input} value={jenis} onChange={(e) => { setJenis(e.target.value); setKategoriId('') }}>
            <option value="keluar">Pengeluaran</option>
            <option value="masuk">Pemasukan</option>
          </select>
          <input className={input} inputMode="numeric" placeholder="Nominal (Rp)" value={nominal ? Number(nominal).toLocaleString('id-ID') : ''} onChange={(e) => setNominal(e.target.value.replace(/\D/g, '').slice(0, 12))} required />
          <select className={input} value={kategoriId} onChange={(e) => setKategoriId(e.target.value)} required>
            <option value="">Pilih kategori</option>
            {kategori.filter((k) => k.jenis === jenis).map((k) => (
              <option key={k.id} value={k.id}>{k.emoji} {k.nama}</option>
            ))}
          </select>
          <input className={input} type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} required />
          <input className={input} placeholder="Catatan (opsional)" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
          <button disabled={loading} className="w-full rounded-full bg-[#1b3f8f] p-3 font-medium text-white disabled:opacity-50">
            {loading ? 'Nyimpen...' : editId ? 'Simpan perubahan' : 'Simpan'}
          </button>
          {editId && (
            <button type="button" onClick={kosongkan} className="w-full text-sm text-[#1b3f8f]">Batal edit</button>
          )}
          {pesan && <p className="text-sm text-red-600">{pesan}</p>}
        </form>

        <ul className={`${kartu} divide-y divide-gray-200`}>
          {daftar.length === 0 && <li className="text-gray-500">Belum ada transaksi.</li>}
          {daftar.map((t) => {
            const k = kategori.find((x) => x.id === t.category_id)
            const pemilik = orang.find((x) => x.id === t.user_id)
            return (
              <li key={t.id} className="flex items-center gap-2 py-3">
                <div className="flex-1">
                  <p className="font-medium">{k?.emoji} {k?.nama}</p>
                  <p className="text-sm text-gray-500">{pemilik?.nama} · {t.tanggal} {t.catatan}</p>
                </div>
                <p className={t.jenis === 'masuk' ? 'text-green-600' : 'text-red-600'}>
                  {t.jenis === 'masuk' ? '+' : '-'}{rupiah(t.nominal)}
                </p>
                <div className="w-8">
                  {t.user_id === userId && <Menu onEdit={() => mulaiEdit(t)} onHapus={() => hapus(t)} />}
                </div>
              </li>
            )
          })}
        </ul>
      </Shell>
  )
}