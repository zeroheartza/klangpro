<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ArticleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'excerpt' => $this->excerpt,
            // body ส่งเฉพาะหน้าอ่านบทความ ไม่ส่งในหน้ารายการ
            'body' => $this->when($request->route('slug') !== null, $this->body),
            'cover_url' => $this->cover_url,
            'author' => $this->author,
            'published_at' => $this->published_at?->toIso8601String(),
        ];
    }
}
