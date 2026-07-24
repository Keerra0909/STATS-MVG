# deploy.ps1 - Auto-bump ?v= cache-busting timestamps and push to GitHub
# Usage: powershell -ExecutionPolicy Bypass -File deploy.ps1

$ts = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
Write-Host "Bumping all JS timestamps to $ts ..."

# Create a version.txt file so browsers can detect new deploys
Set-Content "version.txt" $ts -NoNewline -Encoding UTF8

$jsFiles = @("app.js","auth.js","generator.js","historico_v2.js","peticiones_v3.js","auto-updater.js")

Get-ChildItem -Filter "*.html" | ForEach-Object {
    $content = Get-Content $_.FullName -Raw -Encoding UTF8
    $changed = $false
    foreach ($js in $jsFiles) {
        $pattern = "($([regex]::Escape($js))\?v=)\d+"
        if ($content -match $pattern) {
            $content = $content -replace $pattern, "`${1}$ts"
            $changed = $true
        }
    }
    
    # Update the cache-buster script timestamp if it exists
    if ($content -match 'var currentVersion = "[^"]+";') {
        $content = $content -replace 'var currentVersion = "[^"]+";', "var currentVersion = `"$ts`";"
        $changed = $true
    }

    if ($changed) {
        # TrimEnd prevents empty lines from piling up at bottom of file
        $content = $content.TrimEnd() + "`n"
        Set-Content $_.FullName $content -NoNewline -Encoding UTF8
        Write-Host "  Updated $($_.Name)"
    }
}

# Update auto-updater.js
if (Test-Path "auto-updater.js") {
    $updaterContent = Get-Content "auto-updater.js" -Raw -Encoding UTF8
    $updaterContent = $updaterContent -replace 'const CURRENT_BUILD_VERSION = "[^"]+";', "const CURRENT_BUILD_VERSION = `"$ts`";"
    Set-Content "auto-updater.js" $updaterContent -NoNewline -Encoding UTF8
    Write-Host "  Updated auto-updater.js"
}

Write-Host ""
Write-Host "Committing and pushing to GitHub..."
git add -A
git commit -m "Deploy: bump cache-busters to $ts"
git push origin main
Write-Host "Done! All pages will load fresh JS."

Write-Host "Deploying to Firebase..."
$env:PATH += ";$PWD\node-v20.11.1-win-x64"
npx firebase-tools deploy --only hosting
Write-Host "Deployment to Firebase complete!"
