param(
  [Parameter(Mandatory=$true)][string]$PrinterName,
  [Parameter(Mandatory=$true)][string]$FilePath,
  [Parameter(Mandatory=$true)][ValidateSet('58mm','80mm')][string]$PaperWidth
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$document = New-Object System.Drawing.Printing.PrintDocument
$document.PrinterSettings.PrinterName = $PrinterName
if (-not $document.PrinterSettings.IsValid) { throw "Windows printer driver is missing or queue is invalid: '$PrinterName'. Install the manufacturer's Windows driver." }
$width = if ($PaperWidth -eq '58mm') { 228 } else { 315 }
$candidate = $null
$bestDelta = [int]::MaxValue
foreach ($size in $document.PrinterSettings.PaperSizes) {
  $delta = [Math]::Abs($size.Width - $width)
  if ($delta -lt $bestDelta) { $candidate = $size; $bestDelta = $delta }
}
if ($candidate -and $bestDelta -le 24) {
  $document.DefaultPageSettings.PaperSize = $candidate
} else {
  try { $document.DefaultPageSettings.PaperSize = [System.Drawing.Printing.PaperSize]::new("DineFlow $PaperWidth", $width, 5000) }
  catch { throw "The installed driver does not expose a compatible $PaperWidth receipt paper size. Select the roll width in Windows printer preferences." }
}
$document.DefaultPageSettings.Margins = New-Object System.Drawing.Printing.Margins(0,0,0,0)
$text = [IO.File]::ReadAllText($FilePath, [Text.Encoding]::UTF8)
$maxColumns = if ($PaperWidth -eq '58mm') { 32 } else { 48 }
$sourceLines = [Collections.Generic.List[string]]::new()
foreach ($sourceLine in ($text -split "`r?`n")) {
  $line = $sourceLine
  while ($line.Length -gt $maxColumns) {
    $cut = $line.LastIndexOf(' ', [Math]::Min($maxColumns, $line.Length - 1))
    if ($cut -lt 1) { $cut = $maxColumns }
    $sourceLines.Add($line.Substring(0, $cut))
    $line = $line.Substring($cut).TrimStart()
  }
  $sourceLines.Add($line)
}
$lineIndex = 0
$regular = New-Object System.Drawing.Font('Consolas', 9, [System.Drawing.FontStyle]::Regular)
$bold = New-Object System.Drawing.Font('Consolas', 11, [System.Drawing.FontStyle]::Bold)
$brush = [System.Drawing.Brushes]::Black
$pageHandler = {
  param($sender, $event)
  $graphics = $event.Graphics
  $graphics.PageUnit = [System.Drawing.GraphicsUnit]::Display
  $y = 8.0
  while ($lineIndex -lt $sourceLines.Count) {
    $line = $sourceLines[$lineIndex]
    $font = if ($line -match '^(DineFlow|KOT\s|Order\s)') { $bold } else { $regular }
    $lineHeight = $font.GetHeight($graphics) + 3
    if (($y + $lineHeight) -gt ($event.PageBounds.Height - 8)) { $event.HasMorePages = $true; return }
    $graphics.DrawString($line, $font, $brush, [single]8, [single]$y)
    $y += $lineHeight
    $lineIndex++
  }
  $event.HasMorePages = $false
}.GetNewClosure()
$document.add_PrintPage($pageHandler)
try { $document.Print() }
catch { throw "Windows printer driver could not dispatch the receipt: $($_.Exception.Message)" }
finally { $regular.Dispose(); $bold.Dispose(); $document.Dispose() }
