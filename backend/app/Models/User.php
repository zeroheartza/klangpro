<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, HasRoles, Notifiable;

    /** role/permission ทั้งหมดผูกกับ guard "api" (JWT) */
    protected $guard_name = 'api';

    protected $fillable = ['name', 'email', 'password'];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function getJWTIdentifier(): mixed
    {
        return $this->getKey();
    }

    /** ใส่ role ไว้ใน payload ให้ frontend อ่านได้ (สิทธิ์จริงยังเช็กที่ server ทุกครั้ง) */
    public function getJWTCustomClaims(): array
    {
        return ['roles' => $this->getRoleNames()->all()];
    }
}
