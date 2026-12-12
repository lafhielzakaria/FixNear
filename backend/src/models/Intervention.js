import mongoose from 'mongoose';

const historySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ['created', 'assigned', 'started', 'completed'],
      required: true
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['notAssigned', 'assigned', 'in_progresse', 'done'],
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: true }
);

const interventionSchema = new mongoose.Schema(
  {
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    history: {
      type: [historySchema],
      default: []
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must contain at least 10 characters'],
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Site',
      required: [true, 'Site is required']
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [2, 'Title must contain at least 2 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    status: {
      type: String,
      enum: ['notAssigned', 'assigned', 'in_progresse', 'done'],
      default: 'notAssigned'
    }
  },
  { timestamps: true }
);

export default mongoose.model('Intervention', interventionSchema);
