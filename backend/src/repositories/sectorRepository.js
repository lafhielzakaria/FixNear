import Sector from '../models/Sector.js';

export const sectorRepository = {
  findAll: () => Sector.find().sort({ name: 1 }),
  findActive: () => Sector.find({ active: true }).sort({ name: 1 }),
  findById: id => Sector.findById(id),
  findByCode: code => Sector.findOne({ code: code.toUpperCase() }),
  create: sector => Sector.create(sector),
  update: (id, updates) => Sector.findByIdAndUpdate(id, updates, { new: true, runValidators: true }),
  delete: id => Sector.findByIdAndDelete(id)
};
