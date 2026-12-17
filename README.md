# DineFlow — restaurant commerce & management demo

Frontend-only demo (React + TypeScript + Vite + Tailwind v4 + React Router + Zustand + Recharts + Framer Motion + Lucide).
No backend: all data is mock data in `src/data`, state lives in a persisted Zustand store (LocalStorage key `dineflow-state-v1`).

## Run
    npm install
    npm run dev        # http://localhost:5173
    npm run build && npm run preview

Use the **Demo role** dropdown in the admin top bar (Owner, Manager, Cashier, Kitchen, Waiter, Rider). The reset button restores the seed data.

## Notes (honest labeling)
- Card/wallet payment is simulated. Auth and role permissions are demo-only.
- Sales history older than today is deterministic *sample data* (labeled in Reports); live orders are merged on top.
- Revenue, COGS, gross profit and net profit are reported separately; sales tax is not counted as revenue.
- Images load from Unsplash; offline they fall back to emoji tiles.
# Local kitchen thermal printing (Windows)

The local Node.js bridge runs on the cashier computer and uses the Windows-installed printer queue and driver for USB printers. It has no npm dependencies. Install Node.js 20 LTS, connect and power on the printer, then install the Windows driver from [BlackCopper's official printer setup page](https://blackcopper.net/content/12-install-usb-receipt-printer). Their setup supports Windows 10/11 and lists BC-87AC among compatible models. Complete the vendor test print before connecting DineFlow.

1. Confirm the Windows printer queue appears under **Settings → Bluetooth & devices → Printers & scanners** and print a Windows test page/receipt. The printer queue name is discovered from Windows and is not hardcoded.
2. Start `printer-service\start-printer-service.bat` on the cashier computer and keep its console open. The service listens at `http://127.0.0.1:9100` by default.
3. Open DineFlow **Admin → Settings → Kitchen printer** and click **Connect / Refresh printers**. If Windows/driver metadata exposes BC-87AC, DineFlow selects that queue automatically; otherwise select the actual Windows-reported queue name. Save the settings and use **Test Print**.
4. Set the paper width to match the installed roll and confirm the paper size and cutter options in the BlackCopper driver preferences. The generic driver API cannot override vendor-specific cutter settings on every driver.
5. Keep **Automatic KOT Printing** enabled to print when POS sends the KOT.

USB queue printing uses the installed Windows driver through `System.Drawing.Printing.PrintDocument`; it does not send raw ESC/POS bytes through the USB queue. Windows must report the queue as available, and the manufacturer's driver must support the selected roll width. The BC-87AC is advertised as an 80 mm USB/LAN ESC/POS receipt printer; the driver is the first path used here. The explicitly configured LAN path uses ESC/POS over TCP port 9100.

The service endpoints are `GET /api/printers`, `GET /api/printers/status`, `POST /api/printers/select`, `POST /api/printers/test`, and `POST /api/print/kot`. Older `/printers`, `/health`, `/test`, and `/print` paths remain aliases for the existing DineFlow client. Printer selection and paper width are stored in `%USERPROFILE%\.dineflow-printer\config.json`; print job IDs and outcomes are kept in `jobs.json`. Repeating a KOT job ID does not dispatch it again; manager retry/reprint attempts use distinct IDs.

A success response means Windows accepted the job through its installed driver queue (or the configured LAN printer accepted the TCP stream). This is dispatch confirmation, not a universal physical paper-out/cutter acknowledgement. Windows online/offline indicators are reported when available. If the service cannot find the queue, the driver is missing, or Windows reports it offline, the KOT remains failed/pending in DineFlow and is not marked printed.

The service binds to loopback and has no authentication. `localhost` is the computer running the browser, so the cashier browser and service should run on that same computer. Kitchen orders still persist in browser localStorage; synchronizing another computer requires shared backend order/KOT storage and realtime events.
