import mongoose from 'mongoose';
const { Schema } = mongoose;
const token = new Schema({
  service: { type: Schema.Types.ObjectId, required: true },
  customer: { type: Schema.Types.ObjectId, ref: 'User' },
  day: String,
  number: Number, calledAt: Date,
  status: { type: String, enum: ['waiting', 'called', 'serving', 'done', 'skipped', 'noshow'], default: 'waiting' }
}, { timestamps: true });
export const Token = mongoose.model('Token', token);
export const Counter = mongoose.model('Counter', new Schema({ _id: String, seq: Number }));
