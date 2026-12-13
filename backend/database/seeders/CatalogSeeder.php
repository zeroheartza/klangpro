<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        $tree = [
            [
                'slug' => 'packing', 'name' => 'บรรจุภัณฑ์และการป้องกันสินค้า', 'name_en' => 'Packing & Protection', 'icon' => 'package',
                'description' => 'วัสดุบรรจุภัณฑ์และอุปกรณ์ป้องกันความเสียหายสำหรับการขนส่งทั้งในประเทศและส่งออก',
                'children' => [
                    ['slug' => 'damage-protection', 'name' => 'ป้องกันความเสียหาย', 'name_en' => 'Damage Protection', 'sap' => 101],
                    ['slug' => 'moisture-protection', 'name' => 'ป้องกันความชื้น', 'name_en' => 'Moisture Protection', 'sap' => 102],
                    ['slug' => 'pallets-containers', 'name' => 'พาเลทและกล่องบรรจุ', 'name_en' => 'Pallets & Containers', 'sap' => 103],
                ],
            ],
            [
                'slug' => 'material-handling', 'name' => 'อุปกรณ์ยกและขนย้าย', 'name_en' => 'Material Handling', 'icon' => 'forklift',
                'description' => 'อุปกรณ์ยก ลาก และขนย้ายที่ออกแบบตามหลักการยศาสตร์ ลดแรงงานและอุบัติเหตุ',
                'children' => [
                    ['slug' => 'pallet-trucks', 'name' => 'รถลากพาเลทและสแตกเกอร์', 'name_en' => 'Pallet Trucks & Stackers', 'sap' => 201],
                    ['slug' => 'carts-dollies', 'name' => 'รถเข็นและดอลลี่', 'name_en' => 'Carts & Dollies', 'sap' => 202],
                    ['slug' => 'conveyors', 'name' => 'สายพานลำเลียง', 'name_en' => 'Conveyors', 'sap' => 203],
                ],
            ],
            [
                'slug' => 'warehouse', 'name' => 'ระบบคลังสินค้า', 'name_en' => 'Warehouse Systems', 'icon' => 'warehouse',
                'description' => 'ตั้งแต่จุดรับสินค้าจนถึงการจัดเก็บ พร้อมทีมที่ปรึกษาออกแบบคลังสินค้า',
                'children' => [
                    ['slug' => 'racking', 'name' => 'ชั้นวางสินค้า', 'name_en' => 'Racking', 'sap' => 301],
                    ['slug' => 'dock-equipment', 'name' => 'อุปกรณ์ขึ้นลงสินค้า', 'name_en' => 'Dock Equipment', 'sap' => 302],
                    ['slug' => 'industrial-doors', 'name' => 'ประตูอุตสาหกรรม', 'name_en' => 'Industrial Doors', 'sap' => 303],
                    ['slug' => 'safety', 'name' => 'อุปกรณ์ความปลอดภัย', 'name_en' => 'Safety Equipment', 'sap' => 304],
                ],
            ],
            [
                'slug' => 'hospitality', 'name' => 'สินค้าเพื่องานบริการ', 'name_en' => 'Hospitality Products', 'icon' => 'concierge',
                'description' => 'อุปกรณ์สำหรับโรงแรม โรงพยาบาล ร้านอาหาร ห้างสรรพสินค้า และธุรกิจบริการทำความสะอาด',
                'children' => [
                    ['slug' => 'housekeeping', 'name' => 'อุปกรณ์แม่บ้าน', 'name_en' => 'Housekeeping', 'sap' => 401],
                    ['slug' => 'waste-management', 'name' => 'ถังขยะและการจัดการของเสีย', 'name_en' => 'Waste Management', 'sap' => 402],
                ],
            ],
        ];

        $ids = [];
        foreach ($tree as $i => $root) {
            $parent = Category::updateOrCreate(['slug' => $root['slug']], [
                'name' => $root['name'], 'name_en' => $root['name_en'], 'icon' => $root['icon'],
                'description' => $root['description'], 'sort' => $i,
            ]);
            foreach ($root['children'] as $j => $child) {
                $ids[$child['slug']] = Category::updateOrCreate(['slug' => $child['slug']], [
                    'parent_id' => $parent->id, 'name' => $child['name'], 'name_en' => $child['name_en'],
                    'sap_group_code' => $child['sap'], 'sort' => $j,
                ])->id;
            }
        }

        foreach ($this->products() as $p) {
            Product::updateOrCreate(['sku' => $p['sku']], [
                'category_id' => $ids[$p['cat']],
                'name' => $p['name'],
                'name_en' => $p['en'],
                'slug' => Str::slug($p['en']),
                'summary' => $p['summary'],
                'description' => $p['description'] ?? $p['summary'],
                'features' => $p['features'],
                'specs' => $p['specs'],
                'price' => $p['price'] ?? null,
                'stock_qty' => $p['stock'] ?? 0,
                'is_featured' => $p['featured'] ?? false,
                'is_active' => true,
            ]);
        }
    }

    private function products(): array
    {
        return [
            [
                'sku' => 'PK-AB-001', 'cat' => 'damage-protection', 'featured' => true, 'stock' => 1200,
                'name' => 'ถุงลมกันกระแทกในตู้คอนเทนเนอร์', 'en' => 'Cargo Air Bag',
                'summary' => 'เติมช่องว่างระหว่างสินค้าในตู้คอนเทนเนอร์และรถบรรทุก ป้องกันสินค้าเคลื่อนตัวระหว่างขนส่ง',
                'description' => "ถุงลมกันกระแทกผลิตจากกระดาษคราฟท์หลายชั้นประกบถุง PE ด้านใน เติมลมได้รวดเร็วด้วยวาล์วแบบกดล็อก\n\nเหมาะสำหรับการขนส่งทางเรือ ทางรถ และทางราง ช่วยลดความเสียหายจากแรงเหวี่ยงและแรงกระแทก ใช้ซ้ำได้ในบางกรณี",
                'features' => ['ติดตั้งเร็ว', 'รับแรงดันสูง', 'วาล์วไม่รั่วซึม', 'รีไซเคิลได้'],
                'specs' => [
                    ['label' => 'วัสดุ', 'value' => 'กระดาษคราฟท์ 2 ชั้น + PE'],
                    ['label' => 'ขนาด (ซม.)', 'value' => '60x120 / 90x180 / 120x180'],
                    ['label' => 'แรงดันใช้งาน', 'value' => '0.2 bar'],
                ],
            ],
            [
                'sku' => 'PK-CP-002', 'cat' => 'damage-protection', 'stock' => 5000, 'price' => 12,
                'name' => 'มุมกันกระแทกกระดาษ', 'en' => 'Paper Edge Protector',
                'summary' => 'เสริมความแข็งแรงให้มุมกล่องและพาเลท ป้องกันสายรัดบาดสินค้า',
                'features' => ['รับแรงกดสูง', 'ตัดความยาวได้ตามสั่ง', 'รีไซเคิลได้ 100%'],
                'specs' => [
                    ['label' => 'ความหนา', 'value' => '3 / 4 / 5 มม.'],
                    ['label' => 'ความยาว', 'value' => 'สูงสุด 3 ม.'],
                ],
            ],
            [
                'sku' => 'PK-DS-003', 'cat' => 'moisture-protection', 'featured' => true, 'stock' => 8000,
                'name' => 'สารดูดความชื้นในตู้คอนเทนเนอร์', 'en' => 'Container Desiccant',
                'summary' => 'ลดความชื้นและหยดน้ำในตู้คอนเทนเนอร์ระหว่างการส่งออก ป้องกันเชื้อราและสนิม',
                'description' => "ผลิตจากแคลเซียมคลอไรด์ผสมแป้งมันสำปะหลัง ดูดซับความชื้นได้มากกว่าน้ำหนักตัว เปลี่ยนน้ำเป็นเจลไม่ไหลย้อนออกมา\n\nปลอดสาร DMF เหมาะกับสินค้าอาหาร เฟอร์นิเจอร์ สิ่งทอ และชิ้นส่วนโลหะ",
                'features' => ['ดูดซับได้ 100% ของน้ำหนัก', 'ปลอด DMF', 'อายุใช้งาน 60 วัน', 'เก็บได้ 2 ปีหากไม่เปิด'],
                'specs' => [
                    ['label' => 'ขนาด (กรัม)', 'value' => '100 / 500 / 1,000 / 2,000'],
                    ['label' => 'บรรจุต่อลัง', 'value' => '180 / 100 / 20 / 10 ถุง'],
                    ['label' => 'มาตรฐาน', 'value' => 'ISO 9001, ISO 14001'],
                ],
            ],
            [
                'sku' => 'PK-CL-004', 'cat' => 'moisture-protection', 'stock' => 300,
                'name' => 'ผ้าคลุมตู้คอนเทนเนอร์', 'en' => 'Container Liner',
                'summary' => 'บุภายในตู้คอนเทนเนอร์สำหรับสินค้าเทกอง กันความชื้นและสิ่งปนเปื้อน',
                'features' => ['Food grade', 'ติดตั้งง่าย', 'ลดเวลาทำความสะอาดตู้'],
                'specs' => [['label' => 'ขนาดตู้', 'value' => '20 ฟุต / 40 ฟุต']],
            ],
            [
                'sku' => 'PK-PL-005', 'cat' => 'pallets-containers', 'featured' => true, 'stock' => 640, 'price' => 1450,
                'name' => 'พาเลทพลาสติก HDPE', 'en' => 'HDPE Plastic Pallet',
                'summary' => 'พาเลทพลาสติกแข็งแรง ทนสารเคมี ล้างทำความสะอาดง่าย ใช้ได้ทั้งคลังและส่งออก',
                'features' => ['รับน้ำหนักวางนิ่ง 4 ตัน', 'ทนสารเคมี', 'ไม่ต้องรมยา (ISPM 15)'],
                'specs' => [
                    ['label' => 'ขนาด (มม.)', 'value' => '1100 x 1100 x 150'],
                    ['label' => 'รับน้ำหนัก (วางนิ่ง/ยก)', 'value' => '4,000 / 1,000 กก.'],
                ],
            ],
            [
                'sku' => 'PK-BX-006', 'cat' => 'pallets-containers', 'stock' => 900, 'price' => 390,
                'name' => 'ลังพลาสติกพับได้', 'en' => 'Foldable Plastic Crate',
                'summary' => 'พับเก็บประหยัดพื้นที่ถึง 75% เมื่อไม่ใช้งาน เหมาะกับงานหมุนเวียนสินค้า',
                'features' => ['พับได้', 'ซ้อนได้', 'ใส่ฉลากได้'],
                'specs' => [['label' => 'ขนาด (มม.)', 'value' => '600 x 400 x 340']],
            ],
            [
                'sku' => 'MH-PT-001', 'cat' => 'pallet-trucks', 'featured' => true, 'stock' => 25, 'price' => 68000,
                'name' => 'รถลากพาเลทไฟฟ้า', 'en' => 'Electric Pallet Truck',
                'summary' => 'รถลากพาเลทขับเคลื่อนด้วยแบตเตอรี่ลิเธียม คล่องตัวในพื้นที่แคบ',
                'features' => ['แบตลิเธียมชาร์จเร็ว', 'รับน้ำหนัก 2 ตัน', 'ระบบเบรกอัตโนมัติ'],
                'specs' => [
                    ['label' => 'รับน้ำหนัก', 'value' => '2,000 กก.'],
                    ['label' => 'ความยาวงา', 'value' => '1,150 มม.'],
                    ['label' => 'แบตเตอรี่', 'value' => 'Li-ion 24V 30Ah'],
                ],
            ],
            [
                'sku' => 'MH-ST-002', 'cat' => 'pallet-trucks', 'stock' => 8,
                'name' => 'รถยกสแตกเกอร์กึ่งไฟฟ้า', 'en' => 'Semi-Electric Stacker',
                'summary' => 'ยกด้วยไฟฟ้า เข็นด้วยแรงคน เหมาะกับคลังสินค้าขนาดเล็กถึงกลาง',
                'features' => ['ยกสูง 3 ม.', 'ใช้งานง่าย', 'ดูแลรักษาต่ำ'],
                'specs' => [['label' => 'รับน้ำหนัก', 'value' => '1,000 กก.'], ['label' => 'ความสูงยก', 'value' => '3,000 มม.']],
            ],
            [
                'sku' => 'MH-CT-003', 'cat' => 'carts-dollies', 'featured' => true, 'stock' => 150, 'price' => 3200,
                'name' => 'รถเข็นอเนกประสงค์', 'en' => 'Utility Platform Cart',
                'summary' => 'รถเข็นพื้นเรียบ ล้อยางเงียบ ใช้ได้ทั้งในโรงงาน คลังสินค้า และสำนักงาน',
                'features' => ['ล้อยาง PU เงียบ', 'มือจับพับได้', 'รับน้ำหนัก 300 กก.'],
                'specs' => [['label' => 'ขนาดพื้น (ซม.)', 'value' => '90 x 60']],
            ],
            [
                'sku' => 'MH-CV-004', 'cat' => 'conveyors', 'stock' => 12,
                'name' => 'สายพานลำเลียงแบบลูกกลิ้ง', 'en' => 'Gravity Roller Conveyor',
                'summary' => 'ลำเลียงกล่องด้วยแรงโน้มถ่วง ไม่ใช้ไฟฟ้า ต่อขยายและปรับความสูงได้',
                'features' => ['ไม่ใช้ไฟฟ้า', 'ต่อขยายได้', 'ปรับความสูงได้'],
                'specs' => [['label' => 'ความกว้าง', 'value' => '400 / 500 / 600 มม.']],
            ],
            [
                'sku' => 'WH-RK-001', 'cat' => 'racking', 'featured' => true, 'stock' => 40,
                'name' => 'ชั้นวางพาเลท', 'en' => 'Selective Pallet Racking',
                'summary' => 'ระบบชั้นวางพาเลทมาตรฐาน เข้าถึงพาเลททุกตำแหน่ง ออกแบบตามน้ำหนักและพื้นที่จริง',
                'description' => "ทีมวิศวกรสำรวจหน้างาน คำนวณน้ำหนักและออกแบบ layout ให้เหมาะกับรถยกที่ใช้\n\nเหล็กคุณภาพสูง พ่นสีฝุ่นอบ พร้อมอุปกรณ์ป้องกันเสาและป้ายบอกพิกัดน้ำหนัก",
                'features' => ['ออกแบบตามหน้างาน', 'รับน้ำหนักสูง', 'ติดตั้งโดยทีมงาน', 'รับประกันโครงสร้าง'],
                'specs' => [
                    ['label' => 'รับน้ำหนักต่อชั้น', 'value' => 'สูงสุด 3,000 กก.'],
                    ['label' => 'ความสูงเสา', 'value' => '3 - 12 ม.'],
                ],
            ],
            [
                'sku' => 'WH-RK-002', 'cat' => 'racking', 'stock' => 220, 'price' => 2900,
                'name' => 'ชั้นวางของงานเบา', 'en' => 'Light Duty Shelving',
                'summary' => 'ชั้นวางแบบไม่ใช้น็อต ประกอบง่าย สำหรับอะไหล่และสินค้าชิ้นเล็ก',
                'features' => ['ไม่ใช้น็อต', 'ปรับระดับชั้นได้'],
                'specs' => [['label' => 'รับน้ำหนักต่อชั้น', 'value' => '150 กก.']],
            ],
            [
                'sku' => 'WH-DL-003', 'cat' => 'dock-equipment', 'featured' => true, 'stock' => 6,
                'name' => 'ดอกเลเวลเลอร์ไฮดรอลิก', 'en' => 'Hydraulic Dock Leveler',
                'summary' => 'ปรับระดับระหว่างชานชาลากับท้ายรถบรรทุก ให้รถยกขึ้นลงได้ปลอดภัย',
                'features' => ['ระบบไฮดรอลิก', 'รับน้ำหนัก 6 ตัน', 'ปุ่มหยุดฉุกเฉิน'],
                'specs' => [['label' => 'ขนาดแผ่น', 'value' => '2.0 x 2.5 ม.'], ['label' => 'รับน้ำหนัก', 'value' => '6,000 กก.']],
            ],
            [
                'sku' => 'WH-HS-004', 'cat' => 'industrial-doors', 'featured' => true, 'stock' => 4,
                'name' => 'ประตูม้วนความเร็วสูง', 'en' => 'High Speed Roll-up Door',
                'summary' => 'เปิดปิดเร็วสูงสุด 2 ม./วินาที ลดการสูญเสียความเย็นและฝุ่นเข้าพื้นที่ผลิต',
                'features' => ['เปิด-ปิดเร็ว', 'ม่าน PVC ซ่อมง่าย', 'เซนเซอร์นิรภัย'],
                'specs' => [['label' => 'ความเร็ว', 'value' => 'สูงสุด 2.0 ม./วินาที'], ['label' => 'ขนาดสูงสุด', 'value' => '5 x 5 ม.']],
            ],
            [
                'sku' => 'WH-SF-005', 'cat' => 'safety', 'stock' => 180, 'price' => 2450,
                'name' => 'เสากันชนเหล็ก', 'en' => 'Steel Safety Bollard',
                'summary' => 'ป้องกันรถยกชนอาคาร ชั้นวาง และเครื่องจักร พร้อมแถบสะท้อนแสง',
                'features' => ['ทาสีเหลืองสะท้อนแสง', 'ยึดพื้นด้วยพุก'],
                'specs' => [['label' => 'ขนาด', 'value' => 'Ø114 x 1,000 มม.']],
            ],
            [
                'sku' => 'HO-HC-001', 'cat' => 'housekeeping', 'featured' => true, 'stock' => 60, 'price' => 18900,
                'name' => 'รถเข็นแม่บ้านโรงแรม', 'en' => 'Housekeeping Cart',
                'summary' => 'รถเข็นแม่บ้านพร้อมช่องเก็บผ้าและอุปกรณ์ ล้อเงียบ เหมาะกับโถงทางเดินโรงแรม',
                'features' => ['ล้อเงียบ', 'ถุงผ้าใบใหญ่', 'มีฝาปิดล็อกได้'],
                'specs' => [['label' => 'ขนาด (ซม.)', 'value' => '150 x 55 x 130']],
            ],
            [
                'sku' => 'HO-WB-002', 'cat' => 'waste-management', 'stock' => 320, 'price' => 2650,
                'name' => 'ถังขยะพลาสติกมีล้อ', 'en' => 'Wheeled Waste Container',
                'summary' => 'ถังขยะ 120 ลิตร ล้อยาง ฝาปิดสนิท ทนแดดทนฝน',
                'features' => ['ทน UV', 'ฝาปิดสนิท', 'ล้อยางตัน'],
                'specs' => [['label' => 'ความจุ', 'value' => '120 / 240 ลิตร']],
            ],
        ];
    }
}
