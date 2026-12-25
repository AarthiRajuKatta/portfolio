const API_BASE = process.env.REACT_APP_API_URL || 'http://127.0.0.1:5000';

export const DEFAULT_JOURNEY_MILESTONES = [
  {
    id: 'tilicho-labs',
    company: 'Tilicho Labs',
    role: 'Internship',
    chapter: 'First ascent',
    detail: 'A first step into professional software engineering and the start of a bigger climb.',
    location: '',
    progress: 15,
    link: '',
    isActive: true,
  },
  {
    id: 'dmey-software-solutions',
    company: 'DMEY Software Solutions',
    role: 'Full Stack Developer & Technical Trainer',
    chapter: 'Build and share',
    detail: 'Growing across full-stack development while sharing technical knowledge with others.',
    location: '',
    progress: 40,
    link: '',
    isActive: true,
  },
  {
    id: 'datapro-computers',
    company: 'Datapro Computers Pvt. Ltd.',
    role: 'Software Developer (R&D)',
    chapter: 'Explore what is possible',
    detail: 'Working across software development and research, turning technical ideas into practice.',
    location: '',
    progress: 65,
    link: '',
    isActive: true,
  },
  {
    id: 'current-journey',
    company: 'Current Journey',
    role: 'Engineering, Team Leadership & AI-powered Solutions',
    chapter: 'The next ascent',
    detail: 'Bringing engineering, people, and intelligent solutions together for what comes next.',
    location: '',
    progress: 89,
    link: '',
    isActive: true,
  },
];

export async function fetchPublicJourneyMilestones() {
  try {
    const response = await fetch(`${API_BASE}/api/engineering-journey`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || 'Failed to load engineering journey');
    }
    if (!Array.isArray(data.milestones)) {
      throw new Error('The engineering journey response is invalid');
    }
    return data.milestones;
  } catch (error) {
    console.error('Unable to load the engineering journey; using the portfolio defaults.', error);
    return DEFAULT_JOURNEY_MILESTONES;
  }
}
