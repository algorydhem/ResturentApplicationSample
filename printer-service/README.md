# DineFlow Windows printer service

This local service detects Windows printer queues and sends KOT jobs through the installed printer driver. It does not use browser printing. Keep it installed on the computer that is physically connected to the Black Copper BC-87AC (or the Windows host for a shared network queue).

## Install on Windows 10/11

1. Install the manufacturer's Windows driver for the BC-87AC and confirm its queue appears in **Settings → Bluetooth & devices → Printers & scanners**.
2. Install Node.js 20 LTS or newer.
3. From this folder, run `install-printer-service.bat`. It registers and starts a hidden Scheduled Task for the signed-in Windows user. The task starts at that user's next sign-in and stays running in the background.
4. Open DineFlow Admin → Settings → Kitchen printer. Refresh Detection should find a unique compatible queue automatically. If multiple compatible receipt printers are present and Windows has no compatible default, choose the kitchen printer once and save.
5. Use Test Print, then send a KOT from POS.

To start the service interactively for troubleshooting, run `start-printer-service.bat`. The service listens on `http://127.0.0.1:9100` by default. Set `DINEFLOW_PRINTER_PORT` or `DINEFLOW_PRINTER_HOST` before launching only when your local deployment requires a different endpoint. Do not expose the service to an untrusted network.

## Detection and print behavior

The service queries Windows printer queues for their reported queue name, driver, port, default flag, and available offline/error state. It preserves an available saved kitchen queue. Otherwise it chooses a compatible thermal/receipt queue when there is one clear candidate, including a compatible Windows default when several candidates exist. Compatibility is inferred from the Windows queue/driver name; Windows does not provide a reliable universal “thermal printer” capability flag. An ambiguous set is left unselected so a manager can choose once. Office/document queues are not used as automatic fallbacks.

USB and Windows-shared/network queues use the selected Windows driver through `System.Drawing.Printing`. Configured `tcp://host:port` printers use ESC/POS over TCP; only use that path when the printer is known to support ESC/POS. The BC-87AC driver path is the recommended initial setup. Paper width comes from DineFlow settings and must also be supported by the installed driver.

The Windows spooler can confirm that it accepted a job, but ordinary receipt printers do not report reliable physical paper output back to Windows. DineFlow records spooler acceptance as a successful dispatch; it does not claim physical output confirmation. If dispatch becomes uncertain during a disconnect, check the printer before retrying to avoid an accidental duplicate.

The persistent job ledger is stored under `%USERPROFILE%\.dineflow-printer\jobs.json`; selected printer configuration is stored alongside it. The service exposes `GET /api/printers`, `GET /api/printers/status`, `GET /api/printers/selected`, `POST /api/printers/auto-detect`, `GET /api/print/jobs`, `POST /api/print/kot`, and `POST /api/printers/test`.

If DineFlow runs in a browser on a different computer, printer detection requires this local agent on the computer connected to the printer and a frontend service URL that can reach that agent. The default localhost URL refers to the browser's own computer.

## Remove automatic startup

Run in PowerShell as the same Windows user:

```powershell
Unregister-ScheduledTask -TaskName 'DineFlow Local Printer Service' -Confirm:$false
```

## Hardware validation

The repository build validates the frontend only. Verify connect/disconnect, offline, driver-missing, multi-printer selection, test print, KOT retry, and Windows sign-in startup on the actual restaurant computer before relying on the hardware workflow. No physical printer is available in the development environment, so those hardware scenarios have not been claimed as tested.
