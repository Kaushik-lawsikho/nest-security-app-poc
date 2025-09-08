import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
  } from '@nestjs/common';
  
  @Catch()
  export class HttpExceptionFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
      const ctx = host.switchToHttp();
      const response = ctx.getResponse();
  
      // Handle CSRF errors cleanly
      // csurf throws an error with code EBADCSRFTOKEN
      const isBadCsrf =
        typeof exception === 'object' && exception !== null && (exception as any).code === 'EBADCSRFTOKEN';

      const status = isBadCsrf
        ? HttpStatus.FORBIDDEN
        : exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
  
      const message = isBadCsrf
        ? 'Invalid CSRF token'
        : exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';
  
      response.status(status).json({
        statusCode: status,
        message,
      });
    }
  }
  