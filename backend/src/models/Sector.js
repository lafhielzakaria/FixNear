import mongoose from 'mongoose';

const polygonSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Polygon'], required: true },
    coordinates: { type: [[[Number]]], required: true }
  },
  { _id: false }
);

const sectorSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    active: { type: Boolean, default: true },
    boundary: { type: polygonSchema, required: true }
  },
  { timestamps: true }
);
sectorSchema.index({ boundary: '2dsphere' });
export default mongoose.model('Sector', sectorSchema);