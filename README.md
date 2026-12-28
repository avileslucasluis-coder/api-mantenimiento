# API de mantenimiento e inventarios

API NestJS con Prisma y PostgreSQL. Gestiona categorías, productos, equipos, órdenes y movimientos. La app Flutter está en `C:\app-mantenimiento`.

## Equipos por categoría y estado

`GET /equipos?estado=OPERATIVO&search=taller&page=1&limit=20` combina la búsqueda por nombre, código, ubicación o marca con una categoría opcional (`categoriaId` UUID). Un equipo está en `EN_MANTENIMIENTO` si tiene al menos una orden abierta. El cierre de la última orden lo devuelve a `OPERATIVO`.

La migración añade marca y categoría opcionales y conserva los equipos existentes. En PATCH, omitir la categoría conserva la relación y enviar `null` la quita. Aplicar la migración antes de usar estos filtros en una instancia de prueba.

## Instalación local

1. Ejecuta `npm ci`.
2. Copia `.env.example` a `.env` solo si no existe. Configura contraseña de PostgreSQL, DATABASE_URL, JWT_SECRET (32 caracteres o más), ADMIN_EMAIL y ADMIN_PASSWORD (10 caracteres o más).
3. Ejecuta `docker compose up -d`. La base dedicada escucha en localhost:5544.
4. Ejecuta `npm run db:generate` y `npm run db:migrate`.
5. Ejecuta `npm run build` y `npm run start:prod`.

Recomendado: Node 24.15 o superior. Prisma CLI y cliente usan la versión estable 7.10.1. El .env de este equipo ya contiene credenciales locales generadas; no lo publiques ni lo sobrescribas.

### Dependencias de herramientas y seguridad

Para ejecutar todas las herramientas de desarrollo, utiliza Node 24.15 o superior
(dentro de la serie 24) y npm 11.6.11 o superior. Algunas herramientas de generación
advierten incompatibilidad con versiones anteriores aunque las pruebas puedan pasar.

Las resoluciones `overrides` fijan revisiones corregidas de Effect, Undici,
Inquirer, tmp y minimatch mientras sus dependencias superiores mantienen versiones
vulnerables. Revisa estas excepciones al actualizar Prisma y Nest CLI.
Comprueba el árbol instalado con `npm audit`; un resultado sin alertas conocidas
no sustituye las pruebas de autorización ni una revisión de seguridad del código.

## Endpoints

| Ruta | Operaciones |
|---|---|
| /health | GET público |
| /auth/register | POST público; crea BODEGUERO |
| /auth/login | POST público; devuelve accessToken y user |
| /auth/me | GET autenticado |
| /categorias, /productos, /equipos | GET lista; POST administrador |
| /categorias/:id, /productos/:id, /equipos/:id | GET; PATCH y DELETE administrador |
| /mantenimientos | GET; POST administrador |
| /mantenimientos/:id | GET con repuestos utilizados |
| /mantenimientos/:id/cerrar | PATCH administrador |
| /movimientos | GET; POST ambos roles |
| /movimientos/:id | GET |
| /docs | Swagger |

Envía `Authorization: Bearer <token>`. Las listas aceptan page y limit (máximo 100) y devuelven `{data, meta: {total, page, limit, totalPages}}`. Productos admite search y categoriaId; equipos search; órdenes search, equipoId, estado y tipo; movimientos search (motivo), productoId, mantenimientoId y tipo.

Los listados admiten páginas de 1 a 1 000 000 y hasta 100 registros por página. El identificador desempata los nombres repetidos para mantener el orden al paginar.

## Flujo de uso

Crea categoría, producto y equipo como ADMIN. Registra una ENTRADA para dar stock al producto. Abre un mantenimiento para el equipo. Registra una SALIDA con productoId, cantidad y mantenimientoId. El stock y el movimiento se guardan en una transacción serializable. Cierra la orden al finalizar.

El stock no se acepta en el DTO de producto. No se permiten cantidades negativas, salidas por encima del stock ni consumos asociados a órdenes cerradas. El estado del equipo se obtiene de sus órdenes abiertas. No se eliminan movimientos ni órdenes históricas.

## Seguridad y configuración

