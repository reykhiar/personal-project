'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import InfoAkun from './info'
import Nav from '../nav'

export default function Profil() {
  const router = useRouter()
  const [userId, setUserId] = useState('')
  const [panggilan, setPanggilan] = useState('')
  const [avatar, setAvatar] = useState('')
  const [foto, setFoto] = useState(null)
  const [pratinjau, setPratinjau] = useState('')
  const [pesan, setPesan] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function muat() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return router.replace('/login')
      const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (error) return setPesan(error.message)
      setUserId(user.id)
      setPanggilan(data.panggilan || data.nama || '')
      setAvatar(data.avatar_url || '')
    }
    muat()
  }, [router])

  function pilihFoto(e) {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) return setPesan('Fotonya kegedean, maksimal 2 MB.')
    setPesan('')
    setFoto(file)
    setPratinjau(URL.createObjectURL(file))
  }

  async function simpan(e) {
    e.preventDefault()
    setPesan('')
    setLoading(true)
    const supabase = createClient()
    const isi = { panggilan: panggilan.trim() }

    if (foto) {
      const path = `${userId}/${Date.now()}`
      const { error } = await supabase.storage.from('avatars').upload(path, foto)
      if (error) {
        setLoading(false)
        return setPesan(error.message)
      }
      isi.avatar_url = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl
    }

    const { error } = await supabase.from('profiles').update(isi).eq('id', userId)
    setLoading(false)
    if (error) return setPesan(error.message)
    router.push('/')
  }

  const gambar = pratinjau || avatar

  return (
    <main className="min-h-screen bg-[#f2f5fa] text-[#152238]">
      <div className="mx-auto max-w-md">
        <header className="bg-[#1b3f8f] px-5 pb-16 pt-6 text-white">
          <Link href="/" className="text-sm">‹ Kembali</Link>
          <h1 className="mt-2 text-xl font-medium">Profil</h1>
        </header>

        <div className="space-y-4 px-4">
          <form onSubmit={simpan} className="-mt-12 space-y-4 rounded-2xl bg-white p-4 text-center shadow-sm">
            <label className="mx-auto block w-fit cursor-pointer">
              {gambar ? (
                <img src={gambar} alt="Foto profil" className="mx-auto h-28 w-28 rounded-full object-cover" />
              ) : (
                <span className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[#ffd1dc] text-4xl font-medium text-[#7a1f3d]">
                  {(panggilan[0] || '?').toUpperCase()}
                </span>
              )}
              <span className="mt-2 block text-sm font-medium text-[#1b3f8f]">Ganti foto</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pilihFoto} className="sr-only" />
            </label>

            <input className="w-full rounded-xl border border-[#c9d3e3] p-3" placeholder="Nama panggilan" maxLength={20} value={panggilan} onChange={(e) => setPanggilan(e.target.value)} required />
            <button disabled={loading || !userId} className="w-full rounded-full bg-[#1b3f8f] p-3 text-sm font-medium text-white disabled:opacity-50">
              {loading ? 'Nyimpen...' : 'Simpan'}
            </button>
            {pesan && <p className="text-sm text-red-600">{pesan}</p>}
          </form>

          <InfoAkun />

          
        </div>
      </div>
      <Nav />
    </main>
  )
}