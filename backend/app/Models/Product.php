<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * ฟิลด์ที่ SAP เป็นเจ้าของ (Python sync เขียนทับ): sku, name, name_en, stock_qty, is_active, sap_updated_at
 * ฟิลด์ที่เว็บเป็นเจ้าของ (แก้ในหน้า admin): slug, summary, description, features, specs, รูป, is_featured, category_id
 */
class Product extends Model
{
    protected $fillable = [
        'category_id', 'sku', 'name', 'name_en', 'slug', 'summary', 'description',
        'features', 'specs', 'image_url', 'image_credit', 'image_source', 'gallery', 'price', 'stock_qty',
        'is_featured', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'features' => 'array',
            'specs' => 'array',
            'gallery' => 'array',
            'price' => 'decimal:2',
            'stock_qty' => 'decimal:3',
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
            'sap_updated_at' => 'datetime',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function inquiries(): HasMany
    {
        return $this->hasMany(Inquiry::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        if (! filled($term)) {
            return $query;
        }

        $like = '%'.addcslashes($term, '%_\\').'%';

        return $query->where(fn (Builder $q) => $q
            ->where('name', 'like', $like)
            ->orWhere('name_en', 'like', $like)
            ->orWhere('sku', 'like', $like));
    }
}
