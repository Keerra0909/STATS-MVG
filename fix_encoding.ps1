$files = Get-ChildItem -Path . -Include *.html,*.js -Recurse

foreach ($f in $files) {
    $content = Get-Content $f.FullName -Raw -Encoding UTF8
    $original = $content
    
    # Common double-encoded UTF-8 characters
    $content = $content -replace 'GestiÃ³n', 'Gestión'
    $content = $content -replace 'PeticiÃ³n', 'Petición'
    $content = $content -replace 'PeticiÃ³nes', 'Peticiones'
    $content = $content -replace 'DÃa', 'Día'
    $content = $content -replace 'DÃas', 'Días'
    $content = $content -replace 'AÃ±ade', 'Añade'
    $content = $content -replace 'algÃºn', 'algún'
    $content = $content -replace 'rÃ¡pida', 'rápida'
    $content = $content -replace 'ARPÃ“N', 'ARPÓN'
    $content = $content -replace 'histÃ³rico', 'histórico'
    $content = $content -replace 'automÃ¡ticamente', 'automáticamente'
    $content = $content -replace 'MenÃº', 'Menú'
    $content = $content -replace 'PÃ©rez', 'Pérez'
    $content = $content -replace 'MarÃa', 'María'
    $content = $content -replace 'RamÃrez', 'Ramírez'
    $content = $content -replace 'SofÃa', 'Sofía'
    $content = $content -replace 'ESTADÃSTICAS', 'ESTADÍSTICAS'
    $content = $content -replace 'ðŸ’¾', '💾'
    $content = $content -replace 'AprobaciÃ³n', 'Aprobación'
    $content = $content -replace 'NotificaciÃ³n', 'Notificación'
    $content = $content -replace 'informaciÃ³n', 'información'
    $content = $content -replace 'ConfiguraciÃ³n', 'Configuración'
    $content = $content -replace 'DÃ¡a', 'Día'

    # Fallback replacements for single characters that might have been mangled differently
    $content = $content -replace 'Ã³', 'ó'
    $content = $content -replace 'Ã¡', 'á'
    $content = $content -replace 'Ã©', 'é'
    $content = $content -replace 'Ã­', 'í'
    $content = $content -replace 'Ãº', 'ú'
    $content = $content -replace 'Ã±', 'ñ'
    $content = $content -replace 'Ã‘', 'Ñ'
    $content = $content -replace 'Ã“', 'Ó'
    $content = $content -replace 'Ã\?', 'í'

    if ($original -cne $content) {
        Write-Host "Fixed encoding in $($f.Name)"
        Set-Content -Path $f.FullName -Value $content -Encoding UTF8 -NoNewline
    }
}
