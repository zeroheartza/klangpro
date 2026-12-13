<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreInquiryRequest;
use App\Http\Resources\InquiryResource;
use App\Models\Inquiry;
use Illuminate\Http\JsonResponse;

class InquiryController extends Controller
{
    /** POST /api/inquiries: ฟอร์มติดต่อ / สอบถามสินค้า */
    public function store(StoreInquiryRequest $request): JsonResponse
    {
        $data = $request->validated();

        if ($data['type'] === 'individual') {
            $data['company_name'] = null;
        }

        $inquiry = Inquiry::create($data);

        return response()->json([
            'message' => 'ได้รับข้อความแล้ว ทีมงานจะติดต่อกลับภายใน 1 วันทำการ',
            'data' => new InquiryResource($inquiry),
        ], 201);
    }
}
