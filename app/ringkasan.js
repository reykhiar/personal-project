'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ChartPie, History, House, PiggyBank, Plus, Shapes, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const rupiah = (n) => (n < 0 ? '-' : '') + 'Rp' + Math.abs(n).toLocaleString('id-ID')
const total = (list) => list.reduce((jumlah, t) => jumlah + Number(t.nominal), 0)
const nama = (p) => p?.panggilan || p?.nama || '?'
const kartu = 'mx-4 rounded-2xl bg-white p-4 shadow-sm'
const menu = [
  ['/tabungan', 'Tabungan', PiggyBank],
  ['/laporan', 'Laporan', ChartPie],
  ['/kategori', 'Kategori', Shapes],
  ['/transaksi', 'Riwayat', History],
]

function Avatar({ orang }) {
  if (orang.avatar_url) {
    return <img src={orang.avatar_url} alt={nama(orang)} className="h-10 w-10 rounded-full border-2 border-[#1b3f8f] object-cover" />
  }
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#1b3f8f] bg-[#ffd1dc] font-medium text-[#7a1f3d]">
      {nama(orang)[0].toUpperCase()}
    </div>
  )
}

export default function Ringkasan({ saya, anggota }) {
  const [data, setData] = useState(null)
  const [pesan, setPesan] = useState('')

  useEffect(() => {
    const supabase = createClient()
    Promise.all([
      supabase.from('transactions').select('id, user_id, category_id, jenis, nominal, tanggal').order('tanggal', { ascending: false }),
      supabase.from('goal_contributions').select('goal_id, user_id, nominal'),
      supabase.from('goals').select('id, nama, target_nominal'),
      supabase.from('categories').select('id, nama, emoji'),
    ]).then(([t, s, g, k]) => {
      const error = t.error || s.error || g.error || k.error
      if (error) setPesan(error.message)
      else setData({ transaksi: t.data, setoran: s.data, goals: g.data, kategori: k.data })
    })
  }, [])

  if (!data) return <p className="p-4 text-[#5d6b85]">{pesan || 'Ngitung...'}</p>

  const orang = anggota.map((p) => {
    const punya = data.transaksi.filter((t) => t.user_id === p.id)
    const saldo =
      total(punya.filter((t) => t.jenis === 'masuk')) -
      total(punya.filter((t) => t.jenis === 'keluar')) -
      total(data.setoran.filter((s) => s.user_id === p.id))
    return { ...p, saldo }
  })
  const jam = new Date().getHours()
  const sapaan = jam < 11 ? 'pagi' : jam < 15 ? 'siang' : jam < 18 ? 'sore' : 'malam'

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between bg-[#1b3f8f] px-5 pb-16 pt-6 text-white">
        <div>
          <p className="text-xs text-[#c5d3f5]">Selamat {sapaan},</p>
          <h1 className="text-xl font-medium">{nama(saya)}</h1>
        </div>
        <Link href="/profil" className="flex -space-x-2">
          {anggota.map((p) => <Avatar key={p.id} orang={p} />)}
        </Link>
      </header>

      <section className={`${kartu} !-mt-12`}>
        <p className="text-xs text-[#5d6b85]">Total saldo berdua</p>
        <p className="text-3xl font-medium">{rupiah(orang.reduce((j, p) => j + p.saldo, 0))}</p>
        <div className="mt-3 flex gap-2 border-t border-[#e5eaf3] pt-3">
          {orang.map((p) => (
            <div key={p.id} className="flex-1">
              <p className="text-xs text-[#5d6b85]">{nama(p)}</p>
              <p className="font-medium">{rupiah(p.saldo)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={`${kartu} grid grid-cols-4 text-center text-xs`}>
        {menu.map(([href, label, Ikon]) => (
          <Link key={href} href={href} className="flex flex-col items-center gap-1">
            <Ikon className="h-6 w-6 text-[#1b3f8f]" />
            {label}
          </Link>
        ))}
      </section>

      <section className={`${kartu} space-y-3`}>
        {data.goals.length === 0 && (
          <Link href="/tabungan" className="block text-sm text-[#5d6b85]">Belum ada target tabungan. Bikin yuk ›</Link>
        )}
        {data.goals.map((g) => {
          const persen = Math.min(100, Math.round((total(data.setoran.filter((s) => s.goal_id === g.id)) / g.target_nominal) * 100))
          return (
            <div key={g.id}>
              <div className="flex justify-between text-sm">
                <p className="font-medium">{g.nama}</p>
                <p className="text-[#b0305c]">{persen}%</p>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#e5eaf3]">
                <div className="h-full bg-[#e0527e]" style={{ width: `${persen}%` }} />
              </div>
            </div>
          )
        })}
      </section>

      <section className={`${kartu} text-sm`}>
        <div className="flex justify-between">
          <p className="font-medium">Transaksi terakhir</p>
          <Link href="/transaksi" className="text-[#1b3f8f]">Lihat semua</Link>
        </div>
        {data.transaksi.length === 0 && <p className="mt-3 text-[#5d6b85]">Belum ada. Pencet tombol + buat mulai.</p>}
        <ul className="mt-1 divide-y divide-[#e5eaf3]">
          {data.transaksi.slice(0, 3).map((t) => {
            const k = data.kategori.find((x) => x.id === t.category_id)
            const tgl = new Date(`${t.tanggal}T00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
            return (
              <li key={t.id} className="flex items-center gap-3 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eef2fb] text-lg">{k?.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{k?.nama}</p>
                  <p className="text-xs text-[#5d6b85]">{nama(anggota.find((p) => p.id === t.user_id))} · {tgl}</p>
                </div>
                <p className={`font-medium tabular-nums ${t.jenis === 'masuk' ? 'text-[#1d7a46]' : 'text-[#b3261e]'}`}>
                  {t.jenis === 'masuk' ? '+' : '-'}{rupiah(Number(t.nominal))}
                </p>
              </li>
            )
          })}
        </ul>
      </section>

      <nav className="fixed inset-x-0 bottom-0 border-t border-[#e5eaf3] bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-md items-center justify-around py-2 text-xs">
          <Link href="/" className="flex flex-col items-center text-[#1b3f8f]"><House className="h-6 w-6" />Beranda</Link>
          <Link href="/transaksi" aria-label="Catat transaksi" className="-mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-[#1b3f8f] text-white shadow-lg"><Plus /></Link>
          <Link href="/profil" className="flex flex-col items-center text-[#5d6b85]"><User className="h-6 w-6" />Profil</Link>
        </div>
      </nav>
    </div>
  )
}