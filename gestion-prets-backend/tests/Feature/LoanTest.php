<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Loan;
use App\Models\Material;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoanTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $employee;
    private Material $material;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin    = User::factory()->admin()->create();
        $this->employee = User::factory()->create();
        $category       = Category::factory()->create();
        $this->material = Material::factory()->available()->create(['category_id' => $category->id]);
    }

    public function test_employee_can_create_loan(): void
    {
        $this->actingAs($this->employee)
             ->postJson('/api/loans', [
                 'material_id'          => $this->material->id,
                 'loan_date'            => now()->toDateString(),
                 'expected_return_date' => now()->addDays(7)->toDateString(),
             ])
             ->assertCreated()
             ->assertJsonPath('data.status', 'ongoing');
    }

    public function test_stock_decrements_when_loan_is_created(): void
    {
        $initialQty = $this->material->available_quantity;

        $this->actingAs($this->employee)
             ->postJson('/api/loans', [
                 'material_id'          => $this->material->id,
                 'loan_date'            => now()->toDateString(),
                 'expected_return_date' => now()->addDays(7)->toDateString(),
             ])
             ->assertCreated();

        $this->assertEquals($initialQty - 1, $this->material->fresh()->available_quantity);
    }

    public function test_cannot_borrow_material_in_maintenance(): void
    {
        $this->material->update(['status' => 'maintenance']);

        $this->actingAs($this->employee)
             ->postJson('/api/loans', [
                 'material_id'          => $this->material->id,
                 'loan_date'            => now()->toDateString(),
                 'expected_return_date' => now()->addDays(7)->toDateString(),
             ])
             ->assertUnprocessable();
    }

    public function test_cannot_borrow_out_of_service_material(): void
    {
        $this->material->update(['status' => 'out_of_service']);

        $this->actingAs($this->employee)
             ->postJson('/api/loans', [
                 'material_id'          => $this->material->id,
                 'loan_date'            => now()->toDateString(),
                 'expected_return_date' => now()->addDays(7)->toDateString(),
             ])
             ->assertUnprocessable();
    }

    public function test_cannot_borrow_material_out_of_stock(): void
    {
        $this->material->update(['available_quantity' => 0]);

        $this->actingAs($this->employee)
             ->postJson('/api/loans', [
                 'material_id'          => $this->material->id,
                 'loan_date'            => now()->toDateString(),
                 'expected_return_date' => now()->addDays(7)->toDateString(),
             ])
             ->assertUnprocessable();
    }

    public function test_loan_can_be_returned(): void
    {
        $loan = Loan::factory()->create([
            'user_id'     => $this->employee->id,
            'material_id' => $this->material->id,
        ]);

        $this->actingAs($this->admin)
             ->patchJson("/api/loans/{$loan->id}/return")
             ->assertOk()
             ->assertJsonPath('data.status', 'returned')
             ->assertJsonPath('data.is_returned', true);
    }

    public function test_stock_increments_when_material_is_returned(): void
    {
        $initialQty = $this->material->available_quantity;

        $loan = Loan::factory()->create([
            'user_id'     => $this->employee->id,
            'material_id' => $this->material->id,
        ]);

        $this->actingAs($this->admin)
             ->patchJson("/api/loans/{$loan->id}/return")
             ->assertOk();

        $this->assertEquals($initialQty + 1, $this->material->fresh()->available_quantity);
    }

    public function test_already_returned_loan_cannot_be_returned_again(): void
    {
        $loan = Loan::factory()->returned()->create([
            'user_id'     => $this->employee->id,
            'material_id' => $this->material->id,
        ]);

        $this->actingAs($this->admin)
             ->patchJson("/api/loans/{$loan->id}/return")
             ->assertConflict();
    }

    public function test_employee_only_sees_own_loans(): void
    {
        $otherEmployee = User::factory()->create();

        Loan::factory()->create(['user_id' => $this->employee->id, 'material_id' => $this->material->id]);
        Loan::factory()->create(['user_id' => $otherEmployee->id, 'material_id' => $this->material->id]);

        $response = $this->actingAs($this->employee)
                         ->getJson('/api/loans')
                         ->assertOk();

        $this->assertCount(1, $response->json('data'));
    }
}