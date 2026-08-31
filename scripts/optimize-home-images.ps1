Add-Type -AssemblyName System.Drawing

$outputDirectory = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\assets\img\optimized'))
$portfolioOutputDirectory = Join-Path $outputDirectory 'portfolio'
New-Item -ItemType Directory -Force -Path $outputDirectory, $portfolioOutputDirectory | Out-Null

$images = @(
    @{ Source = '..\assets\img\portfolio\fable.jpg'; Output = 'fable.jpg' },
    @{ Source = '..\assets\img\portfolio\forza.jpg'; Output = 'forza.jpg' },
    @{ Source = '..\assets\img\code.png'; Output = 'code.jpg' },
    @{ Source = '..\assets\img\portfolio\portfolio-11.png'; Output = 'portfolio\portfolio-11.jpg' }
)

Get-ChildItem (Join-Path $PSScriptRoot '..\assets\img\portfolio') -File |
    Where-Object { $_.Name -ne 'portfolio-11.png' } | ForEach-Object {
        $images += @{ Source = '..\assets\img\portfolio\' + $_.Name; Output = 'portfolio\' + $_.Name }
    }

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
    Where-Object { $_.MimeType -eq 'image/jpeg' }
$quality = New-Object System.Drawing.Imaging.EncoderParameters 1
$quality.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
    [System.Drawing.Imaging.Encoder]::Quality, [long] 70)

foreach ($image in $images) {
    $sourcePath = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot $image.Source))
    $outputPath = Join-Path $outputDirectory $image.Output
    $tempPath = [System.IO.Path]::ChangeExtension($outputPath, '.tmp' + [System.IO.Path]::GetExtension($outputPath))
    $source = [System.Drawing.Image]::FromFile($sourcePath)
    try {
        $maxWidth = 1200
        $scale = [Math]::Min([double]1, [double]$maxWidth / [double]$source.Width)
        $width = [Math]::Max(1, [int]($source.Width * $scale))
        $height = [Math]::Max(1, [int]($source.Height * $scale))
        $bitmap = [System.Drawing.Bitmap]::new($width, $height)
        try {
            $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
            try {
                $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                $graphics.DrawImage($source, 0, 0, $width, $height)
        if ($image.Output.EndsWith('.jpg')) {
            $bitmap.Save($tempPath, $jpegCodec, $quality)
        } else {
            $bitmap.Save($tempPath, [System.Drawing.Imaging.ImageFormat]::Png)
        }
            } finally {
                $graphics.Dispose()
            }
        } finally {
            $bitmap.Dispose()
        }
    } finally {
        $source.Dispose()
    }
    if (Test-Path -LiteralPath $tempPath) {
        Move-Item -LiteralPath $tempPath -Destination $outputPath -Force
    } else {
        Write-Warning "Skipped $sourcePath because the optimized image could not be written."
    }
}

Write-Output "Optimized $($images.Count) homepage images in $outputDirectory"
