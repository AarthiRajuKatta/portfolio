import mongoose from 'mongoose';

export const SOCIAL_ICON_OPTIONS = [
  'github',
  'instagram',
  'youtube',
  'whatsapp',
  'facebook',
  'browser',
];

const socialMediaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    icon: {
      type: String,
      enum: SOCIAL_ICON_OPTIONS,
      default: 'browser',
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SocialMedia =
  mongoose.models.SocialMedia || mongoose.model('SocialMedia', socialMediaSchema);
