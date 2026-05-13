$files = Get-ChildItem -Path . -Recurse -Filter *.properties
foreach ($file in $files) {
    if ($file.FullName -match "\\target\\") { continue }
    if ($file.FullName -match "\\\.git\\") { continue }
    
    $content = Get-Content -Path $file.FullName
    $modified = $false
    $newContent = @()
    
    foreach ($line in $content) {
        if ($line -match "^jwt\.secret=(?![^`$]*\$\{)(.+)$") {
            $val = $matches[1].Trim()
            $newContent += "jwt.secret=`${JWT_SECRET:$val}"
            $modified = $true
        }
        elseif ($line -match "^spring\.datasource\.password=(?![^`$]*\$\{)(.+)$") {
            $val = $matches[1].Trim()
            $newContent += "spring.datasource.password=`${DB_PASSWORD:$val}"
            $modified = $true
        }
        else {
            $newContent += $line
        }
    }
    
    if ($modified) {
        Write-Host "Updated $($file.FullName)"
        $newContent | Out-File -FilePath $file.FullName -Encoding UTF8
    }
}
