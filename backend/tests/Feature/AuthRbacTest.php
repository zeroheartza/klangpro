<?php

namespace Tests\Feature;

use Database\Seeders\CatalogSeeder;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthRbacTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([RolePermissionSeeder::class, CatalogSeeder::class]);
    }

    private function tokenFor(string $email): string
    {
        return $this->postJson('/api/auth/login', ['email' => $email, 'password' => 'password'])
            ->assertOk()
            ->json('access_token');
    }

    public function test_login_fails_with_wrong_password(): void
    {
        $this->postJson('/api/auth/login', ['email' => 'admin@example.com', 'password' => 'nope'])
            ->assertStatus(401);
    }

    public function test_guest_cannot_access_admin_api(): void
    {
        $this->getJson('/api/admin/products')->assertStatus(401);
    }

    public function test_editor_can_manage_products_but_not_orders(): void
    {
        $token = $this->tokenFor('editor@example.com');

        $this->withToken($token)->getJson('/api/admin/products')->assertOk();
        $this->withToken($token)->getJson('/api/admin/orders')->assertStatus(403);
    }

    public function test_sales_can_view_orders_but_not_products(): void
    {
        $token = $this->tokenFor('sales@example.com');

        $this->withToken($token)->getJson('/api/admin/orders')->assertOk();
        $this->withToken($token)->getJson('/api/admin/products')->assertStatus(403);
    }

    public function test_admin_can_create_product(): void
    {
        $token = $this->tokenFor('admin@example.com');

        $this->withToken($token)->postJson('/api/admin/products', [
            'sku' => 'TEST-001',
            'name' => 'สินค้าทดสอบ',
            'name_en' => 'Test Product',
        ])->assertCreated()->assertJsonPath('data.slug', 'test-product');
    }

    public function test_public_inquiry_validation(): void
    {
        $this->postJson('/api/inquiries', ['type' => 'company', 'name' => 'A'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['company_name', 'email', 'message']);
    }
}
