import mongoose from 'mongoose';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    }
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
