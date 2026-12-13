# สตาร์ตทุกอย่างบน Windows + XAMPP:  powershell -ExecutionPolicy Bypass -File .\start.ps1
# MariaDB (XAMPP) → Laravel API :8000 → Vite :5173   ปิด: กด Ctrl+C ในหน้าต่างแต่ละตัว หรือรัน .\stop.ps1

$root = $PSScriptRoot
$env:Path = "C:\xampp\php;" + [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')

if (-not (Get-Process mysqld -ErrorAction SilentlyContinue)) {
    Write-Host 'Starting MariaDB...'
    Start-Process -WindowStyle Minimized C:\xampp\mysql\bin\mysqld.exe '--defaults-file=C:\xampp\mysql\bin\my.ini --standalone'
    Start-Sleep 3
}

Write-Host 'Starting Laravel API  -> http://127.0.0.1:8000'
Start-Process powershell -WorkingDirectory "$root\backend" -ArgumentList '-NoExit', '-Command', "`$env:Path='C:\xampp\php;'+`$env:Path; php artisan serve --host=127.0.0.1 --port=8000"

$lan = (Get-NetIPAddress -AddressFamily IPv4 -PrefixOrigin Dhcp -ErrorAction SilentlyContinue | Select-Object -First 1).IPAddress
Write-Host "Starting Vite (React) -> http://127.0.0.1:5173   LAN: http://${lan}:5173"
Start-Process powershell -WorkingDirectory "$root\frontend" -ArgumentList '-NoExit', '-Command', 'npm run dev'

Start-Sleep 4
Start-Process 'http://127.0.0.1:5173'
