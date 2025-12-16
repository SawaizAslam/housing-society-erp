# Housing Society ERP - Quick Start

Write-Host "========================================"
Write-Host "Housing Society ERP - Quick Start"
Write-Host "========================================"
Write-Host ""
Write-Host "Starting the server..."
Write-Host ""
Write-Host "Once the server starts, open your browser and go to:"
Write-Host "http://localhost:3000/index.html" -ForegroundColor Green
Write-Host ""
Write-Host "Default login credentials:"
Write-Host "Admin: admin / admin123" -ForegroundColor Cyan
Write-Host "Accountant: accountant / accountant123" -ForegroundColor Cyan
Write-Host "Resident: resident1 / resident123" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C to stop the server"
Write-Host "========================================"
Write-Host ""

node server/server.js
