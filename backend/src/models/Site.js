import mongoose from 'mongoose';

const pointSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Point'],
      required: [true, 'Location type is required']
    },
    coordinates: {
      type: [Number],
      required: [true, 'Coordinates are required'],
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

const siteSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must contain at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      minlength: [5, 'Address must contain at least 5 characters'],
      maxlength: [255, 'Address cannot exceed 255 characters']
    },
    sector: { type: mongoose.Schema.Types.ObjectId, ref: 'Sector', required: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    location: { type: pointSchema, required: [true, 'Location is required'] }
  },
  { timestamps: true }
);

export default mongoose.model('Site', siteSchema);
