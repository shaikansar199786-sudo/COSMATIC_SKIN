# Clean stale .next cache to avoid Windows directory lock
if (Test-Path ".next") {
    Remove-Item -Recurse -Force ".next" -ErrorAction SilentlyContinue
}

$proc = Start-Process -FilePath "npm.cmd" -ArgumentList "run dev" -PassThru -NoNewWindow

Write-Host "Waiting for Next.js server to start on http://localhost:3000..."
$ready = $false
for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 2
    try {
        $res = Invoke-WebRequest -Uri "http://localhost:3000/api/admin/auth/session" -UseBasicParsing -TimeoutSec 3 -ErrorAction SilentlyContinue
        if ($res.StatusCode -ge 200) {
            $ready = $true
            break
        }
    } catch {
        if ($_.Exception.Response -and $_.Exception.Response.StatusCode) {
            $ready = $true
            break
        }
    }
}

if (-not $ready) {
    Write-Host "Server failed to start in 60s"
    taskkill /F /T /PID $proc.Id
    exit 1
}

Write-Host "Server is ready! Running verification scripts..."
$testExitCode = 0
try {
    Write-Host "`n>>> Running Auth Separation Verification Tests <<<"
    & node scripts/verify_auth_separation.js
    if ($LASTEXITCODE -ne 0) { $testExitCode = $LASTEXITCODE }

    Write-Host "`n>>> Running Customer Account Area Verification Tests <<<"
    & node scripts/verify_customer_account.js
    if ($LASTEXITCODE -ne 0) { $testExitCode = $LASTEXITCODE }
} catch {
    $testExitCode = 1
}

Write-Host "Cleaning up dev server process..."
taskkill /F /T /PID $proc.Id 2>$null
exit $testExitCode
