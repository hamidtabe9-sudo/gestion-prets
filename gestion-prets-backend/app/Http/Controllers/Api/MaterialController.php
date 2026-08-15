<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Material extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'category_id',
        'name',
        'description',
        'serial_number',
        'available_quantity',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'available_quantity' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function loans(): HasMany
    {
        return $this->hasMany(Loan::class);
    }

    public function isAvailable(): bool
    {
        return $this->status === 'available' && $this->available_quantity > 0;
    }

    public function isBorrowable(): bool
    {
        if ($this->status === 'maintenance') return false;
        if ($this->status === 'out_of_service') return false;
        if ($this->available_quantity <= 0) return false;
        return true;
    }

    public function decrementStock(): void
    {
        $this->decrement('available_quantity');
    }

    public function incrementStock(): void
    {
        $this->increment('available_quantity');
    }
}