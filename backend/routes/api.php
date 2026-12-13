<?php

use App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Api\ArticleController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\InquiryController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\SubscriberController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public API (หน้าเว็บสาธารณะ)
|--------------------------------------------------------------------------
*/
Route::get('/', fn () => ['name' => 'KlangPro API', 'version' => 'v1']);

Route::get('categories', [CategoryController::class, 'index']);
Route::get('products', [ProductController::class, 'index']);
Route::get('products/{slug}', [ProductController::class, 'show']);
Route::get('articles', [ArticleController::class, 'index']);
Route::get('articles/{slug}', [ArticleController::class, 'show']);

Route::middleware('throttle:5,1')->group(function () {
    Route::post('inquiries', [InquiryController::class, 'store']);
    Route::post('subscribers', [SubscriberController::class, 'store']);
});

/*
|--------------------------------------------------------------------------
| Auth (JWT)
|--------------------------------------------------------------------------
| refresh อยู่นอก auth:api เพราะต้องรับ token ที่หมดอายุแล้ว (ภายใน refresh_ttl)
*/
Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::post('refresh', [AuthController::class, 'refresh']);

    Route::middleware('auth:api')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });
});

/*
|--------------------------------------------------------------------------
| Admin API (ต้อง login + มีสิทธิ์ตาม RBAC)
|--------------------------------------------------------------------------
*/
Route::prefix('admin')->middleware('auth:api')->group(function () {
    Route::get('stats', Admin\DashboardController::class);

    Route::middleware('permission:products.manage')->group(function () {
        Route::apiResource('products', Admin\ProductController::class);
    });

    Route::get('inquiries', [Admin\InquiryController::class, 'index'])
        ->middleware('permission:inquiries.view');
    Route::patch('inquiries/{inquiry}', [Admin\InquiryController::class, 'update'])
        ->middleware('permission:inquiries.update');

    Route::middleware('permission:orders.view')->group(function () {
        Route::get('orders', [Admin\OrderController::class, 'index']);
        Route::get('orders/{order}', [Admin\OrderController::class, 'show']);
    });
});
