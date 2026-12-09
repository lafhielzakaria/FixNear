import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import mongoose from 'mongoose';
import Sector from '../models/Sector.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../../../.env') });

const sectors = [
  {
    code: 'CENTRE',
    name: 'Casablanca Centre',
    active: true,
    boundary: { type: 'Polygon', coordinates: [[[-7.6205,33.5980],[-7.6205,33.5650],[-7.5660,33.5650],[-7.5660,33.5980],[-7.6205,33.5980]]] }
  },
  {
    code: 'ANFA',
    name: 'Anfa',
    active: true,
    boundary: { type: 'Polygon', coordinates: [[[-7.6790,33.6060],[-7.6790,33.5680],[-7.6205,33.5680],[-7.6205,33.6060],[-7.6790,33.6060]]] }
  },
  {
    code: 'AIN-DIAB',
    name: 'Aïn Diab',
    active: true,
    boundary: { type: 'Polygon', coordinates: [[[-7.7070,33.5680],[-7.7070,33.5400],[-7.6205,33.5400],[-7.6205,33.5680],[-7.7070,33.5680]]] }
  }
];

async function seedSectors() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fixnear');

  for (const sector of sectors) {
    await Sector.findOneAndUpdate(
      { code: sector.code },
      sector,
      { upsert: true, new: true, runValidators: true }
    );
  }

  console.log(`${sectors.length} sectors inserted or updated`);
  await mongoose.disconnect();
}

seedSectors().catch(error => {
  console.error(error);
  process.exit(1);
});