Las contraseñas se almacenan con scrypt y sal aleatoria; los tokens JWT expiran a las 8 horas. Guards globales comprueban autenticación y rol consultando el usuario actual. El registro no acepta un rol enviado por el cliente. Hay validación de DTOs, Helmet, límite de peticiones y CORS restringido a CORS_ORIGINS.

La autenticación usa bearer explícito, no cookies de sesión. Los errores Prisma de duplicados o relaciones se traducen a 409; registros inexistentes a 404. El administrador inicial se crea por email al arrancar y no se reemplaza si ya existe.

Para Supabase configura DATABASE_URL y, si corresponde, DIRECT_URL para migraciones. La aplicación usa el adaptador PostgreSQL. La migración configura RLS; falta verificarla en Supabase y completar el despliegue público.

## Pruebas

```powershell
npm run build
npm run lint
npm test
npm run test:e2e
# Con la API local encendida:
npm run test:integration
```

La suite integration contiene ocho escenarios reales e incluye salidas concurrentes. Crea registros con identificadores únicos y conserva su historial. Usa una base local de desarrollo, nunca producción. TEST_API_URL permite cambiar el servidor de pruebas.

## Carpetas

- src/auth: registro, login, hashes y guards.
- src/database: ciclo de vida de Prisma.
- src/gestion: DTOs, endpoints y reglas transaccionales.
- src/common: traducción de errores de persistencia.
- prisma: esquema y migración inicial.
- test: verificaciones HTTP e integración.

El README de la app explica los roles y el recorrido completo de usuario.

## Verificación automática

El flujo `.github/workflows/ci.yml` prepara PostgreSQL 17 aislado, genera Prisma, aplica migraciones, compila, revisa lint y ejecuta las pruebas unitarias, e2e e integración. Las credenciales se generan para esa ejecución. No utiliza la base de producción. Comprobar el resultado del flujo para el commit que se vaya a desplegar.

La suite unitaria contiene 20 pruebas; diez comprueban hashing, sal aleatoria, contraseñas incorrectas, normalización del correo, registro duplicado y datos públicos de sesión.

El comando `npm run test:e2e` compila y arranca un proceso de API en un puerto libre, ejecuta diez verificaciones HTTP y lo cierra al terminar. Requiere una base de desarrollo migrada y las variables de `.env`. Comprueba autenticación, validación, rechazo de asignación de rol, cabeceras y disponibilidad de PostgreSQL. `/health` devuelve `db: ok` tras consultar la base o HTTP 503 sin detalles internos si falla.

## Seguridad y despliegue preparados el 29 de noviembre

- Variables obligatorias validadas antes de arrancar: DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD; también se validan puerto, orígenes y saltos de proxy.
- Login limitado a 5 peticiones por minuto/IP. El resto conserva el límite global.
- Compresión y logs JSON con método, ruta, estado y duración; no se registran cuerpos, contraseñas ni tokens.
- Las escrituras con Origin ajeno se rechazan; los cuerpos deben ser JSON. La API usa Bearer explícito y no autentica con cookies. Esta defensa frente a CSRF está adaptada a ese contrato; si se incorporan cookies, se debe añadir protección con token CSRF.
- La nueva migración habilita RLS sin políticas públicas en seis tablas y _prisma_migrations. Los roles anon/authenticated no deben acceder directamente. El propietario y los roles BYPASSRLS pueden eludir RLS: la conexión privada de NestJS conserva el acceso y sus guards aplican permisos. No es aislamiento por usuario en PostgreSQL. Validar también los privilegios de la cuenta de conexión en Supabase.
- Los índices cubren relaciones y filtros de producto, tipo, usuario y mantenimiento. Todavía no se han medido mejoras de rendimiento.

### Supabase y Render, paso a paso

