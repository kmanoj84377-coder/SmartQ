import mongoose from 'mongoose';
const { Schema } = mongoose;
export default mongoose.model('User', new Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['customer', 'staff', 'orgadmin', 'superadmin'], default: 'customer' },
  org: { type: Schema.Types.ObjectId },
  service: { type: Schema.Types.ObjectId }
}, { timestamps: true }));
