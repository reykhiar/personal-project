import Link from 'next/link'
import Nav from './nav'

export default function Shell({ judul, children }) {
  return (
    <main className="min-h-screen bg-[#f2f5fa] pb-28 text-[#152238]">
      <div className="mx-auto max-w-md">
        <header className="bg-[#1b3f8f] px-5 pb-16 pt-6 text-white">
          <Link href="/" className="text-sm">‹ Kembali</Link>
          <h1 className="mt-2 text-xl font-medium">{judul}</h1>
        </header>
        <div className="-mt-12 space-y-4 px-4">{children}</div>
      </div>
      <Nav />
    </main>
  )
}