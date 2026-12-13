<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Inquiry;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /** GET /api/admin/stats: ตัวเลขสรุปบน dashboard (ทุก role ที่ login ดูได้) */
    public function __invoke(): JsonResponse
    {
        $monthStart = now()->startOfMonth()->toDateString();

        return response()->json([
            'data' => [
                'products_total' => Product::count(),
                'products_active' => Product::where('is_active', true)->count(),
                'inquiries_new' => Inquiry::where('status', 'new')->count(),
                'orders_open' => Order::where('status', 'open')->count(),
                'orders_month_total' => (float) Order::where('status', '!=', 'cancelled')
                    ->where('doc_date', '>=', $monthStart)
                    ->sum('doc_total'),
                'sync' => DB::table('sync_state')->orderBy('job')->get(),
            ],
        ]);
    }
}
