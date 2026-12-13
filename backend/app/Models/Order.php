<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Sales Order ที่ sync มาจาก SAP B1 (ORDR = หัวเอกสาร, RDR1 = รายการ)
 * อ่านอย่างเดียวในเว็บ: การสร้าง/แก้ไขต้องส่งผ่าน SAP Service Layer
 */
class Order extends Model
{
    protected $fillable = [
        'doc_entry', 'doc_num', 'card_code', 'card_name', 'doc_date', 'doc_due_date',
        'doc_total', 'currency', 'status', 'sap_updated_at', 'synced_at',
    ];

    protected function casts(): array
    {
        return [
            'doc_date' => 'date',
            'doc_due_date' => 'date',
            'doc_total' => 'decimal:2',
            'sap_updated_at' => 'datetime',
            'synced_at' => 'datetime',
        ];
    }

    public function lines(): HasMany
    {
        return $this->hasMany(OrderLine::class)->orderBy('line_num');
    }

    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        if (! filled($term)) {
            return $query;
        }

        $like = '%'.addcslashes($term, '%_\\').'%';

        return $query->where(fn (Builder $q) => $q
            ->where('doc_num', 'like', $like)
            ->orWhere('card_code', 'like', $like)
            ->orWhere('card_name', 'like', $like));
    }
}
