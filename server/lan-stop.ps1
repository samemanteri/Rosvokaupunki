$ErrorActionPreference='Stop'
$dir="$env:LOCALAPPDATA\RosvoLAN"
$processId=[int](Get-Content "$dir\app.pid")
$p=Get-Process -Id $processId -ErrorAction SilentlyContinue
if($p){
 if($p.Path -ne "$dir\rosvokaupunki.exe"){throw 'Palvelimen prosessitunnus muuttunut'}
 if(Get-NetTCPConnection -LocalPort 8443 -State Established -ErrorAction SilentlyContinue){throw 'Sulje peli ensin ja odota hetki'}
 Start-Sleep -Seconds 3
 Stop-Process -Id $processId
}
& "$dir\postgres\bin\pg_ctl.exe" -D "$dir\data" -m fast stop
