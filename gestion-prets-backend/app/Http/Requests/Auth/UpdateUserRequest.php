<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $userId = $this->route('user')->id;

        return [
            'name'     => 'sometimes|string|max:255',
            'email'    => "sometimes|email|unique:users,email,{$userId}",
            'password' => ['sometimes', 'confirmed', Password::min(8)],
            'role'     => 'sometimes|in:admin,employee',
            'status'   => 'sometimes|in:active,inactive',
        ];
    }
}