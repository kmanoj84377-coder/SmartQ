import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const id = { type: Schema.Types.ObjectId, required: true };
const name = { type: String, required: true };
export const Branch = model('Branch', new Schema({ org: id, name }));
export const Department = model('Department', new Schema({ org: id, branch: id, name }));
export const Service = model('Service', new Schema({ org: id, department: id, name, mode: { type: String, enum: ['queue', 'slot'], default: 'queue' } }));
