import User from '../models/User.js';

export const authRepository = {
  findAll: () => User.find(),

  findById: id => User.findById(id),

  findByEmail: email => User.findOne({ email: email.toLowerCase().trim() }),

  create: user => User.create(user),

  update: (id, updates) => User.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true
  }),

  delete: id => User.findByIdAndDelete(id)
};
