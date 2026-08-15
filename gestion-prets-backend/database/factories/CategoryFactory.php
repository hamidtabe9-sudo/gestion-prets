<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class CategoryFactory extends Factory
{
    public function definition(): array
    {
        $categories = [
            'Ordinateurs portables'   => 'Laptops et ultrabooks pour les employés',
            'Ordinateurs fixes'       => 'Postes de travail de bureau',
            'Écrans et moniteurs'     => 'Écrans de différentes tailles et résolutions',
            'Périphériques'           => 'Claviers, souris, casques audio',
            'Matériel réseau'         => 'Switches, routeurs, câbles réseau',
            'Imprimantes'             => 'Imprimantes laser et jet d\'encre',
            'Projecteurs'             => 'Vidéoprojecteurs pour salles de réunion',
            'Tablettes'               => 'Tablettes numériques et liseuses',
            'Téléphones'              => 'Téléphones fixes et mobiles',
            'Serveurs'                => 'Serveurs et équipements datacenter',
        ];

        $name = fake()->unique()->randomElement(array_keys($categories));

        return [
            'name'        => $name,
            'description' => $categories[$name],
        ];
    }
}