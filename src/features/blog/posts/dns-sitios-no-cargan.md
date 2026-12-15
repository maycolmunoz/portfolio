---
title: Solución DNS: sitios que no cargan
date: 2026-06-08
tags: DNS, Redes, Privacidad, Navegadores
excerpt: Activa DNS-over-HTTPS en Firefox, Chrome, Chromium y Brave para descartar fallos del servicio DNS de tu red.
---

Si al acceder a un sitio web aparece alguno de estos errores, la causa puede estar en la resolución DNS:

- `DNS_PROBE_POSSIBLE`
- `DNS_PROBE_FINISHED_NXDOMAIN`
- `SERVFAIL`
- `Could not resolve host`

## Causa

El navegador no logra obtener la dirección IP asociada al dominio. El servicio DNS de la red o del proveedor de internet puede fallar o bloquear la consulta; un error `NXDOMAIN` también puede indicar que el dominio no existe.

## Probar DNS seguro

Si el dominio está bien escrito y sigue sin cargar, prueba a activar **DNS seguro (DNS-over-HTTPS)** en el navegador.

### Firefox

1. Abre **Configuración**.
2. Ve a **Privacidad y seguridad**.
3. Busca **DNS sobre HTTPS**.
4. Actívalo y selecciona un proveedor como Cloudflare, NextDNS o Google.

### Chrome, Chromium y Brave

1. Abre **Configuración**.
2. Ve a **Privacidad y seguridad**.
3. Entra en **Seguridad**.
4. Activa **Usar DNS seguro** y elige un proveedor compatible.

## ¿Qué es DNS seguro?

DNS seguro cifra las consultas DNS mediante HTTPS. Así mejora la privacidad y permite usar otro resolvedor cuando el servicio DNS de tu red falla o bloquea consultas.

## Verificación

Después de activarlo:

1. Recarga la página.
2. Limpia la caché DNS del navegador si la página sigue sin cargar.
3. Comprueba si el sitio web carga correctamente.

Si el sitio carga después de activar DNS seguro, la causa probablemente estaba relacionada con el servicio DNS de la red o del proveedor de internet.
