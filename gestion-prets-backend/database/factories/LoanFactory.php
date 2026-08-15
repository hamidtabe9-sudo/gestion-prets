<?php

namespace Database\Factories;

use App\Models\Material;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class LoanFactory extends Factory
{
    public function definition(): array
    {
        $loanDate = fake()->dateTimeBetween('-3 months', 'now');

        return [
            'user_id'              => User::factory(),
            'material_id'          => Material::factory()->available(),
            'loan_date'            => $loanDate,
            'expected_return_date' => fake()->dateTimeBetween($loanDate, '+1 month'),
            'actual_return_date'   => null,
            'status'               => 'ongoing',
        ];
    }

    public function returned(): static
    {
        return $this->state(function (array $attributes) {
            $returnDate = fake()->dateTimeBetween($attributes['loan_date'], 'now');
            return [
                'status'             => 'returned',
                'actual_return_date' => $returnDate,
            ];
        });
    }
}