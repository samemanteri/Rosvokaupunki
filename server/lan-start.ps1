$ErrorActionPreference='Stop'
Set-Location "$PSScriptRoot\.."
$dir="$env:LOCALAPPDATA\RosvoLAN"
$bin="$dir\postgres\bin"
$db="$dir\data"
$env:LAN_DIR=$dir
$env:PORT='8443'
$env:PUBLIC_ORIGIN='https://192.168.1.186:8443'
$env:PGHOST='127.0.0.1'
$env:PGPORT='55440'
$env:PGDATABASE='postgres'
$env:PGUSER='game'
$env:PGPASSWORD=[IO.File]::ReadAllText("$dir\game").Trim()
$env:INVITE_CODE=[IO.File]::ReadAllText("$dir\invite").Trim()

if(!(Get-NetIPAddress -IPAddress 192.168.1.186 -ErrorAction SilentlyContinue)){throw 'WLAN IP on muuttunut'}
if(!(Get-NetTCPConnection -LocalPort 55440 -State Listen -ErrorAction SilentlyContinue)){
 & "$bin\pg_ctl.exe" -D $db -l "$dir\db.log" -o "-h 127.0.0.1 -p 55440" start
}
if(!(Get-NetTCPConnection -LocalPort 8443 -State Listen -ErrorAction SilentlyContinue)){
 $node="$dir\rosvokaupunki.exe"
$proc=Start-Process -FilePath $node -ArgumentList 'server/app.js' -WorkingDirectory (Get-Location).Path -WindowStyle Hidden -RedirectStandardOutput "$dir\app.log" -RedirectStandardError "$dir\error.log" -PassThru
$proc.Id|Set-Content "$dir\app.pid"
Start-Sleep -Seconds 2
Get-Content "$dir\error.log","$dir\app.log" -Tail 10
curl.exe --cacert "$dir\cert.pem" "$env:PUBLIC_ORIGIN/health"
}
Write-Host $env:PUBLIC_ORIGIN
