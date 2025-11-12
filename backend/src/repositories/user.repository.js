import User from "../models/user.model.js";

export const UserRepo = {
  findByEmail: (email) => User.findOne({ email }),
  findById: (id) => User.findById(id),
  create: (payload) => User.create(payload),
  updateById: (id, data) => User.findByIdAndUpdate(id, data, { new: true }),
};
