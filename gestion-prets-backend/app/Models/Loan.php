<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Loan extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'user_id',
        'material_id',
        'loan_date',
        'expected_return_date',
        'actual_return_date',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'loan_date'            => 'date',
            'expected_return_date' => 'date',
            'actual_return_date'   => 'date',
        ];
    }

    // Relations
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function material(): BelongsTo
    {
        return $this->belongsTo(Material::class);
    }

    // Helpers
    public function isOngoing(): bool
    {
        return $this->status === 'ongoing';
    }

    public function isReturned(): bool
    {
        return $this->status === 'returned';
    }

    public function markAsReturned(): void
    {
        $this->update([
            'status'             => 'returned',
            'actual_return_date' => now()->toDateString(),
        ]);
    }
}