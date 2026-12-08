import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../../../.env') });

async function seedUsers() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fixnear');

  const users = [
    { name: 'Amina Client', email: 'amina@fixnear.com', role: 'client' },
    { name: 'Yassine Client', email: 'yassine@fixnear.com', role: 'client' },
    { name: 'Samir Technician', email: 'samir@fixnear.com', role: 'technician' },
    { name: 'Leila Technician', email: 'leila@fixnear.com', role: 'technician' }
  ];

  for (const data of users) {
    const exists = await User.findOne({ email: data.email });
    if (!exists) {
      await User.create({ ...data, password: await bcrypt.hash('Password123!', 10) });
    }
  }

  console.log('Users inserted into MongoDB');
  await mongoose.disconnect();
}

seedUsers().catch(error => {
  console.error(error);
  process.exit(1);
});
