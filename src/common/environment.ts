export function validateEnvironment(env: NodeJS.ProcessEnv) {
  const fail = (name: string) => { throw new Error(`Variable inválida o ausente: ${name}`); };
  let database: URL;
  try { database = new URL(env.DATABASE_URL ?? ''); } catch { return fail('DATABASE_URL'); }
  if (!['postgres:', 'postgresql:'].includes(database.protocol)) fail('DATABASE_URL');
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32 || env.JWT_SECRET.startsWith('CAMBIAR')) fail('JWT_SECRET');
  if (!env.ADMIN_EMAIL || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.ADMIN_EMAIL)) fail('ADMIN_EMAIL');
  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 10 || env.ADMIN_PASSWORD.startsWith('CAMBIAR')) fail('ADMIN_PASSWORD');
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) fail('PORT');
  const hops = Number(env.TRUST_PROXY_HOPS ?? 0);
  if (!Number.isInteger(hops) || hops < 0 || hops > 5) fail('TRUST_PROXY_HOPS');
  if (env.NODE_ENV === 'production' && !env.CORS_ORIGINS) fail('CORS_ORIGINS');
  for (const origin of (env.CORS_ORIGINS ?? 'http://localhost:5173').split(',')) {
    try {
      const url = new URL(origin.trim());
      if (!['http:', 'https:'].includes(url.protocol) || url.origin !== origin.trim()) fail('CORS_ORIGINS');
    } catch { fail('CORS_ORIGINS'); }
  }
}
