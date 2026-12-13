---
title: Permisos en MoonShine
date: 2025-09-24
tags: MoonShine, Laravel, Permisos, Roles
excerpt: Configura permisos basados en roles en MoonShine con el paquete sweet1s/moonshine-roles-permissions.
---

MoonShine es un panel de administración para Laravel. Con el paquete `sweet1s/moonshine-roles-permissions` puedes agregar un sistema de roles y permisos basado en Spatie Permission.

## Instalar el paquete

Una vez instalado MoonShine, instala el paquete de permisos:

```bash
composer require sweet1s/moonshine-roles-permissions
```

En el archivo de configuración de MoonShine, usa el modelo `User` para la autenticación:

```php
'auth' => [
    // ...
    'model' => \App\Models\User::class,
],
```

## Crear el modelo Role

Crea un modelo `Role` que extienda el modelo proporcionado por Spatie:

```bash
php artisan make:model Role
```

```php
namespace App\Models;

use Sweet1s\MoonshineRBAC\Traits\HasMoonShineRolePermissions;
use Spatie\Permission\Models\Role as SpatieRole;

class Role extends SpatieRole
{
    use HasMoonShineRolePermissions;

    protected $with = ['permissions'];
}
```

## Publicar la configuración de Spatie

```bash
php artisan vendor:publish --provider="Spatie\Permission\PermissionServiceProvider"
```

En `config/permission.php`, reemplaza el modelo `Role` predeterminado:

```php
'models' => [
    // ...
    'role' => App\Models\Role::class,
],
```

## Modificar el modelo User

Agrega el siguiente _trait_ y define la constante `SUPER_ADMIN_ROLE_ID`:

```php
use Sweet1s\MoonshineRBAC\Traits\MoonshineRBACHasRoles;

class User extends Authenticatable
{
    use MoonshineRBACHasRoles;

    const SUPER_ADMIN_ROLE_ID = 1;
}
```

## Instalar los permisos

Ejecuta las migraciones pendientes y, después, el instalador del paquete:

```bash
php artisan migrate
php artisan moonshine-rbac:install
```

## Crear un superadministrador

```bash
php artisan moonshine-rbac:user
```

## Configurar los recursos de MoonShine

### Registrar los recursos

Registra los recursos del paquete en el proveedor de MoonShine:

```php
use Sweet1s\MoonshineRBAC\Resource\PermissionResource;
use Sweet1s\MoonshineRBAC\Resource\RoleResource;
use Sweet1s\MoonshineRBAC\Resource\UserResource;

public function boot(CoreContract $core, ConfiguratorContract $config): void
{
    $core
        ->resources([
            UserResource::class,
            RoleResource::class,
            PermissionResource::class,
        ])
        ->pages([
            ...$config->getPages(),
        ]);
}
```

### Configurar el menú

Agrega los recursos al menú:

```php
use Sweet1s\MoonshineRBAC\Resource\PermissionResource;
use Sweet1s\MoonshineRBAC\Resource\RoleResource;
use Sweet1s\MoonshineRBAC\Resource\UserResource;

protected function menu(): array
{
    return [
        MenuGroup::make('Sistema', [
            MenuItem::make('Administradores', UserResource::class),
            MenuItem::make('Roles', RoleResource::class),
            MenuItem::make('Permisos', PermissionResource::class),
        ]),
    ];
}
```

## Aplicar permisos a los recursos

En los recursos donde quieras aplicar permisos basados en roles, usa el siguiente _trait_:

```php
use Sweet1s\MoonshineRBAC\Traits\WithRolePermissions;

class PostResource extends ModelResource
{
    use WithRolePermissions;
}
```

## Generar permisos para un recurso

```bash
php artisan moonshine-rbac:permissions PostResource
```

Con estos pasos tendrás un sistema de roles y permisos funcional en tu panel de MoonShine. Para más información, consulta la [documentación oficial del paquete](https://github.com/sweet1s/moonshine-roles-permissions).
