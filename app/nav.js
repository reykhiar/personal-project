'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { House, Plus, User } from 'lucide-react'

export default function Nav() {
  const path = usePathname()
  const warna = (href) => (path === href ? 'text-[#1b3f8f]' : 'text-[#5d6b85]')

  return (
    <nav className="fixed inset-x-0 bottom-0 border-t border-[#e5eaf3] bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-md items-center justify-around py-2 text-xs">
        <Link href="/" className={`flex flex-col items-center ${warna('/')}`}><House className="h-6 w-6" />Beranda</Link>
        <Link href="/transaksi" aria-label="Catat transaksi" className="-mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-[#1b3f8f] text-white shadow-lg"><Plus /></Link>
        <Link href="/profil" className={`flex flex-col items-center ${warna('/profil')}`}><User className="h-6 w-6" />Profil</Link>
      </div>
    </nav>
  )
}