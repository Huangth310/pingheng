$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$IconPath = Join-Path $ProjectRoot "public\pingheng.ico"

Add-Type -AssemblyName System.Drawing

$bitmap = New-Object System.Drawing.Bitmap 256, 256
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.Clear([System.Drawing.Color]::Transparent)

$darkBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(12, 39, 34))
$screenPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(199, 241, 215)), 10
$screenPen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
$pulsePen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(53, 185, 119)), 12
$pulsePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$pulsePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$pulsePen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round

$graphics.FillEllipse($darkBrush, 8, 8, 240, 240)
$screenRect = New-Object System.Drawing.Rectangle 46, 54, 164, 118
$graphics.DrawRectangle($screenPen, $screenRect)
$graphics.DrawLine($screenPen, 92, 211, 164, 211)
$graphics.DrawLine($screenPen, 106, 190, 106, 211)
$graphics.DrawLine($screenPen, 150, 190, 150, 211)

$points = [System.Drawing.Point[]]@(
  (New-Object System.Drawing.Point 76, 113),
  (New-Object System.Drawing.Point 100, 113),
  (New-Object System.Drawing.Point 116, 86),
  (New-Object System.Drawing.Point 137, 142),
  (New-Object System.Drawing.Point 152, 113),
  (New-Object System.Drawing.Point 180, 113)
)
$graphics.DrawLines($pulsePen, $points)

$pngStream = New-Object System.IO.MemoryStream
$bitmap.Save($pngStream, [System.Drawing.Imaging.ImageFormat]::Png)
$pngBytes = $pngStream.ToArray()

$iconStream = [System.IO.File]::Create($IconPath)
$writer = New-Object System.IO.BinaryWriter $iconStream
$writer.Write([UInt16]0)
$writer.Write([UInt16]1)
$writer.Write([UInt16]1)
$writer.Write([Byte]0)
$writer.Write([Byte]0)
$writer.Write([Byte]0)
$writer.Write([Byte]0)
$writer.Write([UInt16]1)
$writer.Write([UInt16]32)
$writer.Write([UInt32]$pngBytes.Length)
$writer.Write([UInt32]22)
$writer.Write($pngBytes)

$writer.Dispose()
$iconStream.Dispose()
$pngStream.Dispose()
$pulsePen.Dispose()
$screenPen.Dispose()
$darkBrush.Dispose()
$graphics.Dispose()
$bitmap.Dispose()

Write-Output $IconPath
