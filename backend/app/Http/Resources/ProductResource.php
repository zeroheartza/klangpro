<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'sku' => $this->sku,
            'name' => $this->name,
            'name_en' => $this->name_en,
            'slug' => $this->slug,
            'summary' => $this->summary,
            'description' => $this->description,
            'features' => $this->features ?? [],
            'specs' => $this->specs ?? [],
            'image_url' => $this->image_url,
            'image_credit' => $this->image_credit,
            'image_source' => $this->image_source,
            'gallery' => $this->gallery ?? [],
            'price' => $this->price !== null ? (float) $this->price : null,
            'stock_qty' => (float) $this->stock_qty,
            'is_featured' => $this->is_featured,
            'is_active' => $this->is_active,
            'category' => $this->whenLoaded('category', fn () => $this->category ? [
                'id' => $this->category->id,
                'name' => $this->category->name,
                'slug' => $this->category->slug,
                // หมวดแม่ (ใช้ทำ breadcrumb และแท็บกรองหน้าแรก)
                'parent' => $this->category->relationLoaded('parent') && $this->category->parent ? [
                    'id' => $this->category->parent->id,
                    'name' => $this->category->parent->name,
                    'slug' => $this->category->parent->slug,
                ] : null,
            ] : null),
            'sap_updated_at' => $this->sap_updated_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
