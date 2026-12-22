import mongoose from 'mongoose';
const { Schema } = mongoose;
const s = new Schema({
  service: { type: Schema.Types.ObjectId, ref: 'Service' },
  customer: { type: Schema.Types.ObjectId, ref: 'User' },
  date: String, time: String, seat: Number, checkedInAt: Date,
  status: { type: String, default: 'booked' }
}, { timestamps: true });
const active = { unique: true, partialFilterExpression: { status: 'booked' } };
s.index({ service: 1, date: 1, time: 1, seat: 1 }, active);
s.index({ customer: 1, date: 1, time: 1 }, active);
export default mongoose.model('Appointment', s);

