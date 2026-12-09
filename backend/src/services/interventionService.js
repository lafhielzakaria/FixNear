import Intervention from '../models/Intervention.js';

export const interventionService = {
  findAll: () => Intervention.find().populate('site').populate('technicianId', 'name email').sort({ createdAt: -1 }),
  
  findById: id => Intervention.findById(id).populate('site').populate('technicianId', 'name email'),
  
  findByTechnician: technicianId => Intervention.find({ technicianId }).populate('site').sort({ createdAt: -1 }),
  
  findBySite: siteId => Intervention.find({ site: siteId }).populate('technicianId', 'name email').sort({ createdAt: -1 }),
  
  findUnassigned: () => Intervention.find({ status: 'notAssigned' }).populate('site').sort({ createdAt: -1 }),
  
  create: data => Intervention.create(data),
  
  update: (id, updates) => Intervention.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).populate('site').populate('technicianId', 'name email'),
  
  assignTechnician: (id, technicianId) => Intervention.findByIdAndUpdate(id, { technicianId, status: 'assigned' }, { new: true, runValidators: true }).populate('site').populate('technicianId', 'name email'),
  
  updateStatus: (id, status) => Intervention.findByIdAndUpdate(id, { status }, { new: true, runValidators: true }).populate('site').populate('technicianId', 'name email'),
  
  delete: id => Intervention.findByIdAndDelete(id)
};