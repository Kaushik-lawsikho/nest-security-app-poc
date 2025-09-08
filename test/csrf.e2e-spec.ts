// test/csrf.e2e-spec.ts
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import cookieParser from 'cookie-parser';
import csurf from 'csurf';

describe('CSRF Protection', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.use(cookieParser(process.env.COOKIE_SECRET || 'dev-cookie-secret'));
    app.use(
      (csurf as any)({
        cookie: {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
        },
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should reject POST without CSRF token', async () => {
    const res = await request(app.getHttpServer()).post('/items').send({ name: 'test' });
    expect(res.status).toBe(403);
  });

  it('should accept POST with valid CSRF token', async () => {
    const tokenRes = await request(app.getHttpServer()).get('/csrf/token');
    const cookies = tokenRes.headers['set-cookie'];
    const { csrfToken } = tokenRes.body;

    const postRes = await request(app.getHttpServer())
      .post('/items')
      .set('Cookie', cookies)
      .set('X-CSRF-Token', csrfToken)
      .send({ name: 'valid' });

    expect([200, 201]).toContain(postRes.status);
  });
});
