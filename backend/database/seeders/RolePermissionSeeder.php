<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/**
 * RBAC
 * ┌──────────┬───────────────────────────────────────────────────────────┐
 * │ admin    │ ทุกสิทธิ์ (และผ่าน Gate::before)                            │
 * │ editor   │ products.manage                                           │
 * │ sales    │ inquiries.view, inquiries.update, orders.view             │
 * └──────────┴───────────────────────────────────────────────────────────┘
 */
class RolePermissionSeeder extends Seeder
{
    private const GUARD = 'api';

    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = [
            'products.manage',
            'inquiries.view',
            'inquiries.update',
            'orders.view',
            'users.manage',
        ];

        foreach ($permissions as $name) {
            Permission::findOrCreate($name, self::GUARD);
        }

        $roles = [
            'admin' => $permissions,
            'editor' => ['products.manage'],
            'sales' => ['inquiries.view', 'inquiries.update', 'orders.view'],
        ];

        foreach ($roles as $roleName => $rolePermissions) {
            Role::findOrCreate($roleName, self::GUARD)->syncPermissions($rolePermissions);
        }

        $users = [
            ['name' => 'ผู้ดูแลระบบ', 'email' => 'admin@example.com', 'role' => 'admin'],
            ['name' => 'ทีมคอนเทนต์', 'email' => 'editor@example.com', 'role' => 'editor'],
            ['name' => 'ฝ่ายขาย', 'email' => 'sales@example.com', 'role' => 'sales'],
        ];

        foreach ($users as $data) {
            $user = User::updateOrCreate(
                ['email' => $data['email']],
                ['name' => $data['name'], 'password' => 'password'] // cast "hashed" เข้ารหัสให้
            );
            $user->syncRoles([$data['role']]);
        }
    }
}
