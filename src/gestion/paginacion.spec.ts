import 'reflect-metadata';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { expect, it } from 'vitest';
import { ListaQuery } from './gestion.dto.js';

const pipe = new ValidationPipe({ transform: true });
const parse = (page: string) => pipe.transform({ page }, { type: 'query', metatype: ListaQuery });
it.each(['0', '-1', '1.5', '1000001', '1e100'])('rechaza la página %s antes de consultar Prisma', async page => {
  await expect(parse(page)).rejects.toBeInstanceOf(BadRequestException);
});
it('convierte una página válida y conserva el tamaño predeterminado', async () => {
  await expect(parse('2')).resolves.toMatchObject({ page: 2, limit: 20 });
});
