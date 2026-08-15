<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Loan;
use App\Models\Material;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1 administrateur fixe (identifiants connus)
        $admin = User::create([
            'name'     => 'Administrateur',
            'email'    => 'admin@gestion-prets.com',
            'password' => Hash::make('Admin@1234'),
            'role'     => 'admin',
            'status'   => 'active',
        ]);

        // 10 employés
        $employees = User::factory(10)->create();

        // 5 catégories
        $categories = Category::factory(5)->create();

        // 30 matériels répartis sur les catégories
        $materials = collect();
        foreach ($categories as $category) {
            $batch = Material::factory(6)->create(['category_id' => $category->id]);
            $materials = $materials->merge($batch);
        }

        // Matériels disponibles pour les emprunts
        $availableMaterials = $materials->where('status', 'available')
                                        ->where('available_quantity', '>', 0)
                                        ->values();

        if ($availableMaterials->count() > 0) {
            // Emprunts en cours
            foreach ($employees->take(5) as $index => $employee) {
                $material = $availableMaterials->get($index);
                if ($material && $material->isBorrowable()) {
                    Loan::create([
                        'user_id'              => $employee->id,
                        'material_id'          => $material->id,
                        'loan_date'            => now()->subDays(rand(5, 20)),
                        'expected_return_date' => now()->addDays(rand(5, 15)),
                        'status'               => 'ongoing',
                    ]);
                    $material->decrementStock();
                }
            }

            // Emprunts retournés
            foreach ($employees->take(8) as $index => $employee) {
                $material = $availableMaterials->get($index + 5);
                if ($material) {
                    $loanDate = now()->subDays(rand(30, 60));
                    Loan::create([
                        'user_id'              => $employee->id,
                        'material_id'          => $material->id,
                        'loan_date'            => $loanDate,
                        'expected_return_date' => $loanDate->copy()->addDays(14),
                        'actual_return_date'   => $loanDate->copy()->addDays(rand(5, 14)),
                        'status'               => 'returned',
                    ]);
                }
            }
        }

        $this->command->info('✅ Base de données initialisée avec succès !');
        $this->command->info('👤 Admin : admin@gestion-prets.com / Admin@1234');
    }
}