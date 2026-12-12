Unicode true
SetCompressor /SOLID lzma
!include "MUI2.nsh"
!define TEN "Trợ lý Cục 2"
!define PB "1.0.0"
Name "${TEN}"
OutFile "..\dist\Tro_ly_Cuc2_Cai_dat_${PB}.exe"
InstallDir "$LOCALAPPDATA\Programs\TroLyCuc2"
RequestExecutionLevel user
BrandingText "Quách Đình Thắng - P.CNTT"
VIProductVersion "${PB}.0"
VIAddVersionKey "ProductName" "${TEN}"
VIAddVersionKey "CompanyName" "Quách Đình Thắng - P.CNTT"
VIAddVersionKey "FileDescription" "Cài đặt ${TEN}"
VIAddVersionKey "FileVersion" "${PB}"
VIAddVersionKey "LegalCopyright" "Quách Đình Thắng - P.CNTT"
!define MUI_ICON "..\icon.ico"
!define MUI_UNICON "..\icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Tro ly Cuc 2.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Mở ${TEN} ngay"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Vietnamese"
Section "Cai dat"
  nsExec::Exec 'taskkill /F /IM "Tro ly Cuc 2.exe"'
  SetOutPath "$INSTDIR"
  File /r "..\dist\win-unpacked\*.*"
  WriteUninstaller "$INSTDIR\Go_cai_dat.exe"
  CreateShortcut "$DESKTOP\${TEN}.lnk" "$INSTDIR\Tro ly Cuc 2.exe" "" "$INSTDIR\icon.ico"
  CreateDirectory "$SMPROGRAMS\${TEN}"
  CreateShortcut "$SMPROGRAMS\${TEN}\${TEN}.lnk" "$INSTDIR\Tro ly Cuc 2.exe" "" "$INSTDIR\icon.ico"
  CreateShortcut "$SMPROGRAMS\${TEN}\Gỡ cài đặt.lnk" "$INSTDIR\Go_cai_dat.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TroLyCuc2" "DisplayName" "${TEN}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TroLyCuc2" "DisplayVersion" "${PB}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TroLyCuc2" "Publisher" "Quách Đình Thắng - P.CNTT"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TroLyCuc2" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TroLyCuc2" "UninstallString" '"$INSTDIR\Go_cai_dat.exe"'
SectionEnd
Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM "Tro ly Cuc 2.exe"'
  Delete "$DESKTOP\${TEN}.lnk"
  RMDir /r "$SMPROGRAMS\${TEN}"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TroLyCuc2"
SectionEnd
