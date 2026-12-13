<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Subscriber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SubscriberController extends Controller
{
    /** POST /api/subscribers: สมัครรับข่าวสาร (สมัครซ้ำได้ ไม่ error = idempotent) */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email', 'max:255']], [
            'email.required' => 'กรุณากรอกอีเมล',
            'email.email' => 'รูปแบบอีเมลไม่ถูกต้อง',
        ]);

        $subscriber = Subscriber::firstOrCreate(['email' => strtolower($data['email'])]);

        return response()->json(
            ['message' => 'สมัครรับข่าวสารเรียบร้อย ขอบคุณครับ'],
            $subscriber->wasRecentlyCreated ? 201 : 200
        );
    }
}
