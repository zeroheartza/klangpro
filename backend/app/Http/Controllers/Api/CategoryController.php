<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoryController extends Controller
{
    /** GET /api/categories: หมวดหลักพร้อมหมวดย่อย (ใช้ทำ mega menu) */
    public function index(): AnonymousResourceCollection
    {
        $categories = Category::query()
            ->whereNull('parent_id')
            ->with(['children' => fn ($q) => $q->withCount(['products' => fn ($p) => $p->active()])])
            ->orderBy('sort')
            ->get();

        return CategoryResource::collection($categories);
    }
}
