import mongoose from 'mongoose';

const statSchema = new mongoose.Schema(
  {
    value: { type: String, default: '', trim: true },
    label: { type: String, default: '', trim: true },
    place: {
      type: String,
      enum: ['top', 'mid', 'bottom'],
      default: 'top',
    },
  },
  { _id: false }
);

const roleSchema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true },
    tagline: { type: String, default: '', trim: true },
    body: { type: String, default: '', trim: true },
    order: { type: Number, default: 0 },
    stats: {
      type: [statSchema],
      default: () => [
        { value: '', label: '', place: 'top' },
        { value: '', label: '', place: 'mid' },
        { value: '', label: '', place: 'bottom' },
      ],
    },
  },
  { _id: true }
);

const aboutControlSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    introPrefix: { type: String, default: 'I AM A,', trim: true },
    contactTitle: { type: String, default: 'Contact', trim: true },
    contactCopy: {
      type: String,
      default:
        'Open to collaborations, product builds, and thoughtful engineering conversations.',
      trim: true,
    },
    hireMeLabel: { type: String, default: 'Hire me', trim: true },
    downloadCvLabel: { type: String, default: 'Download CV', trim: true },
    resumeFileName: { type: String, default: '' },
    resumeOriginalName: { type: String, default: '' },
    roles: { type: [roleSchema], default: [] },
  },
  { timestamps: true }
);

// Drop cached old model so schema changes apply cleanly on restart
if (mongoose.models.AboutControl) {
  delete mongoose.models.AboutControl;
}

export const AboutControl = mongoose.model('AboutControl', aboutControlSchema);

export const DEFAULT_ABOUT = {
  introPrefix: 'I AM A,',
  contactTitle: 'Contact',
  contactCopy:
    'Open to collaborations, product builds, and thoughtful engineering conversations.',
  hireMeLabel: 'Hire me',
  downloadCvLabel: 'Download CV',
  resumeFileName: '',
  resumeOriginalName: '',
  roles: [
    {
      role: 'Full Stack Software Engineer',
      tagline: 'Building enterprise applications & AI-powered solutions.',
      body: 'I build scalable web and mobile applications across HRTech, enterprise management, e-commerce, and healthcare. At Datapro Computers Pvt Ltd, I lead development initiatives, work directly with clients, and ship production-grade software—from a ₹3L+ enterprise platform to AI-powered healthcare systems—while mentoring aspiring engineers along the way.',
      order: 0,
      stats: [
        { value: '300+', label: 'Engineers Mentored', place: 'top' },
        { value: '10+', label: 'Developers Led', place: 'mid' },
        { value: '₹3L+', label: 'Enterprise Platform', place: 'bottom' },
      ],
    },
    {
      role: 'Flutter Developer',
      tagline: 'Crafting smooth, cross-platform mobile products.',
      body: 'I design and ship Flutter apps that feel native on every device—clean architecture, responsive UI, and reliable performance. From concept to release, I connect mobile experiences with Node.js backends, secure APIs, and real-world business workflows so users get speed without compromise.',
      order: 1,
      stats: [
        { value: 'iOS +', label: 'Android Delivery', place: 'top' },
        { value: 'API', label: 'First Mobile Builds', place: 'mid' },
        { value: 'UI/UX', label: 'Pixel-smooth Flows', place: 'bottom' },
      ],
    },
    {
      role: 'Team Lead',
      tagline: 'Guiding teams that ship with clarity and impact.',
      body: 'I lead cross-functional squads of developers and testers, align delivery with client goals, and keep quality high under real deadlines. Mentoring 300+ aspiring engineers has shaped how I coach teams—clear ownership, strong reviews, and software that creates measurable business outcomes.',
      order: 2,
      stats: [
        { value: '10+', label: 'Team Members Led', place: 'top' },
        { value: '300+', label: 'Engineers Mentored', place: 'mid' },
        { value: 'Client', label: 'First Delivery', place: 'bottom' },
      ],
    },
  ],
};
