import mongoose from 'mongoose';
export const statuses = ['todo', 'in-progress', 'done'];
export const priorities = ['low', 'medium', 'high'];
export function validDate(value) {
  if (value === null) return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}
const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    status: { type: String, enum: statuses, default: 'todo', required: true },
    priority: {
      type: String,
      enum: priorities,
      default: 'medium',
      required: true,
    },
    dueDate: {
      type: String,
      default: null,
      validate: { validator: validDate, message: 'Invalid calendar date' },
    },
  },
  { timestamps: true, versionKey: false },
);
taskSchema.index({ status: 1, updatedAt: -1, _id: -1 });
export const Task = mongoose.model('Task', taskSchema);
