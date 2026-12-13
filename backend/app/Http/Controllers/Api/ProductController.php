<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductController extends Controller
{
    /**
     * GET /api/products?category=packing&q=pallet&featured=1&page=1&per_page=12
     * ตอบเป็น { data: [...], links: {...}, meta: { current_page, last_page, total, ... } }
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'category' => ['nullable', 'string', 'max:100'],
            'q' => ['nullable', 'string', 'max:100'],
            'featured' => ['nullable', 'boolean'],
            'per_page' => ['nullable', 'integer', 'between:1,48'],
            'sort' => ['nullable', 'in:latest,name'],
        ]);

        $query = Product::query()
            ->active()
            ->with('category.parent')
            ->search($request->string('q')->toString());

        if ($request->filled('category')) {
            $category = Category::where('slug', $request->input('category'))->firstOrFail();
            $query->whereIn('category_id', $category->selfAndChildIds());
        }

        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        $request->input('sort') === 'name'
            ? $query->orderBy('name')
            : $query->latest('id');

        return ProductResource::collection(
            $query->paginate($request->integer('per_page', 12))->withQueryString()
        );
    }

    /** GET /api/products/{slug} */
    public function show(string $slug): ProductResource
    {
        $product = Product::query()
            ->active()
            ->with('category.parent')
            ->where('slug', $slug)
            ->firstOrFail();

        return new ProductResource($product);
    }
}
