import Intervention from '../models/Intervention.js';

const populateHistory = query => query.populate('history.actor', 'name role');

export const interventionService = {
  findAll: () => populateHistory(
    Intervention.find()
      .populate('site')
      .populate('technicianId', 'name email')
      .sort({ createdAt: -1 })
  ),

  findByClient: clientId => populateHistory(
    Intervention.find()
      .populate({ path: 'site', match: { client: clientId } })
      .populate('technicianId', 'name email')
      .sort({ createdAt: -1 })
  ).then(records => records.filter(record => record.site)),

  findById: id => populateHistory(
    Intervention.findById(id)
      .populate({ path: 'site', populate: { path: 'client', select: 'name email' } })
      .populate('technicianId', 'name email')
  ),

  findByTechnician: technicianId => populateHistory(
    Intervention.find({ technicianId })
      .populate('site')
      .sort({ createdAt: -1 })
  ),

  findBySite: siteId => populateHistory(
    Intervention.find({ site: siteId })
      .populate('technicianId', 'name email')
      .sort({ createdAt: -1 })
  ),

  findUnassigned: () => Intervention.find({ status: 'notAssigned' })
    .populate('site')
    .sort({ createdAt: -1 }),

  create: data => Intervention.create(data),

  update: (id, updates) => Intervention.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true
  }).populate('site').populate('technicianId', 'name email'),

  assignTechnician: (id, technicianId, actorId) => Intervention.findOneAndUpdate(
    { _id: id, status: 'notAssigned', technicianId: null },
    {
      $set: { technicianId, status: 'assigned' },
      $push: {
        history: {
          action: 'assigned',
          actor: actorId,
          status: 'assigned',
          createdAt: new Date()
        }
      }
    },
    { new: true, runValidators: true }
  ).populate('site').populate('technicianId', 'name email'),

  updateStatus: (id, status, actorId, previousStatus) => Intervention.findOneAndUpdate(
    { _id: id, technicianId: actorId, status: previousStatus },
    {
      $set: { status },
      $push: {
        history: {
          action: status === 'in_progresse' ? 'started' : 'completed',
          actor: actorId,
          status,
          createdAt: new Date()
        }
      }
    },
    { new: true, runValidators: true }
  ).populate('site').populate('technicianId', 'name email'),

  delete: id => Intervention.findByIdAndDelete(id)
};
