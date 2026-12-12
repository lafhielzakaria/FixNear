import mongoose from 'mongoose';
import Site from '../models/Site.js';

export const siteRepository = {
  findByClient: async clientId => {
    return Site.aggregate([
      { $match: { client: new mongoose.Types.ObjectId(clientId) } },
      { $lookup: { from: 'sectors', localField: 'sector', foreignField: '_id', as: 'sector' } },
      { $unwind: { path: '$sector', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'client', foreignField: '_id', as: 'client' } },
      { $unwind: { path: '$client', preserveNullAndEmptyArrays: true } },
      { $sort: { createdAt: -1 } }
    ]);
  },
  findById: async id => {
    const results = await Site.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(id) } },
      { $lookup: { from: 'sectors', localField: 'sector', foreignField: '_id', as: 'sector' } },
      { $unwind: { path: '$sector', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'client', foreignField: '_id', as: 'client' } },
      { $unwind: { path: '$client', preserveNullAndEmptyArrays: true } }
    ]);
    return results[0] || null;
  },
  findOwnedByClient: async (id, clientId) => {
    const results = await Site.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(id), client: new mongoose.Types.ObjectId(clientId) } },
      { $lookup: { from: 'sectors', localField: 'sector', foreignField: '_id', as: 'sector' } },
      { $unwind: { path: '$sector', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'client', foreignField: '_id', as: 'client' } },
      { $unwind: { path: '$client', preserveNullAndEmptyArrays: true } }
    ]);
    return results[0] || null;
  },
  create: site => Site.create(site),
  update: async (id, updates) => {
    const result = await Site.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!result) return null;
    const populated = await Site.aggregate([
      { $match: { _id: result._id } },
      { $lookup: { from: 'sectors', localField: 'sector', foreignField: '_id', as: 'sector' } },
      { $unwind: { path: '$sector', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'client', foreignField: '_id', as: 'client' } },
      { $unwind: { path: '$client', preserveNullAndEmptyArrays: true } }
    ]);
    return populated[0] || null;
  },
  delete: id => Site.findByIdAndDelete(id)
};