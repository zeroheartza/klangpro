<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Inquiry extends Model
{
    public const STATUSES = ['new', 'contacted', 'closed'];

    protected $fillable = ['type', 'company_name', 'name', 'email', 'phone', 'message', 'product_id', 'status'];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
