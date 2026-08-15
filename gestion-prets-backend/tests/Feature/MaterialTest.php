<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Material;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MaterialTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $employee;
    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin    = User::factory()->admin()->create();
        $this->employee = User::factory()->create();
        $this->category = Category::factory()->create();
    }

    public function test_admin_can_create_material(): void
    {
        $payload = [
            'category_id'        => $this->category->id,
            'name'               => 'Dell XPS 15',
            'description'        => 'Laptop haute performance',
            'serial_number'      => 'SN-2024-001',
            'available_quantity' => 3,
            'status'             => 'available',
        ];

        $this->actingAs($this->admin)
             ->postJson('/api/materials', $payload)
             ->assertCreated()
             ->assertJsonPath('data.name', 'Dell XPS 15')
             ->assertJsonPath('data.serial_number', 'SN-2024-001');
    }

    public function test_employee_cannot_create_material(): void
    {
        $this->actingAs($this->employee)
             ->postJson('/api/materials', [
                 'category_id'        => $this->category->id,
                 'name'               => 'Dell XPS',
                 'serial_number'      => 'SN-2024-002',
                 'available_quantity' => 1,
                 'status'             => 'available',
             ])
             ->assertForbidden();
    }

    public function test_admin_can_update_material(): void
    {
        $material = Material::factory()->create(['category_id' => $this->category->id]);

        $this->actingAs($this->admin)
             ->putJson("/api/materials/{$material->id}", ['name' => 'Nouveau Nom'])
             ->assertOk()
             ->assertJsonPath('data.name', 'Nouveau Nom');
    }

    public function test_admin_can_delete_material(): void
    {
        $material = Material::factory()->create(['category_id' => $this->category->id]);

        $this->actingAs($this->admin)
             ->deleteJson("/api/materials/{$material->id}")
             ->assertOk();

        $this->assertDatabaseMissing('materials', ['id' => $material->id]);
    }

    public function test_anyone_can_list_materials(): void
    {
        Material::factory(3)->create(['category_id' => $this->category->id]);

        $this->actingAs($this->employee)
             ->getJson('/api/materials')
             ->assertOk()
             ->assertJsonStructure(['data', 'meta']);
    }

    public function test_materials_can_be_filtered_by_status(): void
    {
        Material::factory()->create(['category_id' => $this->category->id, 'status' => 'available']);
        Material::factory()->create(['category_id' => $this->category->id, 'status' => 'maintenance']);

        $response = $this->actingAs($this->employee)
                         ->getJson('/api/materials?status=maintenance')
                         ->assertOk();

        $this->assertEquals('maintenance', $response->json('data.0.status'));
    }

    public function test_serial_number_must_be_unique(): void
    {
        Material::factory()->create([
            'category_id'   => $this->category->id,
            'serial_number' => 'SN-UNIQUE',
        ]);

        $this->actingAs($this->admin)
             ->postJson('/api/materials', [
                 'category_id'        => $this->category->id,
                 'name'               => 'Autre matériel',
                 'serial_number'      => 'SN-UNIQUE',
                 'available_quantity' => 1,
                 'status'             => 'available',
             ])
             ->assertUnprocessable();
    }
}