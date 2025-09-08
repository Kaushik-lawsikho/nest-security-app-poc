import { Body, Controller, Post } from '@nestjs/common';
import { ok } from 'assert';

@Controller('items')
export class ItemsController {
    @Post()
    create(@Body() body: any) {
        return { ok: true, data: body}
    }
}
