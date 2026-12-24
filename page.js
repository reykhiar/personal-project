'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Ringkasan from './ringkasan'

const input = 'w-full rounded-xl border border-[#c9d3e3] bg-white p-3'
const tombol = 'w-full rounded-full bg-[#1b3f8f] p-3 text-sm font-medium text-white disabled:opacity-50'

export default function Home() {
  const [data, setData] = useState(null)
  const [namaRuang, setNamaRuang] = useState('')
  const [kode, setKode] = useState('')
  const [pesan, setPesan] = useState('')
  const [loading, setLoading] = useState(false)

  const muat = useCallback(async () => {
    try {
      const supabase = createClient()
      const { data: authData, error: authError } = await supabase.auth.getUser()
      const user = authData?.user

      if (authError || !user) {
        window.location.replace('/login')
        return
      }

      const { data: anggota, error } = await supabase.from('profiles').select('*')
      if (error) {
        setPesan(error.message)
        return
      }

      const { data: rumah, error: rumahError } = await supabase
        .from('households')
        .select('*')
        .maybeSingle()

      if (rumahError) {
        setPesan(rumahError.message)
        return
      }

      const listAnggota = anggota ?? []
      setData({
        saya: listAnggota.find((p) => p.id === user.id) ?? null,
        anggota: listAnggota,
        rumah: rumah ?? null,
      })
    } catch (err) {
      setPesan(err?.message || 'Gagal memuat data.')
    }
  }, [])

  useEffect(() => {
    muat()
  }, [muat])

  async function jalankan(e, fungsi, isi) {
    e.preventDefault()
    if (loading) return
    setPesan('')
    setLoading(true)
    try {
      const { error } = await createClient().rpc(fungsi, isi)
      if (error) setPesan(error.message)
      else await muat()
    } finally {
      setLoading(false)
    }
  }

  async function keluar() {
    await createClient().auth.signOut()
    window.location.replace('/login')
  }

  if (!data) return <p className="p-6 text-gray-500">{pesan || 'Memuat...'}</p>

  const { saya, anggota, rumah } = data

  return (
    <main className="min-h-screen bg-[#f2f5fa] pb-28 text-[#152238]">
      <div className="mx-auto max-w-md">
        {rumah ? (
          <>
            <Ringkasan saya={saya} anggota={anggota} />
            {anggota.length < 2 && rumah.kode_undangan && (
              <p className="text-center text-sm">
                Kode undangan: <b className="select-all">{rumah.kode_undangan}</b>
              </p>
            )}
          </>
        ) : (
          <div className="space-y-4 p-4">
            <form onSubmit={(e) => jalankan(e, 'buat_rumah', { p_nama: namaRuang })} className="space-y-2">
              <input
                className={input}
                placeholder="Nama ruang kalian"
                value={namaRuang}
                onChange={(e) => setNamaRuang(e.target.value)}
                required
              />
              <button disabled={loading} className={tombol}>Buat ruang berdua</button>
            </form>
            <form onSubmit={(e) => jalankan(e, 'gabung_rumah', { p_kode: kode.trim() })} className="space-y-2">
              <input
                className={input}
                placeholder="Kode undangan"
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                required
              />
              <button disabled={loading} className={tombol}>Gabung</button>
            </form>
          </div>
        )}
        <p className="text-center text-sm text-red-600">{pesan}</p>
        {!rumah && (
          <button onClick={keluar} className="mx-auto mt-3 block text-xs text-[#5d6b85]">
            Keluar
          </button>
        )}
      </div>
    </main>
  )
}