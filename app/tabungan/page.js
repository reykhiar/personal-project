'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import Shell from '../shell'

const input = 'w-full rounded-xl border border-gray-300 bg-white p-3 outline-none focus:border-[#1b3f8f]'
const tombol = 'w-full rounded-full bg-[#1b3f8f] p-3 font-medium text-white disabled:opacity-50'
const kartu = 'rounded-3xl bg-white p-6 shadow-sm'
const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID')
const format = (angka) => (angka ? Number(angka).toLocaleString('id-ID') : '')
const angkaSaja = (teks) => teks.replace(/\D/g, '').slice(0, 12)

export default function Tabungan() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [rumahId, setRumahId] = useState('')
  const [goals, setGoals] = useState([])
  const [setoran, setSetoran] = useState([])
  const [nama, setNama] = useState('')
  const [target, setTarget] = useState('')
  const [tenggat, setTenggat] = useState('')
  const [isian, setIsian] = useState({})
  const [pesan, setPesan] = useState('')
  const [loading, setLoading] = useState(false)

  const muat = useCallback(async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return router.replace('/login')
    setUser(user)

    const [r, g, s] = await Promise.all([
      supabase.from('households').select('id').maybeSingle(),
      supabase.from('goals').select('*'),
      supabase.from('goal_contributions').select('*'),
    ])
    const error = r.error || g.error || s.error
    if (error) return setPesan(error.message)

    setRumahId(r.data?.id || '')
    setGoals(g.data)
    setSetoran(s.data)
  }, [router])

  useEffect(() => {
    muat()
  }, [muat])

  async function simpan(tabel, isi, selesai) {
    if (loading) return
    setPesan('')
    setLoading(true)
    const { error } = await createClient().from(tabel).insert(isi)
    if (error) setPesan(error.message)
    else {
      selesai()
      await muat()
    }
    setLoading(false)
  }

  function buatTarget(e) {
    e.preventDefault()
    simpan(
      'goals',
      { household_id: rumahId, nama: nama.trim(), target_nominal: Number(target), tenggat: tenggat || null },
      () => { setNama(''); setTarget(''); setTenggat('') }
    )
  }

  function catat(goalId, arah, terkumpul) {
    const nominal = Number(isian[goalId])
    if (!nominal) return setPesan('Isi nominalnya dulu.')
    if (arah === -1 && nominal > terkumpul) return setPesan('Tarikan lebih besar dari tabungan.')

    simpan(
      'goal_contributions',
      { goal_id: goalId, user_id: user.id, nominal: nominal * arah, tanggal: new Date().toLocaleDateString('en-CA') },
      () => setIsian((lama) => ({ ...lama, [goalId]: '' }))
    )
  }

  return (
    <Shell judul="Tabungan berdua">
        {pesan && <p className="text-sm text-red-600">{pesan}</p>}

        {goals.map((g) => {
          const terkumpul = setoran
            .filter((s) => s.goal_id === g.id)
            .reduce((jumlah, s) => jumlah + Number(s.nominal), 0)
          const persen = Math.min(100, Math.round((terkumpul / g.target_nominal) * 100))

          return (
            <section key={g.id} className={`${kartu} space-y-3`}>
              <div className="flex justify-between">
                <p className="font-semibold">{g.nama}</p>
                <p className="text-gray-500">{persen}%</p>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                <div className="h-full bg-[#1b3f8f]" style={{ width: `${persen}%` }} />
              </div>
              <p className="text-sm text-gray-500">
                {rupiah(terkumpul)} dari {rupiah(g.target_nominal)}
                {g.tenggat && ` · target ${g.tenggat}`}
              </p>
              <input className={input} inputMode="numeric" placeholder="Nominal (Rp)" value={format(isian[g.id])} onChange={(e) => setIsian({ ...isian, [g.id]: angkaSaja(e.target.value) })} />
              <div className="flex gap-2">
                <button disabled={loading} onClick={() => catat(g.id, 1, terkumpul)} className={tombol}>Setor</button>
                <button disabled={loading} onClick={() => catat(g.id, -1, terkumpul)} className="w-full rounded-full bg-gray-200 p-3 font-medium disabled:opacity-50">Tarik</button>
              </div>
            </section>
          )
        })}

        <form onSubmit={buatTarget} className={`${kartu} space-y-3`}>
          <p className="font-semibold">Target baru</p>
          <input className={input} placeholder="Nama (misal: Liburan)" value={nama} onChange={(e) => setNama(e.target.value)} required />
          <input className={input} inputMode="numeric" placeholder="Target (Rp)" value={format(target)} onChange={(e) => setTarget(angkaSaja(e.target.value))} required />
          <label className="block text-sm text-gray-500">
            Tenggat (opsional)
            <input className={input} type="date" value={tenggat} onChange={(e) => setTenggat(e.target.value)} />
          </label>
          <button disabled={loading || !rumahId} className={tombol}>Buat target</button>
        </form>
      </Shell>
  )
}