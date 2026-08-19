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
    summary:
      'A multi-tenant SaaS payroll and HR platform built for enterprises that need compliance, clarity, and automation in one system.',
    tagline: 'Payroll, HR, and statutory compliance in one multi-tenant system.',
    overview:
      'PaySphere replaced spreadsheet-driven HR with a single platform for employee lifecycle, attendance, payroll, and PF/ESI/PT. I owned the full stack—from tenant isolation and payroll calculation to the React workspace teams actually use at month-end.',
    constraints:
      'Statutory accuracy, tenant isolation, and month-end performance had to hold from day one—no “we’ll harden it later.”',
    caseStudy: {
      featured: true,
      problem:
        'HR teams ran payroll in spreadsheets. Errors, statutory gaps, and no shared source of truth across companies.',
      constraints:
        'Statutory accuracy (PF/ESI/PT), tenant isolation, and month-end performance had to hold from day one—no hardening later.',
      architecture:
        'Shared multi-tenant app with tenant-aware data boundaries, session + RBAC, and a centralized payroll engine. Cache read-heavy summaries; never cache payroll writes.',
      implementation:
        'I owned the full stack: tenant isolation, the payroll calculation pipeline, attendance lock, and the React workspace teams actually use at month-end.',
      challenges:
        'Many companies needed isolated data in one codebase. Statutory math was complex. Approvals were slow and manual.',
      solution:
        'Tenant-aware queries and permissions in the service layer. Transactional, auditable payroll runs. Workflow automation for approvals and payouts.',
      results: [
        'API response time reduced from 850ms → 210ms',
        'Manual attendance processing reduced by 70%',
        'Payroll accuracy at 98%',
      ],
    },
    facts: {
      role: 'Full Stack Engineer',
      team: 'Cross-functional product squad',
      duration: '8 months',
      status: 'Production',
    },
    path: [
      {
        label: 'The Problem',
        body: 'HR teams ran payroll in spreadsheets. Errors, statutory gaps, and no shared source of truth across companies.',
      },
      {
        label: 'The Goal',
        body: 'One multi-tenant HRMS covering people, attendance, payroll, and compliance—with auditability built in.',
      },
      {
        label: 'My Approach',
        body: 'Ship core HR first, then a transactional payroll engine, then automation—keeping tenant boundaries strict at every layer.',
      },
    ],
    flow: [
      { label: 'Client', tech: 'React' },
      { label: 'API', tech: 'Node.js' },
      { label: 'Services', tech: 'Express' },
      { label: 'Database', tech: 'SQL' },
      { label: 'Cloud', tech: 'AWS' },
    ],
    decisions: [
      {
        title: 'Multi-Tenant Architecture',
        why: 'Multiple companies needed isolated data without running a separate stack per tenant.',
        decision: 'Shared application with tenant-aware data boundaries and a consistent permission model.',
        tradeoff: 'More discipline on every query, in exchange for one codebase and faster product iteration.',
      },
      {
        title: 'Authentication',
        why: 'HR, finance, and managers needed different access inside the same tenant.',
        decision: 'Session auth plus role-based access across employee, attendance, payroll, and statutory modules.',
        tradeoff: 'Permission checks live in the service layer, not just the UI—slightly more work, much safer.',
      },
      {
        title: 'Caching',
        why: 'Month-end reports and dashboards hit the same aggregates repeatedly.',
        decision: 'Cache read-heavy summaries; keep payroll runs fully transactional and uncached.',
        tradeoff: 'Some reads can lag a few seconds after writes. Payroll correctness is never traded for speed.',
      },
      {
        title: 'Scalability',
        why: 'Tenant count and employee volume would grow without a rewrite.',
        decision: 'Indexed tenant keys, modular domain services, and async workflows for approvals and payouts.',
        tradeoff: 'Not fully event-driven yet. The data layer is ready; the processing model can evolve next.',
      },
    ],
    journey: [
      {
        title: 'Problem',
        body: 'Payroll accuracy and statutory filings were failing under manual process. Month-end was slow and risky.',
      },
      {
        title: 'Investigation',
        body: 'Mapped attendance → payroll → PF/ESI/PT and found the real bottleneck: no single calculation engine, and no tenant-safe data model.',
      },
      {
        title: 'Decision',
        body: 'Centralize payroll math, isolate tenants at the data layer, and automate approvals instead of adding more admin screens.',
      },
      {
        title: 'Implementation',
        body: 'Built a tenant-aware API, a payroll calculation pipeline, and role-based React modules that share one permission model.',
      },
      {
        title: 'Result',
        body: 'Production HRMS with automated workflows, auditable payroll runs, and far less manual ops at month-end.',
      },
    ],
    challenges: [
      {
        challenge: 'Multiple companies needed isolated data',
        solution: 'Tenant-aware architecture with shared services and strict data boundaries.',
      },
      {
        challenge: 'Payroll calculations were complex',
        solution: 'Centralized calculation engine with transactional, auditable runs.',
      },
      {
        challenge: 'Manual processes were slow',
        solution: 'Workflow automation for approvals, attendance lock, and payouts.',
      },
    ],
    metrics: [
      { before: '850ms', after: '210ms', label: 'API Response' },
      { before: '100%', after: '30%', label: 'Manual Processing' },
      { value: '98%', label: 'Payroll Accuracy' },
    ],
    quality: [
      { title: 'Security', items: ['Authentication', 'RBAC', 'Data Isolation', 'Validation'] },
      { title: 'Reliability', items: ['Testing', 'Error Handling', 'Logging', 'Monitoring'] },
      { title: 'DevOps', items: ['Git', 'CI/CD', 'Docker', 'NGINX', 'Cloud'] },
    ],
    impact: [
      { value: '1,000+', label: 'Users' },
      { value: '50+', label: 'Companies' },
      { value: '10+', label: 'Team' },
      { value: '70%', label: 'Less Manual Work' },
    ],
    learned: [
      'Architecture decisions matter early.',
      'Automation reduces operational complexity.',
      'Scalability starts at the data layer.',
      'Compliance features cannot be bolted on after launch.',
    ],
    next: [
      'Current System',
      'Event-driven processing',
      'Better observability',
      'Stronger automated testing',
      'Advanced caching',
      'Service separation where needed',
    ],
    links: { live: '', github: '' },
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
    summary:
      'An AI-assisted clinical workflow platform that reduces documentation load and speeds triage without breaking hospital process.',
    tagline: 'AI assistance inside real clinical workflows—not a chatbot on the side.',
    overview:
      'MedAI Care helps clinicians write structured notes and prioritize triage without leaving the care path. I built the Flutter client, Node APIs, and the boundary around Python inference so model updates never block care.',
    constraints:
      'Patient data, audit logs, and human-in-the-loop decisions were non-negotiable. Inference had to fail closed, not loudly.',
    caseStudy: {
      featured: true,
      problem:
        'Clinicians lost hours to notes and informal triage. Tools sat outside the workflow, so they were ignored.',
      constraints:
        'Patient data, audit logs, and human-in-the-loop decisions were non-negotiable. Inference had to fail closed, not loudly.',
      architecture:
        'Flutter client and Node as the system of record. Python inference isolated as its own service so model deploys never freeze clinical writes.',
      implementation:
        'I built the Flutter client, Node APIs, and the boundary around Python inference so model updates never block care.',
      challenges:
        'AI could not write the record unsupervised. Model deploys threatened uptime. Access had to be provable later.',
      solution:
        'Confirm-to-commit on every suggestion. Fail-closed isolated inference. Role-based access plus audit-ready activity logs.',
      results: [
        'Average note time reduced from 12 min → 8 min',
        'Triage throughput 2×',
        '100% of AI suggestions require clinician confirmation',
      ],
    },
    facts: {
      role: 'Mobile + Backend Engineer',
      team: 'Clinicians + engineering',
      duration: '6 months',
      status: 'Pilot / Production-ready',
    },
    path: [
      {
        label: 'The Problem',
        body: 'Clinicians lost hours to notes and triage. Tools sat outside the workflow, so they were ignored.',
      },
      {
        label: 'The Goal',
        body: 'Embed AI into existing hospital process—faster documentation, clearer priority, humans still in control.',
      },
      {
        label: 'My Approach',
        body: 'Separate inference from transactional APIs. Design mobile UX for speed under pressure, with audit-ready logs.',
      },
    ],
    flow: [
      { label: 'Client', tech: 'Flutter' },
      { label: 'API', tech: 'Node.js' },
      { label: 'Services', tech: 'Python' },
      { label: 'Database', tech: 'SQL' },
      { label: 'Cloud', tech: 'Cloud' },
    ],
    decisions: [
      {
        title: 'Inference Isolation',
        why: 'Model latency and deploys could not freeze clinical writes.',
        decision: 'Python inference as a separate service; Node owns patient records and audit trails.',
        tradeoff: 'An extra hop. Care workflows stay up even if a model version is unhealthy.',
      },
      {
        title: 'Authentication',
        why: 'Hospitals need role boundaries across doctors, nurses, and admin staff.',
        decision: 'Role-based hospital access with session controls and audit-ready activity logs.',
        tradeoff: 'More auth work up front. Safer for clinical data and easier to prove later.',
      },
      {
        title: 'Human-in-the-loop',
        why: 'AI suggestions cannot silently become the medical record.',
        decision: 'Every generated note and triage hint requires explicit clinician confirmation.',
        tradeoff: 'One extra tap. Trust and liability stay with the clinician.',
      },
      {
        title: 'Offline-tolerant drafts',
        why: 'Wards do not have perfect connectivity.',
        decision: 'Local drafts that sync when the network returns, with conflict-safe merges.',
        tradeoff: 'Sync logic is harder than a pure online app. Clinicians can still finish a note.',
      },
    ],
    journey: [
      {
        title: 'Problem',
        body: 'Documentation load delayed care. Triage order was informal and hard to defend.',
      },
      {
        title: 'Investigation',
        body: 'Shadowed clinicians: the pain was context switching, not “we need more AI.”',
      },
      {
        title: 'Decision',
        body: 'Assist inside the existing flow. Keep inference off the transactional path. Log every suggestion.',
      },
      {
        title: 'Implementation',
        body: 'Flutter client for short paths, Node APIs for records, Python services for notes and triage scoring.',
      },
      {
        title: 'Result',
        body: 'Pilot-ready system with faster notes, clearer triage, and audit trails hospitals can stand behind.',
      },
    ],
    challenges: [
      {
        challenge: 'AI could not be allowed to write the record unsupervised',
        solution: 'Confirm-to-commit on every generated note and triage suggestion.',
      },
      {
        challenge: 'Model deploys threatened uptime',
        solution: 'Isolated inference service with fail-closed behavior.',
      },
      {
        challenge: 'Clinical data needed proof of access',
        solution: 'Role-based access plus audit-ready activity logs.',
      },
    ],
    metrics: [
      { before: '12 min', after: '8 min', label: 'Avg. note time' },
      { before: '1×', after: '2×', label: 'Triage throughput' },
      { value: '99.9%', label: 'Uptime target' },
    ],
    quality: [
      { title: 'Security', items: ['Authentication', 'RBAC', 'Audit logs', 'Encryption'] },
      { title: 'Reliability', items: ['Fail-closed AI', 'Draft sync', 'Error handling', 'Monitoring'] },
      { title: 'DevOps', items: ['Git', 'CI/CD', 'Containerized inference', 'Cloud'] },
    ],
    impact: [
      { value: '35%', label: 'Faster documentation' },
      { value: '2×', label: 'Triage throughput' },
      { value: '100%', label: 'Human confirmation' },
      { value: '99.9%', label: 'Uptime target' },
    ],
    learned: [
      'Clinical UX is a safety feature, not decoration.',
      'Inference belongs beside the system of record, not inside it.',
      'Audit logs are easier to design than to retrofit.',
      'Fail closed beats a clever fallback nobody trusts.',
    ],
    next: [
      'Current System',
      'Stronger evaluation harness',
      'Richer observability on inference',
      'Hospital SSO',
      'Tighter on-device draft encryption',
      'Ward-level analytics without leaking PHI',
    ],
    links: { live: '', github: '' },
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
    summary:
      'A performance-first commerce engine for catalog, checkout, and operations when conversion and reliability both matter.',
    tagline: 'A storefront that stays fast when traffic and inventory both spike.',
    overview:
      'Orbit Commerce unified catalog, checkout, and ops when slow pages and drifted stock were killing conversion. I focused on LCP, checkout friction, and a cache design that never lies about inventory.',
    constraints:
      'Peak traffic could not oversell stock. SQL stayed the source of truth; Redis and the CDN only accelerated reads.',
    caseStudy: {
      featured: true,
      problem:
        'Storefronts were slow, checkout dropped off, and inventory drifted across channels.',
      constraints:
        'Peak traffic could not oversell stock. SQL stayed the source of truth; Redis and the CDN only accelerated reads.',
      architecture:
        'Next.js storefront, Node checkout, Redis/CDN for hot catalog. SQL reservations at checkout so cache never lies about stock.',
      implementation:
        'I focused on LCP, a shorter validated checkout funnel, and a cache design that never lies about inventory.',
      challenges:
        'Cached catalog lied about stock during spikes. Product pages were origin-heavy. Checkout had too many failure points.',
      solution:
        'SQL reservations at checkout. CDN + Redis with explicit invalidation. Idempotent order creation and a shorter funnel.',
      results: [
        'Median LCP reduced from 3.4s → 1.8s',
        'Conversion up 28%',
        '3× peak traffic with 0 oversell incidents',
      ],
    },
    facts: {
      role: 'Full Stack Engineer',
      team: 'Product + growth',
      duration: '5 months',
      status: 'Production',
    },
    path: [
      {
        label: 'The Problem',
        body: 'Storefronts were slow, checkout dropped off, and inventory drifted across channels.',
      },
      {
        label: 'The Goal',
        body: 'One performance-first commerce stack for shoppers and operations.',
      },
      {
        label: 'My Approach',
        body: 'Ship storefront speed first, then checkout, then ops tooling—caching reads, never writes that move money or stock.',
      },
    ],
    flow: [
      { label: 'Client', tech: 'Next.js' },
      { label: 'API', tech: 'Node.js' },
      { label: 'Cache', tech: 'Redis' },
      { label: 'Database', tech: 'SQL' },
      { label: 'Edge', tech: 'CDN' },
    ],
    decisions: [
      {
        title: 'Edge + Redis caching',
        why: 'Product pages were paying full origin cost on every view.',
        decision: 'CDN for media and catalog HTML; Redis for hot product and session paths.',
        tradeoff: 'Invalidation has to be explicit. Conversion is worth the discipline.',
      },
      {
        title: 'Inventory truth',
        why: 'Cached stock numbers oversell during spikes.',
        decision: 'SQL reservations at checkout; cache is advisory until the order commits.',
        tradeoff: 'Checkout does one extra write. Oversell risk drops sharply.',
      },
      {
        title: 'Checkout path',
        why: 'Most drop-off lived between cart and payment.',
        decision: 'Fewer steps, server-validated cart, and idempotent order creation.',
        tradeoff: 'Less marketing flexibility in the funnel. Higher completed orders.',
      },
      {
        title: 'Scalability',
        why: 'Campaign traffic is bursty, not linear.',
        decision: 'Stateless Node services behind cache; SQL sized for write peaks, not page views.',
        tradeoff: 'Ops still need headroom on the database. The storefront no longer is the bottleneck.',
      },
    ],
    journey: [
      {
        title: 'Problem',
        body: 'Slow LCP and broken inventory sync were leaking revenue.',
      },
      {
        title: 'Investigation',
        body: 'Traced drop-off: product pages were origin-bound; checkout raced the stock table.',
      },
      {
        title: 'Decision',
        body: 'Cache what shoppers read. Reserve stock only when an order is real.',
      },
      {
        title: 'Implementation',
        body: 'Next.js storefront, Redis hot paths, CDN for catalog, SQL as the order and inventory ledger.',
      },
      {
        title: 'Result',
        body: 'Faster pages, higher conversion, and inventory that survives peak campaigns.',
      },
    ],
    challenges: [
      {
        challenge: 'Cached catalog lied about stock during spikes',
        solution: 'SQL reservations at checkout; cache stays read-only for availability hints.',
      },
      {
        challenge: 'Product pages were origin-heavy',
        solution: 'CDN + Redis for hot catalog paths, with explicit invalidation.',
      },
      {
        challenge: 'Checkout had too many failure points',
        solution: 'Idempotent order creation and a shorter, validated funnel.',
      },
    ],
    metrics: [
      { before: '3.4s', after: '1.8s', label: 'Median LCP' },
      { before: '1×', after: '3×', label: 'Peak traffic' },
      { value: '28%', label: 'Higher conversion' },
    ],
    quality: [
      { title: 'Security', items: ['Auth', 'Payment isolation', 'Input validation', 'Rate limits'] },
      { title: 'Reliability', items: ['Idempotent orders', 'Stock reservations', 'Error handling', 'Monitoring'] },
      { title: 'DevOps', items: ['Git', 'CI/CD', 'CDN', 'Redis', 'Cloud'] },
    ],
    impact: [
      { value: '28%', label: 'Higher conversion' },
      { value: '1.8s', label: 'Median LCP' },
      { value: '3×', label: 'Peak traffic' },
      { value: '0', label: 'Oversell incidents' },
    ],
    learned: [
      'Cache reads. Never cache the money path.',
      'LCP is a product metric, not just a lighthouse score.',
      'Inventory correctness is a checkout problem, not a homepage problem.',
      'Burst traffic should hit cache, not the write database.',
    ],
    next: [
      'Current System',
      'Smarter cache invalidation',
      'Edge personalization without origin hits',
      'Deeper checkout observability',
      'Stronger load tests before campaigns',
      'Split catalog and order services if write load grows',
    ],
    links: { live: '', github: '' },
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
    summary:
      'A realtime field operations platform connecting dispatch, mobile crews, and managers with live job state.',
    tagline: 'Live job state for dispatch, crews, and managers—even on bad networks.',
    overview:
      'FieldSync replaced disconnected ops tools with a live job board and offline-ready mobile flows. I led the React dispatch console, Flutter crew app, and the WebSocket job-state backbone.',
    constraints:
      'Crews work on unreliable networks. The board must stay live, and mobile must not lose a job update in a basement.',
    facts: {
      role: 'Full Stack / Mobile Lead',
      team: 'Ops + engineering',
      duration: '7 months',
      status: 'Production',
    },
    path: [
      {
        label: 'The Problem',
        body: 'HQ and field teams used disconnected tools. SLAs slipped and job status was a guess.',
      },
      {
        label: 'The Goal',
        body: 'One realtime system for crews, dispatch, and managers.',
      },
      {
        label: 'My Approach',
        body: 'Realtime core first, then SLA alerts and reporting—with mobile sync that survives dead zones.',
      },
    ],
    flow: [
      { label: 'Dispatch', tech: 'React' },
      { label: 'Mobile', tech: 'Flutter' },
      { label: 'API', tech: 'Node.js' },
      { label: 'Realtime', tech: 'WebSockets' },
      { label: 'Database', tech: 'SQL' },
    ],
    decisions: [
      {
        title: 'Event-driven job state',
        why: 'Polling made the dispatch board feel stale and hammered the API.',
        decision: 'WebSocket events for live job updates; SQL for durable records.',
        tradeoff: 'Connection management is harder than REST. The board feels alive.',
      },
      {
        title: 'Offline mobile',
        why: 'Crews lose signal in the field and still need to complete jobs.',
        decision: 'Local job state with conflict-safe sync when connectivity returns.',
        tradeoff: 'Merge rules need ops input. Completing work never waits on a bar of signal.',
      },
      {
        title: 'Authentication',
        why: 'Dispatchers, crews, and managers should not share the same surface.',
        decision: 'Role-based clients on a shared job-state model.',
        tradeoff: 'Two clients to maintain. Each role gets a UI that matches how they work.',
      },
      {
        title: 'SLA alerts',
        why: 'Missed windows were discovered after the fact.',
        decision: 'Server-side timers that push alerts into dispatch and mobile.',
        tradeoff: 'Alert noise has to be tuned. Escalation is no longer tribal knowledge.',
      },
    ],
    journey: [
      {
        title: 'Problem',
        body: 'Missed SLAs and blind spots between HQ and the field.',
      },
      {
        title: 'Investigation',
        body: 'Status lived in calls and spreadsheets. The board was already wrong by the time someone looked.',
      },
      {
        title: 'Decision',
        body: 'Make job state an event stream. Treat mobile as a peer, not a thin view of the website.',
      },
      {
        title: 'Implementation',
        body: 'React dispatch, Flutter crews, Node + WebSockets for live state, SQL for the durable log.',
      },
      {
        title: 'Result',
        body: 'Live coordination, fewer missed SLAs, and reports that write themselves.',
      },
    ],
    challenges: [
      {
        challenge: 'Job status was stale the moment it was written',
        solution: 'WebSocket job-state events with SQL as the durable source.',
      },
      {
        challenge: 'Crews work in dead zones',
        solution: 'Offline-ready Flutter flows with conflict-safe sync.',
      },
      {
        challenge: 'SLAs were noticed too late',
        solution: 'Server-side timers and live alerts to dispatch and mobile.',
      },
    ],
    metrics: [
      { before: 'stale', after: 'live', label: 'Job status' },
      { before: 'manual', after: 'auto', label: 'SLA alerts' },
      { value: '45%', label: 'Fewer missed SLAs' },
    ],
    quality: [
      { title: 'Security', items: ['Auth', 'RBAC', 'Device access', 'Validation'] },
      { title: 'Reliability', items: ['Offline sync', 'Reconnect', 'Error handling', 'Monitoring'] },
      { title: 'DevOps', items: ['Git', 'CI/CD', 'WebSocket scaling', 'Cloud'] },
    ],
    impact: [
      { value: '45%', label: 'Fewer missed SLAs' },
      { value: '10+', label: 'Teams coordinated' },
      { value: '70%', label: 'Less report time' },
      { value: 'live', label: 'Job board' },
    ],
    learned: [
      'Realtime is a product decision, not a socket demo.',
      'Mobile offline support is part of the data model.',
      'Alerts only work if the source of truth is the server.',
      'Two clients are cheaper than one UI that fits nobody.',
    ],
    next: [
      'Current System',
      'Better reconnect and backlog replay',
      'Richer SLA analytics',
      'Smarter conflict resolution',
      'Observability on event lag',
      'Selective service split for high-volume tenants',
    ],
    links: { live: '', github: '' },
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
    summary:
      'A finance automation workspace for reconciliations, approvals, and audit-ready trails.',
    tagline: 'Month-end close with matching, approvals, and a trail you can defend.',
    overview:
      'ClearLedger took reconciliations out of spreadsheets and made every match and approval visible. I built the matching engine, the React review workspace, and S3-backed export packs for audit.',
    constraints:
      'Every change needs an owner. Exports must be reproducible. Matching can be aggressive, but never silent.',
    facts: {
      role: 'Full Stack Engineer',
      team: 'Finance stakeholders + eng',
      duration: '4 months',
      status: 'Production',
    },
    path: [
      {
        label: 'The Problem',
        body: 'Month-end dragged through spreadsheet reconciliations and unclear approvals.',
      },
      {
        label: 'The Goal',
        body: 'Automated matching with visible ownership and an audit history.',
      },
      {
        label: 'My Approach',
        body: 'Matching engine first, then approval chains, then compliance exports.',
      },
    ],
    flow: [
      { label: 'Client', tech: 'React' },
      { label: 'API', tech: 'Node.js' },
      { label: 'Services', tech: 'Express' },
      { label: 'Database', tech: 'SQL' },
      { label: 'Storage', tech: 'S3' },
    ],
    decisions: [
      {
        title: 'Matching engine',
        why: 'Manual matches were slow and inconsistent across reviewers.',
        decision: 'Rule-based matching jobs with human confirm on exceptions.',
        tradeoff: 'Rules need finance input. Most of the close no longer needs a human.',
      },
      {
        title: 'Approval chains',
        why: 'Ownership vanished in email threads.',
        decision: 'Explicit approval workflows with role-based finance access.',
        tradeoff: 'A slower happy path than “just post it.” Month-end is defensible.',
      },
      {
        title: 'Audit trail',
        why: 'Auditors asked who changed what, and spreadsheets could not answer.',
        decision: 'Append-only activity log on every match, note, and approval.',
        tradeoff: 'More writes. Zero mystery during review.',
      },
      {
        title: 'Export packs',
        why: 'Compliance needed a frozen artifact, not a live screen.',
        decision: 'S3-backed export packs generated from the same audited state.',
        tradeoff: 'Storage and generation time. Reproducible evidence for the close.',
      },
    ],
    journey: [
      {
        title: 'Problem',
        body: 'Slow closes and fuzzy approval trails blocked finance teams.',
      },
      {
        title: 'Investigation',
        body: 'Matching lived in sheets; approvals lived in inboxes. Nothing was replayable.',
      },
      {
        title: 'Decision',
        body: 'Automate the obvious matches. Make exceptions and approvals first-class.',
      },
      {
        title: 'Implementation',
        body: 'Transactional matching jobs, React review workspace, S3 export artifacts.',
      },
      {
        title: 'Result',
        body: 'Faster close cycles, fewer manual matches, and 100% approval visibility.',
      },
    ],
    challenges: [
      {
        challenge: 'Reviewers did not trust silent auto-matches',
        solution: 'High-confidence rules auto-apply; exceptions always need a human.',
      },
      {
        challenge: 'Approvals had no owner',
        solution: 'Role-based approval chains with an append-only trail.',
      },
      {
        challenge: 'Audits needed a frozen pack, not a dashboard',
        solution: 'S3-backed export artifacts generated from audited state.',
      },
    ],
    metrics: [
      { before: '10 days', after: '5 days', label: 'Close cycle' },
      { before: '100%', after: '10%', label: 'Manual matches' },
      { value: '100%', label: 'Approval visibility' },
    ],
    quality: [
      { title: 'Security', items: ['Auth', 'RBAC', 'Audit trail', 'Validation'] },
      { title: 'Reliability', items: ['Transactional jobs', 'Exception queues', 'Logging', 'Monitoring'] },
      { title: 'DevOps', items: ['Git', 'CI/CD', 'S3 artifacts', 'Cloud'] },
    ],
    impact: [
      { value: '50%', label: 'Faster close' },
      { value: '90%', label: 'Fewer manual matches' },
      { value: '100%', label: 'Approval visibility' },
      { value: 'audit', label: 'Ready exports' },
    ],
    learned: [
      'Finance automation fails if exceptions are hidden.',
      'Audit trails are a product surface, not a log file.',
      'Approvals need an owner in the system, not in email.',
      'Export packs make the close real for auditors.',
    ],
    next: [
      'Current System',
      'Richer matching rules',
      'Better exception analytics',
      'Stronger automated tests on close jobs',
      'Observability on matching confidence',
      'Bank feed adapters where volume justifies it',
    ],
    links: { live: '', github: '' },
  },
];

export function getProjectById(id) {
  return PROJECTS.find((project) => project.id === id) || null;
}
