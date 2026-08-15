<?php

namespace App\Http\Requests\Material;

use Illuminate\Foundation\Http\FormRequest;

class StoreMaterialRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'category_id'        => 'required|uuid|exists:categories,id',
            'name'               => 'required|string|max:255',
            'description'        => 'nullable|string',
            'serial_number'      => 'required|string|unique:materials,serial_number',
            'available_quantity' => 'required|integer|min:0',
            'status'             => 'required|in:available,maintenance,out_of_service',
        ];
    }
}