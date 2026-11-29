CREATE INDEX "Producto_categoriaId_idx" ON "Producto"("categoriaId");
CREATE INDEX "Mantenimiento_equipoId_estado_idx" ON "Mantenimiento"("equipoId", "estado");
CREATE INDEX "Movimiento_productoId_fecha_idx" ON "Movimiento"("productoId", "fecha");
CREATE INDEX "Movimiento_tipo_fecha_idx" ON "Movimiento"("tipo", "fecha");
CREATE INDEX "Movimiento_usuarioId_idx" ON "Movimiento"("usuarioId");
CREATE INDEX "Movimiento_mantenimientoId_idx" ON "Movimiento"("mantenimientoId");

-- La API es el único acceso autorizado; no se exponen tablas a la Data API.
ALTER TABLE "Usuario" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Categoria" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Producto" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Equipo" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Mantenimiento" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Movimiento" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
