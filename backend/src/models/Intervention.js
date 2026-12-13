import mongoose from 'mongoose';

const interventionSchema = new mongoose.Schema(
  {
    technicianId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    notes: {
      type: [
        new mongoose.Schema(
          {
            text: {
              type: String,
              required: [true, 'Note text is required'],
              trim: true
            }
          },
          { timestamps: true }
        )
      ],
      default: []
    },
    history: {
      type: [
        new mongoose.Schema(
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
            }
          },
          { timestamps: true }
        )
      ],
      default: []
    },
    description:{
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
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: coordinates =>
            Array.isArray(coordinates) &&
            coordinates.length === 2 &&
            coordinates.every(Number.isFinite),
          message: 'Coordinates must contain longitude and latitude'
        }
      }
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

interventionSchema.index({ location: '2dsphere' });

export default mongoose.model('Intervention', interventionSchema);
