param([Parameter(Mandatory=$true)][string]$PrinterName, [Parameter(Mandatory=$true)][string]$FilePath)
$ErrorActionPreference = 'Stop'
Add-Type @'
using System;
using System.Runtime.InteropServices;
public class RawSpool {
  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)] public class DOC_INFO_1 { public string pDocName; public string pOutputFile; public string pDatatype; }
  [DllImport("winspool.drv", SetLastError=true, CharSet=CharSet.Unicode)] public static extern bool OpenPrinter(string name, out IntPtr handle, IntPtr defaults);
  [DllImport("winspool.drv", SetLastError=true)] public static extern bool ClosePrinter(IntPtr handle);
  [DllImport("winspool.drv", SetLastError=true, CharSet=CharSet.Unicode)] public static extern int StartDocPrinter(IntPtr handle, int level, [In] DOC_INFO_1 info);
  [DllImport("winspool.drv", SetLastError=true)] public static extern bool EndDocPrinter(IntPtr handle);
  [DllImport("winspool.drv", SetLastError=true)] public static extern bool StartPagePrinter(IntPtr handle);
  [DllImport("winspool.drv", SetLastError=true)] public static extern bool EndPagePrinter(IntPtr handle);
  [DllImport("winspool.drv", SetLastError=true)] public static extern bool WritePrinter(IntPtr handle, byte[] bytes, int count, out int written);
}
'@
$handle = [IntPtr]::Zero
if (-not [RawSpool]::OpenPrinter($PrinterName, [ref]$handle, [IntPtr]::Zero)) { throw "Cannot open Windows printer '$PrinterName' (Win32 $([Runtime.InteropServices.Marshal]::GetLastWin32Error()))." }
$docStarted = $false
try {
  $info = New-Object RawSpool+DOC_INFO_1
  $info.pDocName = 'DineFlow KOT'
  $info.pDatatype = 'RAW'
  if ([RawSpool]::StartDocPrinter($handle, 1, $info) -eq 0) { throw "Windows spooler rejected the document (Win32 $([Runtime.InteropServices.Marshal]::GetLastWin32Error()))." }
  $docStarted = $true
  if (-not [RawSpool]::StartPagePrinter($handle)) { throw 'Windows spooler could not start the printer page.' }
  $bytes = [IO.File]::ReadAllBytes($FilePath)
  $written = 0
  if (-not [RawSpool]::WritePrinter($handle, $bytes, $bytes.Length, [ref]$written) -or $written -ne $bytes.Length) { throw "Windows spooler accepted only $written of $($bytes.Length) bytes." }
  if (-not [RawSpool]::EndPagePrinter($handle)) { throw 'Windows spooler could not finish the printer page.' }
  if (-not [RawSpool]::EndDocPrinter($handle)) { throw 'Windows spooler could not finalize the print job.' }
  $docStarted = $false
} finally {
  if ($docStarted) { [RawSpool]::EndDocPrinter($handle) | Out-Null }
  [RawSpool]::ClosePrinter($handle) | Out-Null
}
