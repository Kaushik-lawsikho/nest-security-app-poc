import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import csurf from 'csurf';
import session from 'express-session';
import rateLimit from 'express-rate-limit';
import hpp from 'hpp';
import compression from 'compression';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 🔒 Security headers (CSP, XSS protection, etc.)
  app.use(helmet());

  // ❌ Prevent HTTP Parameter Pollution (duplicate query params)
  app.use(hpp());

  // 🧹 Skipping xss-clean: incompatible with Express 5 (mutates req.query)

  // ⚡ Performance - compress responses
  app.use(compression());

  // 🌍 CORS configuration
  app.enableCors({
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:4200',
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Requested-With'],
  });

  // 🍪 Parse cookies (needed for csurf)
  app.use(cookieParser(process.env.COOKIE_SECRET || 'dev-cookie-secret'));

  // 🛡️ Session setup (optional, only if using session-based auth)
  app.use(
    session({
      name: 'sid',
      secret: process.env.SESSION_SECRET || 'dev-session-secret',
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24, // 1 day
      },
    }),
  );

  // 🚦 Rate limiting (100 requests per 15 minutes)
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );

  // 🛡️ CSRF protection middleware
  app.use(
    (csurf as any)({
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
      },
    }),
  );

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new HttpExceptionFilter());

  await app.listen(process.env.PORT || 3000);
}
bootstrap();
