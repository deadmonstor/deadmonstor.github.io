Add-Type -AssemblyName System.Drawing

$outputDirectory = Join-Path $PSScriptRoot '..\assets\img\optimized'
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
    [System.Drawing.Imaging.Encoder]::Quality, [long] 78)

foreach ($image in $images) {
    $sourcePath = Join-Path $PSScriptRoot $image.Source
    $outputPath = Join-Path $outputDirectory $image.Output
    $source = [System.Drawing.Image]::FromFile($sourcePath)
    try {
        $maxWidth = 1600
        $scale = [Math]::Min(1, $maxWidth / [double]$source.Width)
        $width = [int]($source.Width * $scale)
        $height = [int]($source.Height * $scale)
        $bitmap = New-Object System.Drawing.Bitmap($width, $height)
        try {
            $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
            try {
                $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                $graphics.DrawImage($source, 0, 0, $width, $height)
        if ($image.Output.EndsWith('.jpg')) {
            $bitmap.Save($outputPath, $jpegCodec, $quality)
        } else {
            $bitmap.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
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
}

Write-Output "Optimized $($images.Count) homepage images in $outputDirectory"
