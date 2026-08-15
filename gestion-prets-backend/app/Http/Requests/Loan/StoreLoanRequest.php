<?php

namespace App\Http\Requests\Loan;

use Illuminate\Foundation\Http\FormRequest;

class StoreLoanRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'user_id'              => 'sometimes|uuid|exists:users,id',
            'material_id'          => 'required|uuid|exists:materials,id',
            'loan_date'            => 'required|date|after_or_equal:today',
            'expected_return_date' => 'required|date|after:loan_date',
        ];
    }

    public function messages(): array
    {
        return [
            'material_id.required'          => 'Le matériel est obligatoire.',
            'loan_date.required'            => 'La date d\'emprunt est obligatoire.',
            'loan_date.after_or_equal'      => 'La date d\'emprunt ne peut pas être dans le passé.',
            'expected_return_date.required' => 'La date de retour prévue est obligatoire.',
            'expected_return_date.after'    => 'La date de retour doit être après la date d\'emprunt.',
        ];
    }
}