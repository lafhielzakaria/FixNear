import mongoose from 'mongoose';
import Intervention from '../models/Intervention.js';
import Site from '../models/Site.js';
import User from '../models/User.js';
import { badRequest, notFound } from '../middleware/errors/httpErrors.js';

export const interventionService = {
  findByClient: async clientId => {
    return Intervention.aggregate([
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $match: { 'site.client': new mongoose.Types.ObjectId(clientId) } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } },
      { $addFields: { notes: { $ifNull: ['$notes', []] } } },
      { $sort: { createdAt: -1 } }
    ]);
  },

  findAll: async () => {
    return Intervention.aggregate([
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } },
      { $addFields: { notes: { $ifNull: ['$notes', []] } } },
      { $sort: { createdAt: -1 } }
    ]);
  },

  findById: async id => {
    const results = await Intervention.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(id) } },
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } }
    ]);
    return results[0] || null;
  },

  findHistoryById: id => Intervention.findById(id)
    .select('history')
    .populate('history.actor', 'name role'),

  findByTechnicianActive: async technicianId => {
    const results = await Intervention.aggregate([
      { $match: { technicianId: new mongoose.Types.ObjectId(technicianId), status: { $ne: 'done' } } }
    ]);
    return results;
  },

  findByTechnician: async technicianId => {
    return Intervention.aggregate([
      { $match: { technicianId: new mongoose.Types.ObjectId(technicianId) } },
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } },
      { $addFields: { notes: { $ifNull: ['$notes', []] } } },
      { $sort: { createdAt: -1 } }
    ]);
  },

  findBySite: async siteId => {
    return Intervention.aggregate([
      { $match: { site: new mongoose.Types.ObjectId(siteId) } },
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } },
      { $sort: { createdAt: -1 } }
    ]);
  },

  findUnassigned: async () => {
    return Intervention.aggregate([
      { $match: { status: 'notAssigned' } },
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } },
      { $sort: { createdAt: -1 } }
    ]);
  },

  findNearbyUnassigned: async (technicianId, radiusKm = 50) => {
    const technician = await User.findById(technicianId).select('location').lean();
    if (!technician?.location) {
      throw badRequest('Your location is unavailable. Allow location access and try again.');
    }

    return Intervention.aggregate([
      {
        $geoNear: {
          near: technician.location,
          distanceField: 'distanceMeters',
          maxDistance: radiusKm * 1000,
          spherical: true,
          query: {
            status: 'notAssigned',
            technicianId: null
          }
        }
      },
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } },
      { $addFields: { distanceKm: { $divide: ['$distanceMeters', 1000] } } },
      { $sort: { distanceMeters: 1 } },
      { $limit: 5 }
    ]);
  },

  create: async ({ clientId, ...data }) => {
    const site = await Site.findOne({ _id: data.site, client: clientId }).select('location');
    if (!site) throw notFound('Site not found');

    return Intervention.create({
      ...data,
      location: site.location
    });
  },

  update: async (id, updates) => {
    const result = await Intervention.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!result) return null;
    const populated = await Intervention.aggregate([
      { $match: { _id: result._id } },
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } }
    ]);
    return populated[0] || null;
  },

  assignTechnician: async (id, technicianId, actorId = technicianId) => {
    const result = await Intervention.findOneAndUpdate(
      { _id: id, status: 'notAssigned', technicianId: null },
      {
        $set: { technicianId, status: 'assigned' },
        $push: {
          history: {
            action: 'assigned',
            actor: actorId,
            status: 'assigned'
          }
        }
      },
      { new: true, runValidators: true }
    );

    if (!result) return null;

    const populated = await Intervention.aggregate([
      { $match: { _id: result._id } },
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } }
    ]);

    return populated[0] || null;
  },

  addNote: async (id, note) => {
    const result = await Intervention.findByIdAndUpdate(id, { $push: { notes: { text: note } } }, { new: true, runValidators: true });
    if (!result) return null;
    const populated = await Intervention.aggregate([
      { $match: { _id: result._id } },
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } }
    ]);
    return populated[0] || null;
  },

  deleteNote: async (id, noteId) => {
    const result = await Intervention.findByIdAndUpdate(id, { $pull: { notes: { _id: noteId } } }, { new: true, runValidators: true });
    if (!result) return null;
    const populated = await Intervention.aggregate([
      { $match: { _id: result._id } },
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } }
    ]);
    return populated[0] || null;
  },

  clearNotes: async id => {
    const result = await Intervention.findByIdAndUpdate(id, { $set: { notes: [] } }, { new: true, runValidators: true });
    if (!result) return null;
    const populated = await Intervention.aggregate([
      { $match: { _id: result._id } },
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } }
    ]);
    return populated[0] || null;
  },

  editNote: async (id, noteId, text) => {
    const result = await Intervention.findOneAndUpdate(
      { _id: id, 'notes._id': noteId },
      { $set: { 'notes.$.text': text } },
      { new: true, runValidators: true }
    );
    if (!result) return null;
    const populated = await Intervention.aggregate([
      { $match: { _id: result._id } },
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } }
    ]);
    return populated[0] || null;
  },

  updateStatus: async (id, status, actorId) => {
    const actions = {
      assigned: 'assigned',
      in_progresse: 'started',
      done: 'completed'
    };

    const result = await Intervention.findByIdAndUpdate(
      id,
      {
        $set: { status },
        ...(actions[status] && actorId ? {
          $push: {
            history: {
              action: actions[status],
              actor: actorId,
              status
            }
          }
        } : {})
      },
      { new: true, runValidators: true }
    );

    if (!result) return null;

    const populated = await Intervention.aggregate([
      { $match: { _id: result._id } },
      { $lookup: { from: 'sites', localField: 'site', foreignField: '_id', as: 'site' } },
      { $unwind: { path: '$site', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'users', localField: 'technicianId', foreignField: '_id', as: 'technicianId' } },
      { $unwind: { path: '$technicianId', preserveNullAndEmptyArrays: true } }
    ]);

    return populated[0] || null;
  },

  delete: id => Intervention.findByIdAndDelete(id)
};
