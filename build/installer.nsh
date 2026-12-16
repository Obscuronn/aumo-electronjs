!include "nsDialogs.nsh"
!include "LogicLib.nsh"

Var CleanInstallDialog
Var CleanInstallCheckbox
Var CleanInstallHintLabel
Var DoCleanInstall

; --- Teks Wizard Utama (MUI2) ---
!define MUI_WELCOMEPAGE_TITLE "Selamat Datang di Installer Aumo Finance"
!define MUI_WELCOMEPAGE_TEXT "Siap menyiapkan Aumo Finance di komputer Anda.$\r$\n$\r$\nKlik Lanjut untuk memilih folder tujuan dan mode instalasi."

!define MUI_FINISHPAGE_TITLE "Aumo Finance Sudah Siap Dipakai!"
!define MUI_FINISHPAGE_TEXT "Proses pemasangan Aumo Finance selesai dengan lancar.$\r$\n$\r$\nKlik Selesai untuk menutup wizard."
!define MUI_FINISHPAGE_RUN_TEXT "Buka Aumo Finance sekarang"

; --- Halaman Kustom: Mode Update vs Clean Install ---
Page custom CleanInstallPageCreate CleanInstallPageLeave

Function CleanInstallToggleHandler
  Pop $0 ; handle kontrol yang diklik
  ${NSD_GetState} $CleanInstallCheckbox $0
  ${If} $0 == ${BST_CHECKED}
    ${NSD_SetText} $CleanInstallHintLabel "Mode Bersih Aktif: Folder inti aplikasi di lokasi tujuan akan dibersihkan dulu sebelum file versi baru dipasang. Data profil user di AppData tetap aman."
  ${Else}
    ${NSD_SetText} $CleanInstallHintLabel "Mode Update Aktif: File aplikasi yang ada akan langsung diperbarui/ditimpa dengan versi terbaru tanpa menghapus folder instalasi lama lebih dulu."
  ${EndIf}
FunctionEnd

Function CleanInstallPageCreate
  nsDialogs::Create 1018
  Pop $CleanInstallDialog
  ${If} $CleanInstallDialog == error
    Abort
  ${EndIf}

  ${NSD_CreateLabel} 0 0 100% 20u "Mau update mulus atau sapu bersih dulu sebelum pasang?"
  Pop $0

  ${NSD_CreateCheckbox} 0 26u 100% 16u "Bersihkan folder instalasi lama sebelum pasang versi baru (Clean Install)"
  Pop $CleanInstallCheckbox

  ${NSD_CreateLabel} 0 50u 100% 42u "Mode Update Aktif: File aplikasi yang ada akan langsung diperbarui/ditimpa dengan versi terbaru tanpa menghapus folder instalasi lama lebih dulu."
  Pop $CleanInstallHintLabel

  ${NSD_Uncheck} $CleanInstallCheckbox
  StrCpy $DoCleanInstall 0

  ${NSD_OnClick} $CleanInstallCheckbox CleanInstallToggleHandler

  nsDialogs::Show
FunctionEnd

Function CleanInstallPageLeave
  ${NSD_GetState} $CleanInstallCheckbox $DoCleanInstall
FunctionEnd

!macro customInstall
  ${If} $DoCleanInstall == ${BST_CHECKED}
    DetailPrint "Membersihkan direktori instalasi lama Aumo Finance..."
    RMDir /r "$INSTDIR\resources"
    RMDir /r "$INSTDIR\locales"
  ${Else}
    DetailPrint "Menjalankan pembaruan file Aumo Finance..."
  ${EndIf}
!macroend
