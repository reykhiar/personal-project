'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Shell from '../shell'

const input = 'w-full rounded-xl border border-gray-300 bg-white p-3 outline-none focus:border-[#1b3f8f]'
const kartu = 'rounded-3xl bg-white p-6 shadow-sm'
const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID')

export default function Laporan() {
  const router = useRouter()
  const [bulan, setBulan] = useState('')
  const [siapa, setSiapa] = useState('semua')
  const [orang, setOrang] = useState([])
  const [kategori, setKategori] = useState([])
  const [transaksi, setTransaksi] = useState([])
  const [pesan, setPesan] = useState('')

  useEffect(() => {
    setBulan(new Date().toLocaleDateString('en-CA').slice(0, 7))
  }, [])

  useEffect(() => {
    if (!bulan) return

    async function muat() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.replace('/login')

      const [tahun, nomor] = bulan.split('-').map(Number)
      const bulanDepan = nomor === 12 ? `${tahun + 1}-01` : `${tahun}-${String(nomor + 1).padStart(2, '0')}`

      const [p, k, t] = await Promise.all([
        supabase.from('profiles').select('*'),
        supabase.from('categories').select('*'),
        supabase.from('transactions').select('*')
          .eq('jenis', 'keluar')
          .gte('tanggal', `${bulan}-01`)
          .lt('tanggal', `${bulanDepan}-01`),
      ])
      const error = p.error || k.error || t.error
      if (error) return setPesan(error.message)

      setPesan('')
      setOrang(p.data)
      setKategori(k.data)
      setTransaksi(t.data)
    }

    muat()
  }, [bulan, router])

  const dipilih = transaksi.filter((t) => siapa === 'semua' || t.user_id === siapa)
  const totalSemua = dipilih.reduce((jumlah, t) => jumlah + Number(t.nominal), 0)

  const baris = kategori
    .map((k) => ({
      ...k,
      total: dipilih
        .filter((t) => t.category_id === k.id)
        .reduce((jumlah, t) => jumlah + Number(t.nominal), 0),
    }))
    .filter((k) => k.total > 0)
    .sort((a, b) => b.total - a.total)

  return (
    <Shell judul="Laporan">

        <div className="flex gap-2">
          <input className={input} type="month" aria-label="Bulan" value={bulan} onChange={(e) => e.target.value && setBulan(e.target.value)} />
          <select className={input} aria-label="Siapa" value={siapa} onChange={(e) => setSiapa(e.target.value)}>
            <option value="semua">Berdua</option>
            {orang.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
          </select>
        </div>

        <section className={kartu}>
          <p className="text-sm text-gray-500">Total pengeluaran</p>
          <p className="text-3xl font-semibold tracking-tight">{rupiah(totalSemua)}</p>
        </section>

        <section className={`${kartu} space-y-4`}>
          {baris.length === 0 && <p className="text-gray-500">Belum ada pengeluaran.</p>}
          {baris.map((k) => {
            const persen = Math.round((k.total / totalSemua) * 100)
            return (
              <div key={k.id} className="space-y-1">
                <div className="flex justify-between">
                  <p>{k.emoji} {k.nama}</p>
                  <p>{rupiah(k.total)} <span className="text-sm text-gray-500">{persen}%</span></p>
                </div>
                <div className="h-2 rounded-full bg-gray-200">
                  <div className="h-2 rounded-full bg-[#1b3f8f]" style={{ width: `${persen}%` }} />
                </div>
              </div>
            )
          })}
        </section>

        {pesan && <p className="text-sm text-red-600">{pesan}</p>}
      </Shell>
  )
}