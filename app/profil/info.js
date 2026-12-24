'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronRight, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function InfoAkun() {
  const router = useRouter()
  const [baris, setBaris] = useState([])

  useEffect(() => {
    async function muat() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const [p, r] = await Promise.all([
        supabase.from('profiles').select('id, nama, panggilan'),
        supabase.from('households').select('nama').maybeSingle(),
      ])
      const pasangan = p.data?.find((x) => x.id !== user.id)
      setBaris([
        ['Email', user.email],
        ['Ruang', r.data?.nama || '-'],
        ['Pasangan', pasangan?.panggilan || pasangan?.nama || 'Belum gabung'],
      ])
    }
    muat()
  }, [])

  async function keluar() {
    if (!window.confirm('Yakin mau keluar?')) return
    await createClient().auth.signOut()
    router.replace('/login')
  }

  return (
    <section className="divide-y divide-[#e5eaf3] rounded-2xl bg-white px-4 text-sm shadow-sm">
      {baris.map(([label, isi]) => (
        <div key={label} className="flex justify-between gap-4 py-3">
          <p className="text-[#5d6b85]">{label}</p>
          <p className="truncate font-medium">{isi}</p>
        </div>
      ))}
      <button type="button" onClick={keluar} className="flex w-full items-center gap-2 py-3 text-[#b3261e]">
        <LogOut className="h-4 w-4" />
        <span className="flex-1 text-left">Keluar</span>
        <ChevronRight className="h-4 w-4" />
      </button>
    </section>
  )
}