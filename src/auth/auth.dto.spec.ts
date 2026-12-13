import 'reflect-metadata';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { RegisterDto } from './auth.dto.js';

const pipe = new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true });
const validate = (nombre: unknown) => pipe.transform(
  { nombre, email: 'ana@example.com', password: 'clave-de-prueba' },
  { type: 'body', metatype: RegisterDto },
);

describe('Nombre de registro', () => {
  it.each(['   ', '\t\n', ' A ', '', 123, null, { nombre: 'Ana' }])(
    'rechaza un nombre inválido: %j', async (nombre) => {
      await expect(validate(nombre)).rejects.toBeInstanceOf(BadRequestException);
    },
  );
  it('normaliza espacios antes de validar y entregar al controlador', async () => {
    const dto = await validate('  Ana Pérez  ') as RegisterDto;
    expect(dto.nombre).toBe('Ana Pérez');
  });
  it('admite el límite de 100 caracteres después de normalizar', async () => {
    const dto = await validate(` ${'a'.repeat(100)} `) as RegisterDto;
    expect(dto.nombre).toHaveLength(100);
  });
  it('rechaza más de 100 caracteres útiles', async () => {
    await expect(validate('a'.repeat(101))).rejects.toBeInstanceOf(BadRequestException);
  });
});
