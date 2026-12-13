<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('parent_id')->nullable()->constrained('categories')->nullOnDelete();
            $table->string('name');
            $table->string('name_en')->nullable();
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('icon', 50)->nullable();
            // map กับ OITB.ItmsGrpCod ของ SAP B1 เพื่อให้ sync จัดหมวดได้
            $table->integer('sap_group_code')->nullable()->unique();
            $table->unsignedSmallInteger('sort')->default(0);
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->string('sku', 50)->unique();          // = OITM.ItemCode (key สำหรับ upsert)
            $table->string('name');
            $table->string('name_en')->nullable();
            $table->string('slug')->unique();
            $table->string('summary', 500)->nullable();
            $table->text('description')->nullable();
            $table->json('features')->nullable();          // ["กันชื้น", "..."]
            $table->json('specs')->nullable();             // [{"label": "ขนาด", "value": "..."}]
            $table->string('image_url')->nullable();
            $table->json('gallery')->nullable();
            $table->decimal('price', 12, 2)->nullable();
            $table->decimal('stock_qty', 14, 3)->default(0);
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_active')->default(true);
            $table->dateTime('sap_updated_at')->nullable();
            $table->timestamps();

            // หน้าแรกกรอง is_active + is_featured บ่อยที่สุด
            $table->index(['is_active', 'is_featured']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
        Schema::dropIfExists('categories');
    }
};
