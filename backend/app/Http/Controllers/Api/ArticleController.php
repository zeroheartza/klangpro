<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ArticleResource;
use App\Models\Article;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ArticleController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $articles = Article::published()
            ->latest('published_at')
            ->paginate(min($request->integer('per_page', 9), 30))
            ->withQueryString();

        return ArticleResource::collection($articles);
    }

    public function show(string $slug): ArticleResource
    {
        return new ArticleResource(Article::published()->where('slug', $slug)->firstOrFail());
    }
}
