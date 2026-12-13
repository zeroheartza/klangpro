<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schedule;

/*
| Task Scheduler: ตั้ง cron บน server แค่บรรทัดเดียว
|   * * * * * cd /var/www/klangpro/backend && php artisan schedule:run >> /dev/null 2>&1
|
| ตัว sync ข้อมูลจาก SAP เป็น Python script แยก (ดู /sync) ที่ตั้ง cron ของตัวเอง
| งานนี้แค่เฝ้าดูว่า sync ยังทำงานอยู่ ถ้าไม่ได้ sync เกิน 1 ชั่วโมงจะเขียน log เตือน
*/
Schedule::call(function () {
    $stale = DB::table('sync_state')
        ->where(fn ($q) => $q->whereNull('last_sync_at')->orWhere('last_sync_at', '<', now()->subHour()))
        ->orWhere('last_status', 'error')
        ->get();

    foreach ($stale as $job) {
        Log::warning("SAP sync job [{$job->job}] ไม่สำเร็จหรือค้าง", (array) $job);
    }
})->name('sap-sync-health')->everyFifteenMinutes()->withoutOverlapping();
