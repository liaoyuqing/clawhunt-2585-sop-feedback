$ErrorActionPreference = 'Continue'
New-Item -ItemType Directory -Force -Path docs\evidence | Out-Null
function Run-Cmd($file, $cmd) {
  '\$ ' + $cmd | Out-File -FilePath $file -Encoding utf8
  $out = cmd.exe /c ($cmd + ' 2>&1') | Out-String
  $code = $LASTEXITCODE
  $out | Out-File -FilePath $file -Append -Encoding utf8
  ('EXIT=' + $code) | Out-File -FilePath $file -Append -Encoding utf8
  Write-Host ($cmd + ' => EXIT=' + $code)
}
Run-Cmd 'docs\evidence\npm-test.log' 'npm test'
Run-Cmd 'docs\evidence\npm-typecheck.log' 'npm run typecheck'
Run-Cmd 'docs\evidence\npm-build.log' 'npm run build'
