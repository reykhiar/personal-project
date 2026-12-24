// Supaya request yang menggantung berakhir jadi error yang kelihatan.
export function batasWaktu(janji, ms = 15000) {
  let timer
  const habis = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Koneksi timeout. Cek internet lalu coba lagi.')), ms)
  })
  return Promise.race([janji, habis]).finally(() => clearTimeout(timer))
}
