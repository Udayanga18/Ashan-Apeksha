param(
  [int]$Port = 8080,
  [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"
$Root = [IO.Path]::GetFullPath($PSScriptRoot)
$DataDir = Join-Path $Root "data"
$WishesFile = Join-Path $DataDir "wishes.json"
$SyncLock = New-Object object

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".png"  = "image/png"
  ".svg"  = "image/svg+xml"
  ".webp" = "image/webp"
  ".ico"  = "image/x-icon"
  ".mp3"  = "audio/mpeg"
  ".ogg"  = "audio/ogg"
  ".wav"  = "audio/wav"
  ".woff2"= "font/woff2"
}

function Read-Wishes {
  if (-not (Test-Path $WishesFile)) { return @() }
  $raw = [IO.File]::ReadAllText($WishesFile, [Text.Encoding]::UTF8).Trim()
  if (-not $raw) { return @() }
  $parsed = $raw | ConvertFrom-Json
  if ($null -eq $parsed) { return @() }
  if ($parsed -is [System.Array]) { return @($parsed) }
  return @($parsed)
}

function Write-Wishes($items) {
  if (-not (Test-Path $DataDir)) {
    New-Item -ItemType Directory -Force -Path $DataDir | Out-Null
  }
  $json = ConvertTo-Json -InputObject @($items) -Depth 4
  [IO.File]::WriteAllText($WishesFile, $json, (New-Object Text.UTF8Encoding $false))
}

function Send-Json($res, [int]$status, $payload) {
  $json = if ($payload -is [string]) { $payload } else { ConvertTo-Json -InputObject $payload -Depth 4 }
  $bytes = [Text.Encoding]::UTF8.GetBytes($json)
  $res.StatusCode = $status
  $res.ContentType = "application/json; charset=utf-8"
  $res.Headers["Cache-Control"] = "no-store"
  $res.ContentLength64 = $bytes.Length
  $res.OutputStream.Write($bytes, 0, $bytes.Length)
}

$listener = New-Object System.Net.HttpListener
$url = "http://localhost:$Port/"
$listener.Prefixes.Add($url)
$listener.Start()

Write-Host "Wedding Invitation preview server running at $url"
Write-Host "Press Ctrl+C to stop."

if (-not $NoBrowser) {
  try { Start-Process $url } catch {}
}

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response

    try {
      $path = $req.Url.AbsolutePath

      if ($path -eq "/api/wishes") {
        if ($req.HttpMethod -eq "GET") {
          [Threading.Monitor]::Enter($SyncLock)
          try {
            $items = Read-Wishes
            if ($items.Count -eq 0) {
              Send-Json $res 200 "[]"
            } else {
              Send-Json $res 200 $items
            }
          } finally {
            [Threading.Monitor]::Exit($SyncLock)
          }
        }
        elseif ($req.HttpMethod -eq "POST") {
          if ($req.ContentLength64 -gt 8192) {
            Send-Json $res 413 @{ error = "Payload too large" }
            continue
          }
          $reader = New-Object IO.StreamReader($req.InputStream, [Text.Encoding]::UTF8)
          $body = $reader.ReadToEnd()
          $reader.Close()

          $data = $body | ConvertFrom-Json
          $name = ([string]($data.name)).Trim() -replace "\s+", " "
          $relation = ([string]($data.relation)).Trim()
          $message = ([string]($data.message)).Trim()

          if (-not $name -or $name.Length -gt 60 -or $message.Length -lt 2 -or $message.Length -gt 500 -or $relation.Length -gt 40) {
            Send-Json $res 400 @{ error = "Invalid wish fields" }
            continue
          }

          $entry = [ordered]@{
            id       = "w" + [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() + "-" + (Get-Random -Minimum 100 -Maximum 999)
            name     = $name
            relation = $relation
            message  = $message
            time     = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
          }

          [Threading.Monitor]::Enter($SyncLock)
          try {
            $items = Read-Wishes
            $updated = @($entry) + @($items | Select-Object -First 499)
            Write-Wishes $updated
          } finally {
            [Threading.Monitor]::Exit($SyncLock)
          }

          Send-Json $res 201 $entry
        }
        else {
          Send-Json $res 405 @{ error = "Method not allowed" }
        }
        continue
      }

      if ($req.HttpMethod -ne "GET" -and $req.HttpMethod -ne "HEAD") {
        $res.StatusCode = 405
        continue
      }

      $rel = if ($path -eq "/") { "index.html" } else { $path.TrimStart("/") -replace "/", "\" }
      if ($rel -match "^data(\\|$)" -or $rel -match "\.ps1$" -or $rel -match "\.rules$") {
        $res.StatusCode = 403
        continue
      }

      $full = [IO.Path]::GetFullPath((Join-Path $Root $rel))
      if (-not $full.StartsWith($Root + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
        $res.StatusCode = 403
        continue
      }

      $ext = [IO.Path]::GetExtension($full).ToLowerInvariant()
      if (-not (Test-Path $full -PathType Leaf) -or -not $MimeTypes.ContainsKey($ext)) {
        $res.StatusCode = 404
        continue
      }

      $bytes = [IO.File]::ReadAllBytes($full)
      $res.StatusCode = 200
      $res.ContentType = $MimeTypes[$ext]
      $res.ContentLength64 = $bytes.Length
      if ($req.HttpMethod -eq "GET") {
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
      }
    }
    catch {
      $res.StatusCode = 500
    }
    finally {
      $res.Close()
    }
  }
}
finally {
  $listener.Stop()
  $listener.Close()
}
