ALTER TABLE "Equipo" ADD COLUMN "marca" TEXT, ADD COLUMN "categoriaId" TEXT;
CREATE INDEX "Equipo_categoriaId_idx" ON "Equipo"("categoriaId");
ALTER TABLE "Equipo" ADD CONSTRAINT "Equipo_categoriaId_fkey"
  FOREIGN KEY ("categoriaId") REFERENCES "Categoria"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
