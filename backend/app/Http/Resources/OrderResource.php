<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'doc_entry' => $this->doc_entry,
            'doc_num' => $this->doc_num,
            'card_code' => $this->card_code,
            'card_name' => $this->card_name,
            'doc_date' => $this->doc_date?->toDateString(),
            'doc_due_date' => $this->doc_due_date?->toDateString(),
            'doc_total' => (float) $this->doc_total,
            'currency' => $this->currency,
            'status' => $this->status,
            'lines_count' => $this->whenCounted('lines'),
            'lines' => $this->whenLoaded('lines', fn () => $this->lines->map(fn ($line) => [
                'line_num' => $line->line_num,
                'item_code' => $line->item_code,
                'description' => $line->description,
                'quantity' => (float) $line->quantity,
                'price' => (float) $line->price,
                'line_total' => (float) $line->line_total,
            ])),
            'synced_at' => $this->synced_at?->toIso8601String(),
        ];
    }
}
