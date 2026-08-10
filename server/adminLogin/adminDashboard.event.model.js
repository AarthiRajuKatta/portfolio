import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['Meeting', 'Birthday', 'Holiday', 'Deadline', 'Reminder'],
      default: 'Reminder',
    },
    date: { type: String, required: true },
    time: { type: String, default: 'All day' },
    createdBy: { type: String, default: '' },
  },
  { timestamps: true }
);

eventSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
});

export const Event =
  mongoose.models.AdminDashboardEvent || mongoose.model('AdminDashboardEvent', eventSchema);
