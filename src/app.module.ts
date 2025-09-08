import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CsrfModule } from './csrf/csrf.module';
import { ItemsController } from './items/items.controller';
import { ItemsModule } from './items/items.module';

@Module({
  imports: [CsrfModule, ItemsModule],
  controllers: [AppController, ItemsController],
  providers: [AppService],
})
export class AppModule {}
