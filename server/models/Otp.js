import mongoose from 'mongoose';
export default mongoose.model('Otp', new mongoose.Schema({
  phone: { type: String, unique: true },
  name: String, password: String, code: String,
  attempts: Number,
  createdAt: { type: Date, expires: 300 }
}));
