import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { User, UserDocument, UserRole } from '../database/schemas/user.schema';
import * as bcrypt from 'bcryptjs';

async function seedSuperadmin() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));

  try {
    const superadminEmail = 'munnakumar6204835946@gmail.com';
    const superadminPassword = 'Munna@6204';
    const superadminName = 'Super Admin';

    // Check if superadmin already exists
    const existingSuperadmin = await userModel.findOne({ 
      email: superadminEmail,
      role: UserRole.SUPERADMIN 
    });

    if (existingSuperadmin) {
      console.log('✅ Superadmin already exists:', superadminEmail);
      await app.close();
      return;
    }

    // Check if any other superadmin exists
    const otherSuperadmin = await userModel.findOne({ role: UserRole.SUPERADMIN });
    if (otherSuperadmin) {
      console.log('⚠️  Another superadmin already exists:', otherSuperadmin.email);
      console.log('   Only one superadmin is allowed. Please delete the existing one first.');
      await app.close();
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(superadminPassword, 10);

    // Create superadmin
    const superadmin = await userModel.create({
      name: superadminName,
      email: superadminEmail,
      password: hashedPassword,
      role: UserRole.SUPERADMIN,
      isActive: true,
    });

    console.log('✅ Superadmin created successfully!');
    console.log('   Email:', superadminEmail);
    console.log('   Password:', superadminPassword);
    console.log('   Role: SUPERADMIN');
    console.log('   ID:', superadmin._id.toString());

    await app.close();
  } catch (error) {
    console.error('❌ Error creating superadmin:', error);
    await app.close();
    process.exit(1);
  }
}

seedSuperadmin();

