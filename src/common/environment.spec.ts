import { describe, it, expect } from 'vitest';
import { validateEnvironment } from './environment.js';
const valid = { DATABASE_URL: 'postgresql://localhost/test', JWT_SECRET: 'x'.repeat(32), ADMIN_EMAIL: 'admin@example.com', ADMIN_PASSWORD: 'test-password', PORT: '3000' };
describe('Variables de entorno', () => {
  it('acepta una configuración válida', () => expect(() => validateEnvironment(valid)).not.toThrow());
  for (const key of ['DATABASE_URL', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD', 'PORT']) {
    it(`rechaza ${key} inválida sin revelar su contenido`, () => {
      expect(() => validateEnvironment({ ...valid, [key]: 'invalido' })).toThrow(key);
    });
  }
  it('exige CORS explícito en producción', () => expect(() => validateEnvironment({ ...valid, NODE_ENV: 'production' })).toThrow('CORS_ORIGINS'));
  it('rechaza comodines CORS', () => expect(() => validateEnvironment({ ...valid, CORS_ORIGINS: '*' })).toThrow('CORS_ORIGINS'));
});
