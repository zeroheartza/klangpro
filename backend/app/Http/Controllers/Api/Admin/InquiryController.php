<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\InquiryResource;
use App\Models\Inquiry;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class InquiryController extends Controller
{
    /** GET /api/admin/inquiries?status=new&page= */
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate(['status' => ['nullable', Rule::in(Inquiry::STATUSES)]]);

        $inquiries = Inquiry::query()
            ->with('product')
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->input('status')))
            ->latest()
            ->paginate(20)
            ->withQueryString();

        return InquiryResource::collection($inquiries);
    }

    /** PATCH /api/admin/inquiries/{id} { status } */
    public function update(Request $request, Inquiry $inquiry): InquiryResource
    {
        $data = $request->validate(['status' => ['required', Rule::in(Inquiry::STATUSES)]]);

        $inquiry->update($data);

        return new InquiryResource($inquiry->load('product'));
    }
}
