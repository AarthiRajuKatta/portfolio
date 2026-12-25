export const CASE_STUDY_BEAT_KEYS = [
  'problem',
  'constraints',
  'architecture',
  'implementation',
  'challenges',
  'solution',
  'results',
];

export const CASE_STUDY_BEATS = [
  { key: 'problem', num: '01', label: 'Problem', prompt: 'What was broken?' },
  {
    key: 'constraints',
    num: '02',
    label: 'Constraints',
    prompt: 'Users? Performance? Security? Cost? Legacy system?',
  },
  { key: 'architecture', num: '03', label: 'Architecture', prompt: 'How did you design it?' },
  {
    key: 'implementation',
    num: '04',
    label: 'Implementation',
    prompt: 'What did you personally build?',
  },
  { key: 'challenges', num: '05', label: 'Challenges', prompt: 'What went wrong?' },
  { key: 'solution', num: '06', label: 'Solution', prompt: 'How did you solve it?' },
  { key: 'results', num: '07', label: 'Results', prompt: 'Numbers.' },
];

export const DEFAULT_CASE_SETTINGS = {
  sectionLabel: 'Case Studies',
  titleStrike: 'Screenshots.',
  titleRest: 'the engineering.',
  lede: 'Problem, constraints, architecture, and the numbers—engineering thinking, not just UI.',
};

export function beatMeta(key) {
  return CASE_STUDY_BEATS.find((item) => item.key === key) || CASE_STUDY_BEATS[0];
}
