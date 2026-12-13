---
title: Despliegue de Laravel en InfinityFree
date: 2025-11-20
tags: Laravel, InfinityFree, Despliegue, FTP
excerpt: Publica tu proyecto Laravel en hosting compartido: preparación de archivos, base de datos, subida por FTP con FileZilla y configuración del .htaccess.
---

Desplegar un proyecto Laravel en hosting compartido no requiere herramientas avanzadas. Esta guía cubre los pasos para publicar tu proyecto en InfinityFree usando FTP y la configuración mínima necesaria.

## Requisitos

Antes de comenzar, asegúrate de contar con lo siguiente:

- Una cuenta en InfinityFree.
- Un proyecto Laravel funcionando en local.
- Un cliente FTP como FileZilla.

Haz una copia de seguridad del proyecto antes de modificarlo.

## Configurar la base de datos

1. Crea una base de datos en InfinityFree desde el panel de control.
2. Copia el nombre de la base de datos, el host, el usuario y la contraseña proporcionados.
3. Configura el archivo `.env` de tu proyecto con estos valores.
4. Exporta tu base de datos local a un archivo SQL.
5. Importa el archivo SQL en la base de datos de InfinityFree.

## Instalar dependencias y optimizar el proyecto

Ejecuta estos comandos en tu entorno local para instalar las dependencias de producción y optimizar la aplicación:

```bash
composer install --no-dev --optimize-autoloader

php artisan optimize
```

## Subir los archivos al servidor

1. Conéctate a tu cuenta de InfinityFree con FileZilla.
2. Sube el contenido completo del proyecto directamente a `htdocs`, incluidas las carpetas `public`, `vendor` y `storage`, y el archivo `.env`.

## Configurar el .htaccess

Crea un archivo `.htaccess` en `htdocs` con el siguiente contenido:

```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteRule (.*) /public/$1 [L]
</IfModule>
```

Conserva el `.htaccess` incluido en `public`: el archivo de `htdocs` dirige las peticiones a esa carpeta y la configuración de Laravel las envía a `index.php`.

Con estos pasos, tu proyecto Laravel debería estar funcionando en InfinityFree.
