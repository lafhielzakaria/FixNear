import mongoose from 'mongoose';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const locationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: coordinates => {
          if (!Array.isArray(coordinates) || coordinates.length !== 2) return false;
          const [longitude, latitude] = coordinates;
          return Number.isFinite(longitude)
            && Number.isFinite(latitude)
            && longitude >= -180
            && longitude <= 180
            && latitude >= -90
            && latitude <= 90;
        },
        message: 'Coordinates must use [longitude, latitude] with valid ranges'
      }
    }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must contain at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [254, 'Email cannot exceed 254 characters'],
      match: [emailRegex, 'Invalid email address']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [7, 'Password must contain at least 7 characters']
    },
    role: {
      type: String,
      enum: {
        values: ['client', 'technician'],
        message: 'Role must be client or technician'
      },
      required: [true, 'Role is required']
    },
    location: {
      type: locationSchema,
      default: undefined
    }
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
