const AI_TOOLS = [
  { name: 'Grok', glyph: 'G', caption: 'AI assistant', accent: '#5b667a' },
  { name: 'Claude', glyph: 'C', caption: 'AI assistant', accent: '#aa7653' },
  { name: 'OpenAI', glyph: 'AI', caption: 'AI platform', accent: '#648b78' },
  { name: 'GPT-6', glyph: 'GPT', caption: 'AI model', accent: '#638175' },
  { name: 'Gemini', glyph: 'G', caption: 'AI model', accent: '#6281ad' },
  { name: 'Gamma', glyph: 'G', caption: 'AI presentations', accent: '#8874a2' },
  { name: 'Perplexity', glyph: 'P', caption: 'AI search', accent: '#578998' },
  { name: 'Copilot', glyph: 'Co', caption: 'AI coding assistant', accent: '#6082a0' },
];

const ENGINEERING_STACK = [
  { name: 'React', glyph: 'R', caption: 'Frontend', accent: '#5586b9' },
  { name: 'JavaScript', glyph: 'JS', caption: 'Frontend', accent: '#b38b34' },
  { name: 'UI systems', glyph: 'UI', caption: 'Frontend', accent: '#557eae' },
  { name: 'HTML & CSS', glyph: '</>', caption: 'Frontend', accent: '#bd704c' },
  { name: 'Node.js', glyph: 'N', caption: 'Backend', accent: '#648253' },
  { name: 'Express', glyph: 'EX', caption: 'Backend', accent: '#6f6a5b' },
  { name: 'REST APIs', glyph: 'API', caption: 'Backend', accent: '#8874a2' },
  { name: 'Flutter', glyph: 'F', caption: 'Mobile', accent: '#4e91a6' },
  { name: 'Dart', glyph: 'D', caption: 'Mobile', accent: '#4c85a5' },
  { name: 'Mobile UI', glyph: 'UI', caption: 'Mobile', accent: '#648c7a' },
  { name: 'SQL', glyph: 'SQL', caption: 'Databases', accent: '#a77854' },
  { name: 'Supabase', glyph: 'SB', caption: 'Databases', accent: '#648b65' },
  { name: 'Data modeling', glyph: 'DM', caption: 'Databases', accent: '#7c8061' },
  { name: 'AWS', glyph: 'AWS', caption: 'Cloud & DevOps', accent: '#ad7f43' },
  { name: 'Git', glyph: 'GIT', caption: 'Cloud & DevOps', accent: '#bd684f' },
  { name: 'CI/CD', glyph: 'CI', caption: 'Cloud & DevOps', accent: '#7c83a1' },
  { name: 'Python', glyph: 'Py', caption: 'AI & ML', accent: '#55869c' },
  { name: 'AI / ML', glyph: 'AI', caption: 'AI & ML', accent: '#9374a0' },
  { name: 'LLM solutions', glyph: 'LLM', caption: 'AI & ML', accent: '#8c769d' },
  { name: 'System design', glyph: 'SD', caption: 'Core Engineering', accent: '#887d56' },
  { name: 'Architecture', glyph: 'ARC', caption: 'Core Engineering', accent: '#77718f' },
  { name: 'Testing', glyph: 'TST', caption: 'Core Engineering', accent: '#668373' },
  { name: 'Qubits', glyph: 'Q', caption: 'Quantum Exploration', accent: '#777b9d' },
  { name: 'Quantum circuits', glyph: 'QC', caption: 'Quantum Exploration', accent: '#78768f' },
];

export const DEFAULT_EXPERTISE_CARDS = [
  ...AI_TOOLS.map((card, order) => ({
    ...card,
    id: `default-ai-${order}`,
    track: 'ai',
    order,
    isActive: true,
  })),
  ...ENGINEERING_STACK.map((card, order) => ({
    ...card,
    id: `default-stack-${order}`,
    track: 'stack',
    order,
    isActive: true,
  })),
];
