Di ekosistem React, tidak ada aturan tunggal mutlak dari React-nya sendiri, melainkan konvensi komunitas yang paling sering dipakai:

Komponen & Halaman (PascalCase): UserProfile.tsx, DashboardPage.tsx, AuthDialog.tsx — mencerminkan nama komponen React yang di-export.

Hook (camelCase diawali use): useSessionGuard.ts, useLoginThrottle.ts.

Utilitas, helper, layanan API, & konstanta (camelCase atau kebab-case): formatDate.ts / format-date.ts, authApi.ts, auth.constants.ts.

File tipe / deklarasi (kebab-case atau camelCase dengan .types.ts / .d.ts): authForm.types.ts atau auth-form.types.ts.
