<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'type' => ['required', Rule::in(['company', 'individual'])],
            'company_name' => ['required_if:type,company', 'nullable', 'string', 'max:255'],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30', 'regex:/^[0-9+\-\s()]+$/'],
            'message' => ['required', 'string', 'max:2000'],
            'product_id' => ['nullable', 'integer', 'exists:products,id'],
        ];
    }

    public function attributes(): array
    {
        return [
            'company_name' => 'ชื่อบริษัท',
            'name' => 'ชื่อ',
            'email' => 'อีเมล',
            'phone' => 'เบอร์โทร',
            'message' => 'รายละเอียด',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => 'กรุณากรอก:attribute',
            'required_if' => 'กรุณากรอก:attribute',
            'email' => 'รูปแบบอีเมลไม่ถูกต้อง',
            'phone.regex' => 'เบอร์โทรใช้ได้เฉพาะตัวเลขและเครื่องหมาย + - ( )',
            'max' => ':attribute ยาวเกินไป',
        ];
    }
}
