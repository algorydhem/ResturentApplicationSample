$ErrorActionPreference = 'Stop'
$node = (Get-Command node.exe -ErrorAction Stop).Source
$serviceDir = $PSScriptRoot
$user = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$action = New-ScheduledTaskAction -Execute $node -Argument 'server.mjs' -WorkingDirectory $serviceDir
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $user
$principal = New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName 'DineFlow Local Printer Service' -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Description 'Local Windows printer detection and KOT dispatch service for DineFlow.' -Force | Out-Null
Start-ScheduledTask -TaskName 'DineFlow Local Printer Service'
Write-Host 'DineFlow printer service is installed and started. It will run in the background after this Windows user signs in.'
