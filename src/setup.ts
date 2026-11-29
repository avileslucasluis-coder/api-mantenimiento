import compression from 'compression';
import type { Request, Response, NextFunction } from 'express';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { PrismaFilter } from './common/prisma.filter.js';

export function setup(app: INestApplication) {
  app.use(helmet());
  app.use(compression());
  app.getHttpAdapter().getInstance().set('trust proxy', Number(process.env.TRUST_PROXY_HOPS ?? 0));
  const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',').map(s => s.trim());
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = performance.now();
    res.on('finish', () => console.info(JSON.stringify({ method: req.method, path: req.path, status: res.statusCode, durationMs: Math.round(performance.now() - start) })));
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      if (req.headers.origin && !origins.includes(req.headers.origin)) {
        res.status(403).json({ message: 'Origen no permitido.' });
        return;
      }
      if ((Number(req.headers['content-length'] ?? 0) > 0 || req.headers['transfer-encoding']) && !req.is('application/json')) {
        res.status(415).json({ message: 'Envía los datos como application/json.' });
        return;
      }
    }
    next();
  });
  app.enableCors({ origin: (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',').map(s => s.trim()), credentials: false });
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }));
  app.useGlobalFilters(new PrismaFilter());
  const config = new DocumentBuilder().setTitle('Gestión de mantenimiento e inventarios').setVersion('1.0').addBearerAuth().build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));
  app.enableShutdownHooks();
}
