!include "nsDialogs.nsh"

Var CleanInstallDialog
Var CleanInstallCheckbox
Var DoCleanInstall

; Tampilkan halaman opsi sebelum proses instalasi dimulai
Page custom CleanInstallPageCreate CleanInstallPageLeave

Function CleanInstallPageCreate
  nsDialogs::Create 1018
  Pop $CleanInstallDialog
  ${If} $CleanInstallDialog == error
    Abort
  ${EndIf}

  ${NSD_CreateLabel} 0 0 100% 24u "Pilih mode instalasi untuk Aumo Finance:"
  Pop $0

  ${NSD_CreateCheckbox} 0 32u 100% 16u "Clean install (hapus instalasi lama di folder tujuan sebelum pasang versi baru)"
  Pop $CleanInstallCheckbox

  ; Default: tidak dicentang (mode update / timpa seperti biasa)
  ${NSD_Check} $CleanInstallCheckbox
  ${NSD_Uncheck} $CleanInstallCheckbox
  StrCpy $DoCleanInstall 0

  nsDialogs::Show
FunctionEnd

Function CleanInstallPageLeave
  ${NSD_GetState} $CleanInstallCheckbox $DoCleanInstall
FunctionEnd

!macro customInstall
  ${If} $DoCleanInstall == ${BST_CHECKED}
    ; Hapus isi folder instalasi lama sebelum menyalin/memastikan hasil bersih
    RMDir /r "$INSTDIR\resources"
    RMDir /r "$INSTDIR\locales"
  ${EndIf}
!macroend
