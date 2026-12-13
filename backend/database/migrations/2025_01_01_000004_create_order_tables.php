<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // หัวเอกสาร Sales Order จาก SAP B1 (ORDR)
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('doc_entry')->unique();   // ORDR.DocEntry: internal key ใช้ upsert
            $table->unsignedInteger('doc_num')->index();      // ORDR.DocNum: เลขที่ผู้ใช้เห็น
            $table->string('card_code', 50)->index();         // OCRD.CardCode
            $table->string('card_name');
            $table->date('doc_date')->index();
            $table->date('doc_due_date')->nullable();
            $table->decimal('doc_total', 14, 2);
            $table->string('currency', 3)->default('THB');
            $table->enum('status', ['open', 'closed', 'cancelled'])->default('open')->index();
            $table->dateTime('sap_updated_at')->nullable();
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();
        });

        // รายการสินค้าในเอกสาร (RDR1)
        Schema::create('order_lines', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('line_num');              // RDR1.LineNum
            $table->string('item_code', 50)->index();
            $table->string('description');
            $table->decimal('quantity', 14, 3);
            $table->decimal('price', 14, 4);
            $table->decimal('line_total', 14, 2);
            $table->timestamps();

            // key ของ upsert รายการ: รันซ้ำก็ไม่เกิดแถวซ้ำ
            $table->unique(['order_id', 'line_num']);
        });

        // เก็บ watermark ของ incremental sync แยกตาม job
        Schema::create('sync_state', function (Blueprint $table) {
            $table->string('job', 50)->primary();
            $table->dateTime('last_sync_at')->nullable();
            $table->string('last_status', 20)->nullable();
            $table->text('last_message')->nullable();
            $table->timestamp('updated_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sync_state');
        Schema::dropIfExists('order_lines');
        Schema::dropIfExists('orders');
    }
};
