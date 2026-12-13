# Colección de pruebas

Abrir esta carpeta en Bruno y seleccionar el entorno local. Crear variables locales secretas `email`, `password` y `token`; copiar accessToken de la respuesta login a token. No guardar secretos en los archivos versionados.

Crear una categoría (categoriaNombre único), copiar su id a categoriaId, crear un producto (codigo único), copiar su id a productoId. Ejecutar entrada y salida, consultar productos y movimientos. Para comprobar 409, aumentar cantidad de salida por encima del stock. Estas peticiones escriben datos: usar una base de desarrollo.

## Categorías y equipos

Usa una API local conectada a una base desechable. Inicia sesión como administrador.
Para cada recurso crea un registro de prueba y copia su id en categoriaId o equipoId.
Para crear un equipo define también equipoCodigo con un valor único. Consulta el detalle,
edita la descripción y vuelve a consultarlo. El listado de equipos muestra diez filas por página.

Ejecuta las eliminaciones por separado, solo con registros de prueba sin relaciones.
Las solicitudes de borrado requieren el entorno local con baseUrl igual a http://localhost:3000
y la variable de entorno permitirBorrado en SI. Desactívala al terminar.
