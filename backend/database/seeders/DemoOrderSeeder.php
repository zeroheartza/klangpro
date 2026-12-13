<?php

namespace Database\Seeders;

use App\Models\Order;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * ออเดอร์ตัวอย่างไว้ดูหน้า admin ก่อนต่อ SAP จริง
 * ใช้ doc_entry ช่วง 90001+ เพื่อไม่ชนกับข้อมูลที่ sync มาจาก mock SAP (DocEntry 1..n)
 */
class DemoOrderSeeder extends Seeder
{
    public function run(): void
    {
        $customers = [
            ['C0001', 'บริษัท ตัวอย่างโลจิสติกส์ จำกัด (demo)'],
            ['C0002', 'บริษัท สยามฟู้ดแพ็ค จำกัด (demo)'],
            ['C0003', 'โรงแรมริมน้ำ (demo)'],
        ];

        $items = [
            ['PK-PL-005', 'พาเลทพลาสติก HDPE', 1450],
            ['MH-CT-003', 'รถเข็นอเนกประสงค์', 3200],
            ['WH-SF-005', 'เสากันชนเหล็ก', 2450],
            ['HO-HC-001', 'รถเข็นแม่บ้านโรงแรม', 18900],
            ['PK-CP-002', 'มุมกันกระแทกกระดาษ', 12],
        ];

        DB::transaction(function () use ($customers, $items) {
            for ($i = 1; $i <= 8; $i++) {
                [$code, $name] = $customers[$i % count($customers)];
                $date = now()->subDays($i * 3);

                $lines = [];
                foreach (array_slice($items, $i % 3, 2 + $i % 2) as $n => [$itemCode, $desc, $price]) {
                    $qty = 5 * ($n + 1) + $i;
                    $lines[] = [
                        'line_num' => $n,
                        'item_code' => $itemCode,
                        'description' => $desc,
                        'quantity' => $qty,
                        'price' => $price,
                        'line_total' => $qty * $price,
                    ];
                }

                $order = Order::updateOrCreate(['doc_entry' => 90000 + $i], [
                    'doc_num' => 5000 + $i,
                    'card_code' => $code,
                    'card_name' => $name,
                    'doc_date' => $date->toDateString(),
                    'doc_due_date' => $date->copy()->addDays(7)->toDateString(),
                    'doc_total' => array_sum(array_column($lines, 'line_total')),
                    'status' => $i <= 3 ? 'open' : ($i === 8 ? 'cancelled' : 'closed'),
                    'sap_updated_at' => $date,
                    'synced_at' => now(),
                ]);

                $order->lines()->delete();
                $order->lines()->createMany($lines);
            }
        });
    }
}
