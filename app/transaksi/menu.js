'use client'

import { useState } from 'react'
import { EllipsisVertical, Pencil, Trash2 } from 'lucide-react'

export default function Menu({ onEdit, onHapus }) {
  const [buka, setBuka] = useState(false)

  function pilih(aksi) {
    setBuka(false)
    aksi()
  }

  return (
    <div className="relative">
      <button type="button" aria-label="Opsi transaksi" onClick={() => setBuka(!buka)} className="rounded-full p-1.5 text-[#5d6b85] hover:bg-gray-100">
        <EllipsisVertical className="h-5 w-5" />
      </button>

      {buka && (
        <>
          {/* lapisan transparan: klik di luar buat nutup menu */}
          <div className="fixed inset-0 z-10" onClick={() => setBuka(false)} />
          <div className="absolute right-0 top-9 z-20 w-32 overflow-hidden rounded-xl border border-[#e5eaf3] bg-white text-sm shadow-lg">
            <button type="button" onClick={() => pilih(onEdit)} className="flex w-full items-center gap-2 px-3 py-2.5 hover:bg-gray-50">
              <Pencil className="h-4 w-4" /> Edit
            </button>
            <button type="button" onClick={() => pilih(onHapus)} className="flex w-full items-center gap-2 px-3 py-2.5 text-[#b3261e] hover:bg-gray-50">
              <Trash2 className="h-4 w-4" /> Hapus
            </button>
          </div>
        </>
      )}
    </div>
  )
}