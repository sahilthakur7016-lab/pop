import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { StudentModule } from './student/student.module';
import { ResultModule } from './result/result.module';
import { DatabaseModule } from './database/database.module';
import { PaymentModule } from './payment/payment.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        let uri = configService.get<string>('MONGODB_URI') || 'mongodb://127.0.0.1:27017/quiz-app';
        
        // Replace localhost with 127.0.0.1 to force IPv4
        if (uri.includes('localhost')) {
          uri = uri.replace('localhost', '127.0.0.1');
        }
        
        return {
          uri,
        };
      },
      inject: [ConfigService],
    }),
    DatabaseModule,
    AuthModule,
    AdminModule,
    StudentModule,
    ResultModule,
    PaymentModule,
  ],
})
export class AppModule {}

