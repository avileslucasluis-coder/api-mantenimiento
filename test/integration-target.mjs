const localHosts = new Set(['localhost', '127.0.0.1', '[::1]']);

export function integrationTarget(env) {
  const api = new URL(env.TEST_API_URL || 'http://localhost:3000');
  const database = new URL(env.DATABASE_URL || 'invalid:');
  if (env.TEST_ALLOW_WRITES !== '1' ||
      api.protocol !== 'http:' || !localHosts.has(api.hostname) ||
      api.username || api.password || api.search || api.hash || api.pathname !== '/' ||
      !['postgres:', 'postgresql:'].includes(database.protocol) ||
      database.search || database.hash ||
      !localHosts.has(database.hostname) || !/^\/[a-zA-Z0-9_]+_test$/.test(database.pathname)) {
    throw new Error('Integración bloqueada: requiere TEST_ALLOW_WRITES=1, API local y PostgreSQL local con base terminada en _test.');
  }
  return api.origin;
}
