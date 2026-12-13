<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        // สิทธิ์เช็กแล้วด้วย middleware permission:products.manage
        return true;
    }

    /** สร้าง slug อัตโนมัติจากชื่ออังกฤษหรือ SKU (ชื่อไทยแปลงเป็น slug ไม่ได้) */
    protected function prepareForValidation(): void
    {
        if (! filled($this->input('slug'))) {
            $source = $this->input('name_en') ?: $this->input('sku');
            $this->merge(['slug' => Str::slug((string) $source)]);
        }
    }

    public function rules(): array
    {
        $productId = $this->route('product')?->id;

        return [
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'sku' => ['required', 'string', 'max:50', Rule::unique('products', 'sku')->ignore($productId)],
            'name' => ['required', 'string', 'max:255'],
            'name_en' => ['nullable', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('products', 'slug')->ignore($productId)],
            'summary' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string', 'max:10000'],
            'features' => ['nullable', 'array', 'max:12'],
            'features.*' => ['string', 'max:120'],
            'specs' => ['nullable', 'array', 'max:30'],
            'specs.*.label' => ['required', 'string', 'max:120'],
            'specs.*.value' => ['required', 'string', 'max:255'],
            // รับทั้ง URL เต็ม และ path บนเว็บเดียวกัน เช่น /images/products/x.jpg
            'image_url' => ['nullable', 'string', 'max:255', 'regex:#^(https?://|/(?!/))#'],
            'image_credit' => ['nullable', 'string', 'max:255'],
            'image_source' => ['nullable', 'url', 'max:255'],
            'gallery' => ['nullable', 'array', 'max:10'],
            'gallery.*' => ['url', 'max:255'],
            'price' => ['nullable', 'numeric', 'min:0'],
            'stock_qty' => ['nullable', 'numeric', 'min:0'],
            'is_featured' => ['boolean'],
            'is_active' => ['boolean'],
        ];
    }
}
