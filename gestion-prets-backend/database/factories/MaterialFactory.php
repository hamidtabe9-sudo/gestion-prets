<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

class MaterialFactory extends Factory
{
    public function definition(): array
    {
        $materials = [
            'Dell Latitude 5540', 'HP EliteBook 840 G10', 'MacBook Pro M3',
            'Lenovo ThinkPad X1', 'ASUS ZenBook 14', 'Acer Aspire 5',
            'Ecran Dell 27', 'Ecran Samsung 24', 'Ecran LG UltraWide',
            'Clavier Logitech MX', 'Souris sans fil HP', 'Casque Jabra Evolve',
            'Switch Cisco 24 ports', 'Routeur Netgear', 'Imprimante HP LaserJet',
            'Projecteur Epson', 'Tablette iPad Air', 'iPhone 15 Pro',
            'Serveur Dell PowerEdge', 'NAS Synology',
        ];

        return [
            'category_id'        => Category::factory(),
            'name'               => fake()->randomElement($materials),
            'description'        => fake()->sentence(),
            'serial_number'      => strtoupper(fake()->unique()->bothify('??-####-????')),
            'available_quantity' => fake()->numberBetween(0, 10),
            'status'             => fake()->randomElement(['available', 'available', 'available', 'maintenance', 'out_of_service']),
        ];
    }

    public function available(): static
    {
        return $this->state([
            'status'             => 'available',
            'available_quantity' => fake()->numberBetween(1, 5),
        ]);
    }

    public function maintenance(): static
    {
        return $this->state(['status' => 'maintenance']);
    }
}