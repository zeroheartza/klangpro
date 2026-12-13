<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

/**
 * ใส่รูปสินค้า (ไฟล์อยู่ที่ frontend/public/images/products) พร้อมเครดิตผู้ถ่ายและไลเซนส์
 * รูปทั้งหมดมาจาก Wikimedia Commons เฉพาะไลเซนส์ที่ใช้เชิงพาณิชย์ได้ (CC0 / Public domain / CC BY / CC BY-SA)
 * ไม่เขียนทับสินค้าที่ทีมเว็บเปลี่ยนรูปเองแล้ว
 */
class ProductImageSeeder extends Seeder
{
    public function run(): void
    {
        $images = require __DIR__.'/data/product_images.php';

        foreach ($images as $slug => [$url, $credit, $source]) {
            Product::where('slug', $slug)
                ->where(fn ($q) => $q->whereNull('image_url')->orWhere('image_url', $url))
                ->update(['image_url' => $url, 'image_credit' => $credit, 'image_source' => $source]);
        }
    }
}
