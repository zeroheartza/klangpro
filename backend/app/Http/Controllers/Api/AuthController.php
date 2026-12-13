<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use PHPOpenSourceSaver\JWTAuth\Exceptions\JWTException;

class AuthController extends Controller
{
    /** POST /api/auth/login → access token (JWT) */
    public function login(LoginRequest $request): JsonResponse
    {
        $token = auth('api')->attempt($request->validated());

        if (! $token) {
            return response()->json(['message' => 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'], 401);
        }

        return $this->respondWithToken($token);
    }

    /** GET /api/auth/me */
    public function me(): UserResource
    {
        return new UserResource(auth('api')->user());
    }

    /**
     * POST /api/auth/refresh: ส่ง token เดิม (หมดอายุแล้วได้ ถ้ายังอยู่ใน refresh_ttl)
     * ได้ token ใหม่กลับไป และ token เดิมถูก blacklist
     */
    public function refresh(): JsonResponse
    {
        try {
            $token = auth('api')->refresh();
        } catch (JWTException) {
            return response()->json(['message' => 'Session หมดอายุ กรุณาเข้าสู่ระบบใหม่'], 401);
        }

        return $this->respondWithToken($token);
    }

    /** POST /api/auth/logout: blacklist token ปัจจุบัน */
    public function logout(): JsonResponse
    {
        auth('api')->logout();

        return response()->json(['message' => 'ออกจากระบบแล้ว']);
    }

    private function respondWithToken(string $token): JsonResponse
    {
        $user = auth('api')->setToken($token)->user();

        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => auth('api')->factory()->getTTL() * 60,
            'user' => new UserResource($user),
        ]);
    }
}
