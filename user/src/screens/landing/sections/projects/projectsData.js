export const PROJECTS = [
  {
    id: 'paysphere',
    name: 'PaySphere HRMS',
    category: 'SaaS · HR & Payroll',
    icon: 'building',
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
    ],
    technologies: ['React', 'Node.js', 'Express', 'SQL', 'AWS'],
    architecture: ['React', 'Node.js', 'Express', 'SQL', 'AWS'],
    summary:
      'A multi-tenant SaaS payroll and HR platform built for enterprises that need compliance, clarity, and automation in one system.',
    details: {
      role: 'Full Stack Engineer',
      timeline: '8 months',
      team: 'Cross-functional product squad',
      status: 'Production',
    },
    caseStudy:
      'HR teams were stuck in spreadsheets—payroll errors, statutory gaps, and no shared source of truth across tenants. PaySphere replaced fragmented tools with a single multi-tenant platform for employee lifecycle, attendance, payroll, and compliance.',
    deepDive:
      'The product centers on tenant isolation, role-based access, and workflow automation. Each module—employees, attendance, payroll, PF/ESI/PT—shares a consistent permission model so finance, HR, and managers operate safely in the same system.',
    insideTheBuild: [
      'Tenant-aware data boundaries and shared service layer',
      'Attendance → payroll calculation pipeline',
      'Statutory modules for PF / ESI / PT',
      'Role-based permissions across HR and finance roles',
      'Automated approval and payout workflows',
    ],
    engineering:
      'Built as a React frontend with a Node/Express API and SQL persistence, deployed on AWS. The architecture favors clear domain modules, transactional payroll runs, and auditable state changes for compliance-heavy flows.',
    breakdown: [
      { title: 'Problem', body: 'Manual payroll and compliance work created risk and slow month-end cycles.' },
      { title: 'Solution', body: 'One multi-tenant HRMS covering people, attendance, payroll, and statutory rules.' },
      { title: 'Delivery', body: 'Shipped modular releases—core HR first, then payroll, then automation.' },
    ],
    impact: [
      { value: '60%+', label: 'Less manual HR ops' },
      { value: '5K+', label: 'Employees supported' },
      { value: '40+', label: 'Workflows automated' },
    ],
  },
  {
    id: 'medai',
    name: 'MedAI Care',
    category: 'Healthcare · AI',
    icon: 'pulse',
    image:
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1581595220892-b0739db3b8c5?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80',
    ],
    technologies: ['Flutter', 'Node.js', 'Python', 'SQL'],
    architecture: ['Flutter', 'Node.js', 'Python', 'SQL', 'Cloud'],
    summary:
      'An AI-assisted clinical workflow platform that reduces documentation load and speeds triage without breaking hospital process.',
    details: {
      role: 'Mobile + Backend Engineer',
      timeline: '6 months',
      team: 'Clinicians + engineering',
      status: 'Pilot / Production-ready',
    },
    caseStudy:
      'Clinicians spent hours on notes and triage. MedAI Care embeds AI assistance into existing care workflows—structuring documentation and prioritizing cases while keeping humans in control.',
    deepDive:
      'The system combines a Flutter clinical client with Node APIs and Python inference services. Security, audit logging, and role boundaries were first-class requirements from day one.',
    insideTheBuild: [
      'Triage prioritization assistance',
      'Structured clinical note generation',
      'Secure patient data flows',
      'Role-based hospital access',
      'Audit-ready activity logs',
    ],
    engineering:
      'Separated inference from transactional APIs so model updates never block care workflows. Mobile UX focused on speed under pressure—short paths, clear confirmations, offline-tolerant drafts.',
    breakdown: [
      { title: 'Problem', body: 'Documentation and triage consumed clinician time and delayed care.' },
      { title: 'Solution', body: 'AI assist for notes and triage inside real hospital workflows.' },
      { title: 'Delivery', body: 'Pilot with clinical feedback loops, then harden for production controls.' },
    ],
    impact: [
      { value: '35%', label: 'Faster documentation' },
      { value: '2×', label: 'Triage throughput' },
      { value: '99.9%', label: 'Uptime target' },
    ],
  },
  {
    id: 'commerce',
    name: 'Orbit Commerce',
    category: 'E-commerce · Platform',
    icon: 'cart',
    image:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=1200&q=80',
    ],
    technologies: ['Next.js', 'Node.js', 'Redis', 'SQL'],
    architecture: ['Next.js', 'Node.js', 'Redis', 'SQL', 'CDN'],
    summary:
      'A performance-first commerce engine for catalog, checkout, and operations when conversion and reliability both matter.',
    details: {
      role: 'Full Stack Engineer',
      timeline: '5 months',
      team: 'Product + growth',
      status: 'Production',
    },
    caseStudy:
      'Storefronts were slow, checkout dropped off, and inventory drifted across channels. Orbit Commerce unified catalog and checkout with caching and CDN-backed delivery.',
    deepDive:
      'Focused on LCP, checkout friction, and operational truth. Redis caching and edge delivery keep pages fast while SQL remains the source of truth for orders and stock.',
    insideTheBuild: [
      'Unified product catalog',
      'Checkout optimization',
      'Inventory sync across channels',
      'Order orchestration',
      'Admin analytics',
    ],
    engineering:
      'Next.js storefront with Node services, Redis for hot paths, and CDN caching for media/product pages. Designed for peak traffic without sacrificing inventory correctness.',
    breakdown: [
      { title: 'Problem', body: 'Slow storefronts and broken inventory sync hurt conversion.' },
      { title: 'Solution', body: 'One performance-first commerce stack for shoppers and ops.' },
      { title: 'Delivery', body: 'Ship storefront performance first, then deepen ops tooling.' },
    ],
    impact: [
      { value: '28%', label: 'Higher conversion' },
      { value: '1.8s', label: 'Median LCP' },
      { value: '3×', label: 'Peak traffic handled' },
    ],
  },
  {
    id: 'fleet',
    name: 'FieldSync',
    category: 'Enterprise · Operations',
    icon: 'map',
    image:
      'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?auto=format&fit=crop&w=1200&q=80',
    ],
    technologies: ['React', 'Flutter', 'Node.js', 'WebSockets'],
    architecture: ['React', 'Flutter', 'Node.js', 'WebSockets', 'SQL'],
    summary:
      'A realtime field operations platform connecting dispatch, mobile crews, and managers with live job state.',
    details: {
      role: 'Full Stack / Mobile Lead',
      timeline: '7 months',
      team: 'Ops + engineering',
      status: 'Production',
    },
    caseStudy:
      'Field teams and HQ worked on disconnected tools—missed SLAs and opaque job status. FieldSync made job state live across dispatch consoles and mobile crews.',
    deepDive:
      'Realtime WebSocket updates power the dispatch board while Flutter clients stay usable offline and sync when connectivity returns.',
    insideTheBuild: [
      'Live job tracking',
      'Dispatch console',
      'Offline-ready mobile flows',
      'SLA alerts',
      'Automated reporting',
    ],
    engineering:
      'Event-driven job state over WebSockets, SQL for durable records, and mobile-first conflict handling for unreliable networks.',
    breakdown: [
      { title: 'Problem', body: 'Disconnected tools caused missed SLAs and blind spots.' },
      { title: 'Solution', body: 'One realtime system for crews, dispatch, and managers.' },
      { title: 'Delivery', body: 'Realtime core first, then SLA automation and reporting.' },
    ],
    impact: [
      { value: '45%', label: 'Fewer missed SLAs' },
      { value: '10+', label: 'Teams coordinated' },
      { value: '70%', label: 'Less report time' },
    ],
  },
  {
    id: 'ledger',
    name: 'ClearLedger',
    category: 'FinTech · Automation',
    icon: 'ledger',
    image:
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1600&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1553729459-efe14ef6055d?auto=format&fit=crop&w=1200&q=80',
    ],
    technologies: ['React', 'Node.js', 'Express', 'SQL'],
    architecture: ['React', 'Node.js', 'Express', 'SQL', 'S3'],
    summary:
      'A finance automation workspace for reconciliations, approvals, and audit-ready trails.',
    details: {
      role: 'Full Stack Engineer',
      timeline: '4 months',
      team: 'Finance stakeholders + eng',
      status: 'Production',
    },
    caseStudy:
      'Month-end closes dragged through spreadsheet reconciliations and unclear approvals. ClearLedger automated matching and made ownership visible at every step.',
    deepDive:
      'Reconciliation rules, approval chains, and export packs were designed around auditability—every change has an owner and a trail.',
    insideTheBuild: [
      'Reconciliation engine',
      'Approval workflows',
      'Audit trails',
      'Export & compliance packs',
      'Role-based finance access',
    ],
    engineering:
      'Express APIs with transactional matching jobs, React workspace for reviewers, and S3-backed export artifacts for compliance packs.',
    breakdown: [
      { title: 'Problem', body: 'Slow closes and fuzzy approval trails blocked finance teams.' },
      { title: 'Solution', body: 'Automated matches with clear approvals and audit history.' },
      { title: 'Delivery', body: 'Matching engine first, then approvals and compliance exports.' },
    ],
    impact: [
      { value: '50%', label: 'Faster close cycles' },
      { value: '90%', label: 'Fewer manual matches' },
      { value: '100%', label: 'Approval visibility' },
    ],
  },
];

export function getProjectById(id) {
  return PROJECTS.find((project) => project.id === id) || null;
}
