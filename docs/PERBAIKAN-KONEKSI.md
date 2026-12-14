Saya akan mencoba membaca kedua repositori melalui git.

Saya sedang memeriksa kode backend (pembuatan token dan konfigurasi CORS), lalu menyusun fase-fasenya.

Saya sudah membaca kedua repositori. Kesimpulannya: **kerangka JWT sudah ada di kedua sisi, tetapi tidak tersambung.** Jadi pekerjaannya perbaikan sambungan, bukan membangun dari awal.

## Temuan

| No | Lokasi | Masalah |
|---|---|---|
| 1 | Backend `AuthViewModel.cs` | `RequiresJwtToken` adalah properti hitung (`IsMobileClient \|\| IsDesktopClient`), tanpa setter. Nilai `requiresJwtToken: true` dari frontend diabaikan. |
| 2 | Frontend `authApi.ts` / `use-auth-submit.ts` | Frontend mengirim `isMobileClient: false` dan tidak mengirim `isDesktopClient`. Server memilih jalur cookie dan tidak mengembalikan token. |
| 3 | Frontend `use-auth-submit.ts` | `setAccessToken()` tidak pernah dipanggil, sehingga token tidak tersimpan walaupun server mengirimnya. |
| 4 | Frontend `use-session-guard.ts` | Guard sudah memeriksa token di `localStorage`, jadi akan gagal selama poin 3 belum beres. |
| 5 | Frontend `logout` | `clearAccessToken()` belum dipanggil saat logout. |
| 6 | Backend CORS | `AllowedOrigins` dibaca dari konfigurasi. Origin `app://aumo-finance` harus ada di sana. |

Yang sudah benar dan tidak perlu diubah: validasi JWT di `IdentityServiceExtensions.cs`, pembuatan token di `AuthService.ProfileAndToken.cs`, `[Authorize(... "Identity.Application,Bearer")]` pada semua controller, dan `Authorization: Bearer` di `apiClient.ts`.

## Fase

**Fase 1 – Backend (kontrak login)**
1. Tambahkan `IsDesktopClient` ke kontrak yang dipakai, atau ubah `RequiresJwtToken` menjadi properti yang bisa diisi.
2. Tambahkan `app://aumo-finance` ke `AllowedOrigins__0` di environment Render.
3. Putuskan masa berlaku token. Saat ini 30 hari (`AddDays(30)`).

**Fase 2 – Frontend (simpan token)**
1. Kirim `isDesktopClient: true` pada `login` dan `googleLogin`.
2. Di `use-auth-submit.ts`, setelah `result.data.success`, panggil `setAccessToken(result.data.token)`. Lakukan hal yang sama pada `submitGoogleToken`.
3. Jika `token` kosong, anggap login gagal dan tampilkan pesan.

**Fase 3 – Logout dan 401**
1. Pada logout, panggil endpoint `/auth/logout`, lalu `clearAccessToken()`.
2. Interceptor 401 di `apiClient.ts` sudah menghapus token dan mengarahkan ke login. Pastikan alurnya diuji di mode `file://` / `app://`.

**Fase 4 – Penyimpanan token yang aman (Electron)**
1. `localStorage` dapat dibaca oleh kode renderer. Untuk desktop, simpan token di proses utama memakai `safeStorage` Electron (terenkripsi oleh OS).
2. Tambahkan IPC di `preload.cjs`: `auth:getToken`, `auth:setToken`, `auth:clearToken`.
3. Ubah `getAccessToken`, `setAccessToken`, dan `clearAccessToken` agar memakai IPC. Fungsi ini menjadi asinkron, sehingga `prepareHeaders` dan `use-session-guard.ts` perlu disesuaikan.

**Fase 5 – Konfigurasi build**
1. Set `VITE_BACKEND_URL=https://aumo.onrender.com` saat `pnpm build`. Pada protokol `app://`, `getBackendTarget()` memakai nilai ini.
2. Setelah JWT berjalan, `forceSameSiteNone` di `session.cjs` tidak lagi diperlukan.

**Fase 6 – Pengujian**
1. Login benar: token tersimpan, `/auth/me` berhasil, halaman `/home` terbuka.
2. Password salah: pesan error dan hitungan percobaan muncul.
3. Tutup lalu buka ulang aplikasi: sesi tetap ada.
4. Token kedaluwarsa atau dihapus: aplikasi diarahkan ke login.
5. Logout: token terhapus dan `/home` tidak bisa dibuka.

## Urutan pengerjaan

Fase 1 dan 2 menyelesaikan login JWT secara fungsional. Fase 4 meningkatkan keamanan dan dapat dikerjakan setelahnya.

Apakah fase 1 sampai 3 perlu saya kerjakan sekarang? Jika ya, saya sebutkan satu hal: perubahan backend berada di repo `aumo-finance`, sedangkan perubahan frontend berada di repo `electronjs`.