1. Crear un proyecto en Supabase y guardar la contraseña de la base fuera del repositorio.
2. En Connect, obtener una conexión PostgreSQL compatible con el entorno de Render. Para IPv4 usar el pooler de sesión; no confundirlo con el pooler transaccional. Configurar DATABASE_URL y DIRECT_URL con conexiones aptas para Prisma y migraciones. Codificar caracteres especiales de la contraseña en la URL.
3. Subir los cambios revisados y completar el PR hacia main. No existe despliegue mientras Render no esté conectado.
4. En Render, crear un Blueprint desde el repositorio de la API. Revisar render.yaml, el plan y los recursos antes de confirmar. Alternativamente crear Web Service de Node desde main.
5. Configurar en el panel DATABASE_URL, DIRECT_URL, ADMIN_EMAIL, ADMIN_PASSWORD y CORS_ORIGINS. JWT_SECRET puede generarse desde el Blueprint. TRUST_PROXY_HOPS=1 supone un proxy confiable; verificar la topología antes de cambiarlo.
6. Build: npm ci --include=dev && npm run db:generate && npm run build && npm run db:migrate. Start: npm run start:prod. Health: /health. Node se especifica en .node-version.
7. Al terminar, comprobar /health (db: ok), /docs, login con ambos roles y una operación de inventario. La aplicación utiliza [esta API](https://api-mantenimiento-p7k1.onrender.com), con [salud](https://api-mantenimiento-p7k1.onrender.com/health) y [Swagger](https://api-mantenimiento-p7k1.onrender.com/docs).
8. Compilar Flutter con --dart-define=API_URL=https://api-mantenimiento-p7k1.onrender.com. Configurar el origen web exacto en CORS_ORIGINS si se usa Flutter web.
9. Verificar que un merge posterior dispare el despliegue automático y guardar la evidencia. El Blueprint está preparado para checksPass, pero no está aplicado todavía.

La colección inicial de Bruno está en bruno/. Las variables de acceso son locales y no se incluyen en Git.

### Evidencia de pruebas locales

PostgreSQL 17 en localhost con una base aislada terminada en `_test`. Las tres migraciones se aplicaron desde cero. La consulta de `pg_class.relrowsecurity` confirmó RLS habilitado en las seis tablas de negocio. Esto no verifica los permisos de una instalación remota.

Pasaron compilación, lint, 41 pruebas unitarias, 10 e2e y 9 casos de integración. El ajuste de mysql2 transitivo de Prisma a 3.27.0 eliminó los dos avisos de npm audit en esta revisión. La aplicación usa el adaptador PostgreSQL.

### Experimentos de fallos

En una copia local, después de compilar, se modificó únicamente el archivo generado `dist/gestion/gestion.service.js` para cada ensayo. Se reinició el proceso local y se ejecutó `node test/integration.mjs` con datos de prueba independientes. El archivo original se restauró después de cada ejecución.

| Cambio temporal | Resultado observado |
| --- | --- |
| Exigir stock estrictamente superior a la cantidad | 8 de 9 pasaron. Retirar las 2 unidades restantes dejó de ser posible. |
| Sumar en lugar de restar una salida | 5 de 9 pasaron. Fallaron consumo, salida excesiva, concurrencia y agotamiento. Los casos comparten el producto, así que un saldo erróneo afecta al resto. |
| Restaurar la comparación inclusiva y la resta | 9 de 9 pasaron. Se pudo retirar el saldo exacto y la siguiente salida fue rechazada sin otro movimiento. |

### Historial de trabajo

Los PR #1 a #9 incluyen gestión integrada, filtro Prisma, validaciones, aislamiento de pruebas, dependencias, Bruno, paginación, verificación y filtros de equipos. Se conservan los nombres originales. El historial no equivale por sí solo a nueve tareas numeradas. La configuración declarada para main requiere contrastarse con la rama activa antes de publicar.

### Seguridad de las pruebas de integración

La suite `npm run test:integration` crea registros. Ejecútala únicamente con una
API local conectada a PostgreSQL local y una base cuyo nombre termine en `_test`.
Además debes establecer `TEST_ALLOW_WRITES=1`. La suite rechaza destinos remotos
antes de enviar solicitudes. No admite redirecciones ni parámetros en la URL de PostgreSQL. Usa una base desechable; comprueba que la API arrancó
con esa misma configuración. No utilices túneles a producción.

`node --test test/integration-target.test.mjs` comprueba esta protección sin
servidor, conexiones de base de datos ni credenciales reales. CI usa su servicio
PostgreSQL aislado y declara expresamente la autorización de escritura.
