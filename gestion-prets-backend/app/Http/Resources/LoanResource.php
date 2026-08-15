<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LoanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                   => $this->id,
            'status'               => $this->status,
            'loan_date'            => $this->loan_date?->toDateString(),
            'expected_return_date' => $this->expected_return_date?->toDateString(),
            'actual_return_date'   => $this->actual_return_date?->toDateString(),
            'is_returned'          => $this->isReturned(),
            'user'                 => new UserResource($this->whenLoaded('user')),
            'material'             => new MaterialResource($this->whenLoaded('material')),
            'created_at'           => $this->created_at?->toDateTimeString(),
            'updated_at'           => $this->updated_at?->toDateTimeString(),
        ];
    }
}