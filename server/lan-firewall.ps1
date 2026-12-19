#Requires -RunAsAdministrator
param([switch]$Undo)
$ErrorActionPreference='Stop'
$program='C:\Users\miika\AppData\Local\RosvoLAN\rosvokaupunki.exe'
$rule='Rosvokaupunki-8443-WLAN'
$block='TCP Query User{46E6C526-C799-49DD-93EB-DEFD5AFA3C1E}C:\users\miika\appdata\local\rosvolan\rosvokaupunki.exe'
if($Undo){
  Enable-NetFirewallRule -Name $block
  Remove-NetFirewallRule -Name $rule
  return
}
if(!(Test-Path $program)){throw 'Pelin palvelin puuttuu'}
if((Get-NetFirewallRule -Name $block|Get-NetFirewallApplicationFilter).Program -ne $program){throw 'Tarkista ohjelmapolku'}
if(!(Get-NetFirewallRule -Name $rule -ErrorAction SilentlyContinue)){
 New-NetFirewallRule -Name $rule -DisplayName 'Rosvokaupunki WLAN TCP 8443' -Direction Inbound -Protocol TCP -Program $program -Action Allow -LocalPort 8443 -LocalAddress 192.168.1.186 -InterfaceAlias 'WLAN 2' -RemoteAddress 192.168.1.0/24 -EdgeTraversalPolicy Block
}
Disable-NetFirewallRule -Name $block
Write-Host 'Valmis. Avaa https://192.168.1.186:8443'
