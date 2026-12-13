import { test } from 'node:test';
import assert from 'node:assert/strict';
import { integrationTarget } from './integration-target.mjs';
const safe = { TEST_ALLOW_WRITES: '1', DATABASE_URL: 'postgresql://test:test@localhost:5432/gestion_test' };

test('admite exclusivamente el destino local de pruebas configurado', () => {
  assert.equal(integrationTarget(safe), 'http://localhost:3000');
  assert.equal(integrationTarget({ ...safe, TEST_API_URL: 'http://127.0.0.1:3001/' }), 'http://127.0.0.1:3001');
});
for (const [name, change] of Object.entries({
  'sin consentimiento': { TEST_ALLOW_WRITES: undefined },
  'API remota': { TEST_API_URL: 'https://example.onrender.com' },
  'nombre engañoso': { TEST_API_URL: 'http://localhost.example.com' },
  'base remota': { DATABASE_URL: 'postgresql://test:test@db.example.com/gestion_test' },
  'base habitual': { DATABASE_URL: 'postgresql://test:test@localhost/gestion' },
  'parámetros de conexión no permitidos': { DATABASE_URL: 'postgresql://localhost/gestion_test?host=example.org' },
  'sin base': { DATABASE_URL: undefined },
  'ruta adicional': { TEST_API_URL: 'http://localhost:3000/proxy' },
  'credenciales en URL': { TEST_API_URL: 'http://user:pass@localhost:3000' },
})) {
  test(`bloquea ${name} antes de enviar solicitudes`, () => {
    assert.throws(() => integrationTarget({ ...safe, ...change }));
  });
}
