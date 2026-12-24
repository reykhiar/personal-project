'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { batasWaktu } from '@/lib/batas-waktu'

const input = 'w-full bg-transparent px-4 py-4 text-[#1d1d1f] outline-none placeholder:text-gray-400 focus:bg-blue-50'

export default function Login() {
  const [daftar, setDaftar] = useState(false)
  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pesan, setPesan] = useState('')
  const [loading, setLoading] = useState(false)

  async function kirim(e) {
    e.preventDefault()
    if (loading) return
    setPesan('')
    setLoading(true)

    try {
      const supabase = createClient()
      const { data, error } = await batasWaktu(
        daftar
          ? supabase.auth.signUp({ email, password, options: { data: { nama } } })
          : supabase.auth.signInWithPassword({ email, password })
      )

      if (error) return setPesan(error.message)
      if (!data.session) return setPesan('Cek email lo buat konfirmasi, baru masuk.')

      // Pastikan sesi benar-benar tersimpan di browser ini sebelum pindah halaman.
      const { data: cek } = await batasWaktu(supabase.auth.getSession())
      if (!cek.session) {
        return setPesan('Sesi nggak tersimpan. Aktifkan cookie, atau buka di Chrome/Safari (bukan browser dalam aplikasi).')
      }

      // Muat ulang penuh: tidak memakai state halaman lama yang disimpan router.
      window.location.replace('/')
    } catch (err) {
      setPesan(err?.message || 'Gagal masuk.')
    } finally {
      setLoading(false)
    }
  }

  function gantiMode() {
    setDaftar(!daftar)
    setPesan('')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f5f7] px-4 text-[#1d1d1f]">
      <div className="w-full max-w-md rounded-3xl bg-white px-8 py-12 text-center shadow-sm">
        <h1 className="text-3xl font-semibold tracking-tight">
          {daftar ? 'Bikin akun.' : 'Selamat datang.'}
        </h1>
        <p className="mt-2 text-gray-500">Catatan keuangan kalian berdua.</p>

        <form onSubmit={kirim} className="mt-8 space-y-5">
          <div className="divide-y divide-gray-300 overflow-hidden rounded-2xl border border-gray-300 text-left">
            {daftar && (
              <input className={input} placeholder="Nama" aria-label="Nama" value={nama} onChange={(e) => setNama(e.target.value)} required />
            )}
            <input className={input} type="email" placeholder="Email" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input className={input} type="password" placeholder="Password" aria-label="Password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          <button disabled={loading} className="w-full rounded-full bg-[#0071e3] py-3.5 font-medium text-white hover:bg-[#0077ed] disabled:opacity-50">
            {loading ? 'Bentar ya...' : daftar ? 'Daftar' : 'Masuk'}
          </button>
        </form>

        {pesan && <p className="mt-4 text-sm text-red-600">{pesan}</p>}

        <button type="button" onClick={gantiMode} className="mt-6 text-sm text-[#0071e3] hover:underline">
          {daftar ? 'Udah punya akun? Masuk' : 'Belum punya akun? Daftar'}
        </button>
      </div>
    </main>
  )
}