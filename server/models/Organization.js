import mongoose from 'mongoose';
export default mongoose.model('Organization', new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['clinic', 'bank', 'salon', 'government'], required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'suspended'], default: 'pending' }
}, { timestamps: true }));
