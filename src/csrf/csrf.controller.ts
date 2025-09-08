// src/csrf/csrf.controller.ts
import { Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

@Controller('csrf')
export class CsrfController {
  @Get('token')
  getToken(@Req() req: Request, @Res() res: Response) {
    const token = (req as any).csrfToken();
    // Send token both in response + cookie (for Angular/Axios auto pickup)
    res.cookie('XSRF-TOKEN', token, { httpOnly: false, sameSite: 'lax' });
    return res.json({ csrfToken: token });
  }
}
