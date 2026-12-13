# หยุด Vite (:5173), Laravel (:8000) และ MariaDB ของ XAMPP
foreach ($port in 5173, 8000) {
    Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue |
        ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
}
if (Get-Process mysqld -ErrorAction SilentlyContinue) {
    & C:\xampp\mysql\bin\mysqladmin.exe -u root shutdown
}
Write-Host 'Stopped.'
