import Site from '../models/Site.js';

export const siteRepository = {
  findByClient: clientId => Site.find({ client: clientId }).populate('sector').sort({ createdAt: -1 }),
  findById: id => Site.findById(id).populate('sector'),
  findOwnedByClient: (id, clientId) => Site.findOne({ _id: id, client: clientId }).populate('sector'),
  create: site => Site.create(site),
  update: (id, updates) => Site.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true
  }).populate('sector'),
  delete: id => Site.findByIdAndDelete(id)
};
