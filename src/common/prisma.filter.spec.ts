import type { ArgumentsHost } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { PrismaFilter } from './prisma.filter.js';

describe('Respuestas HTTP del filtro Prisma', () => {
  it.each([
    ['P2002', 409, 'Ya existe un registro con ese código o nombre.'],
    ['P2003', 409, 'El registro está relacionado con otros datos o la referencia no existe.'],
    ['P2025', 404, 'No se encontró el registro.'],
    ['P2034', 409, 'Otro usuario modificó los datos. Vuelve a intentarlo.'],
    ['P2024', 500, 'No se pudo completar la operación.'],
  ])('traduce %s sin exponer detalles internos', (code, statusCode, message) => {
    const response = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const host = {
      switchToHttp: () => ({ getResponse: () => response }),
    } as unknown as ArgumentsHost;
    const error = new Prisma.PrismaClientKnownRequestError(
      'Detalle interno sensible de la consulta',
      { code, clientVersion: '7.10.1', meta: { target: ['campo_interno'] } },
    );

    new PrismaFilter().catch(error, host);

    expect(response.status).toHaveBeenCalledExactlyOnceWith(statusCode);
    expect(response.json).toHaveBeenCalledExactlyOnceWith({ statusCode, message });
  });
});
