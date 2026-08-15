<?php

namespace App\Http\Requests\Material;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMaterialRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $materialId = $this->route('material')->id;

        return [
            'category_id'        => 'sometimes|uuid|exists:categories,id',
            'name'               => 'sometimes|string|max:255',
            'description'        => 'nullable|string',
            'serial_number'      => "sometimes|string|unique:materials,serial_number,{$materialId}",
            'available_quantity' => 'sometimes|integer|min:0',
            'status'             => 'sometimes|in:available,maintenance,out_of_service',
        ];
    }
}