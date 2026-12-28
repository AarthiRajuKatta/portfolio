import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminShell from '../adminLogin/AdminShell';
import {
  clearAdminToken,
  fetchAdminMe,
  fetchFeaturedAdmin,
  saveFeaturedSettings,
  createFeaturedProject,
  updateFeaturedProject,
  deleteFeaturedProject,
  uploadFeaturedImages,
} from '../adminLogin/adminAuth';
import { projectImageSrc } from '../landing/sections/projects/projectsApi';
import { emptyCaseStudy } from '../landing/sections/caseStudies/caseStudiesData';
import '../socialMedia/socialMedia.css';
import './featuredProjects.css';

const ICONS = ['building', 'pulse', 'cart', 'map', 'ledger'];
const EMPTY_FACTS = { role: '', team: '', duration: '', status: '' };
const EMPTY_LINKS = { live: '', github: '' };
const PROJECT_SECTIONS = [
  { id: 'technologies', label: 'Technologies' },
  { id: 'story', label: 'The Story' },
  { id: 'hood', label: 'Under the Hood' },
  { id: 'hard', label: 'The Hard Parts' },
  { id: 'perform', label: 'Built to Perform' },
  { id: 'back', label: 'Looking Back' },
  { id: 'gallery', label: 'Image Gallery' },
];
const DEFAULT_SECTION_VISIBILITY = Object.fromEntries(
  PROJECT_SECTIONS.map(({ id }) => [id, true])
);
const SECTIONS = [
  { id: 'basics', label: 'Basics' },
  { id: 'story', label: 'Story' },
  { id: 'hood', label: 'Stack' },
  { id: 'hard', label: 'Hard parts' },
  { id: 'perform', label: 'Performance' },
  { id: 'back', label: 'Looking back' },
  { id: 'visibility', label: 'Sections' },
];
const HEADING_FIELDS = [
  ['sectionIndex', 'Index'],
  ['sectionLabel', 'Eyebrow'],
  ['titleStrike', 'Title strike'],
  ['titleRest', 'Title rest'],
  ['ctaLabel', 'Project button'],
  ['technologiesUsed', 'Tech label'],
  ['theStory', 'Story'],
  ['underTheHood', 'Architecture'],
  ['theHardParts', 'Hard parts'],
  ['challengesTitle', 'Challenges'],
  ['builtToPerform', 'Performance'],
  ['lookingBack', 'Looking back'],
  ['learnedTitle', 'Learned'],
  ['moreProjects', 'More projects'],
  ['whyLabel', 'Why'],
  ['decisionLabel', 'Decision'],
  ['tradeoffLabel', 'Trade-off'],
  ['factRole', 'Role'],
  ['factTeam', 'Team'],
  ['factDuration', 'Duration'],
  ['factStatus', 'Status'],
  ['liveLabel', 'Live button'],
  ['githubLabel', 'GitHub button'],
];

function emptyPath() {
  return [
    { label: 'The Problem', body: '' },
    { label: 'The Goal', body: '' },
    { label: 'My Approach', body: '' },
  ];
}

function emptyFlow() {
  return [
    { label: 'Client', tech: '' },
    { label: 'API', tech: '' },
    { label: 'Services', tech: '' },
    { label: 'Database', tech: '' },
    { label: 'Cloud', tech: '' },
  ];
}

function emptyJourney() {
  return [
    { title: 'Problem', body: '' },
    { title: 'Investigation', body: '' },
    { title: 'Decision', body: '' },
    { title: 'Implementation', body: '' },
    { title: 'Result', body: '' },
  ];
}

function emptyProject() {
  return {
    slug: '',
    name: '',
    category: '',
    icon: 'building',
    image: '',
    gallery: [],
    technologies: [],
    summary: '',
    tagline: '',
    overview: '',
    constraints: '',
    facts: { ...EMPTY_FACTS },
    path: emptyPath(),
    flow: emptyFlow(),
    decisions: [{ title: '', why: '', decision: '', tradeoff: '' }],
    journey: emptyJourney(),
    challenges: [{ challenge: '', solution: '' }],
    metrics: [{ before: '', after: '', value: '', label: '' }],
    quality: [{ title: '', items: [] }],
    impact: [{ value: '', label: '' }],
    learned: [''],
    next: [''],
    links: { ...EMPTY_LINKS },
    caseStudy: emptyCaseStudy(),
    sections: { ...DEFAULT_SECTION_VISIBILITY },
    order: 0,
    isActive: true,
  };
}

function csvToList(text) {
  return String(text || '')
    .split(/[,|\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function listToCsv(list) {
  return (list || []).join(', ');
}

function linesToList(text) {
  return String(text || '')
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
}

function listToLines(list) {
  return (list || []).join('\n');
}

function Field({ label, children }) {
  return (
    <label className="sm__field">
      {label}
      {children}
    </label>
  );
}

function Repeatable({ title, items, onChange, emptyItem, addLabel, children }) {
  return (
    <div className="fp__repeat">
      <div className="fp__repeat-head">
        <h3>{title}</h3>
        <button
          className="sm__btn sm__btn--ghost"
          type="button"
          onClick={() => onChange([...(items || []), emptyItem()])}
        >
          {addLabel}
        </button>
      </div>
      {(items || []).map((item, index) => (
        <div className="fp__repeat-item" key={`${title}-${index}`}>
          <button
            className="fp__repeat-remove"
            type="button"
            aria-label="Remove"
            onClick={() => onChange(items.filter((_, i) => i !== index))}
          >
            ×
          </button>
          {children(item, index, (patch) =>
            onChange(items.map((row, i) => (i === index ? { ...row, ...patch } : row)))
          )}
        </div>
      ))}
    </div>
  );
}

function PathList({ title, items, onChange, emptyItem, addLabel, headingKey = 'label', bodyKey = 'body' }) {
  return (
    <div className="fp__repeat">
      <div className="fp__repeat-head">
        <h3>{title}</h3>
        <button
          className="sm__btn sm__btn--ghost"
          type="button"
          onClick={() => onChange([...(items || []), emptyItem()])}
        >
          {addLabel}
        </button>
      </div>
      <div className="fp__path-list">
        {(items || []).map((item, index) => (
          <div className="fp__path-row" key={`${title}-${index}`}>
            <div className="fp__path-top">
              <input
                value={item[headingKey] || ''}
                placeholder="Heading"
                onChange={(e) =>
                  onChange(
                    items.map((row, i) =>
                      i === index ? { ...row, [headingKey]: e.target.value } : row
                    )
                  )
                }
              />
              <button
                type="button"
                aria-label="Remove"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                ×
              </button>
            </div>
            <textarea
              value={item[bodyKey] || ''}
              placeholder="Write the details here"
              onChange={(e) =>
                onChange(
                  items.map((row, i) =>
                    i === index ? { ...row, [bodyKey]: e.target.value } : row
                  )
                )
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function PairTable({ title, items, onChange, emptyItem, addLabel, columns }) {
  return (
    <div className="fp__repeat">
      <div className="fp__repeat-head">
        <h3>{title}</h3>
        <button
          className="sm__btn sm__btn--ghost"
          type="button"
          onClick={() => onChange([...(items || []), emptyItem()])}
        >
          {addLabel}
        </button>
      </div>
      <div className="fp__table">
        <div className="fp__table-row fp__table-row--head">
          {columns.map((col) => (
            <span key={col.key}>{col.label}</span>
          ))}
          <span />
        </div>
        {(items || []).map((item, index) => (
          <div className="fp__table-row" key={`${title}-${index}`}>
            {columns.map((col) => (
              <input
                key={col.key}
                value={item[col.key] || ''}
                placeholder={col.label}
                onChange={(e) =>
                  onChange(
                    items.map((row, i) =>
                      i === index ? { ...row, [col.key]: e.target.value } : row
                    )
                  )
                }
              />
            ))}
            <button
              type="button"
              aria-label="Remove"
              onClick={() => onChange(items.filter((_, i) => i !== index))}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function FeaturedProjects() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [settings, setSettings] = useState(null);
  const [projects, setProjects] = useState([]);
  const [icons, setIcons] = useState(ICONS);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyProject);
  const [technologiesText, setTechnologiesText] = useState('');
  const [section, setSection] = useState('basics');
  const [mode, setMode] = useState('project');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function showToast(text) {
    setError('');
    setToast(text);
  }

  useEffect(() => {
    let active = true;
    fetchAdminMe()
      .then((data) => {
        if (active) setEmail(data.email || '');
      })
      .catch(() => {
        clearAdminToken();
        navigate('/admin', { replace: true });
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  useEffect(() => {
    let active = true;
    fetchFeaturedAdmin()
      .then((data) => {
        if (!active) return;
        setSettings(data.settings || {});
        setProjects(data.projects || []);
        setIcons(data.icons?.length ? data.icons : ICONS);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load featured projects');
      });
    return () => {
      active = false;
    };
  }, []);

  function updateForm(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function startCreate() {
    setMode('project');
    setEditingId(null);
    setSection('basics');
    setForm({ ...emptyProject(), order: projects.length });
    setTechnologiesText('');
    setError('');
  }

  function startEdit(project) {
    setMode('project');
    setEditingId(project._id);
    setSection('basics');
    setTechnologiesText(listToCsv(project.technologies));
    setForm({
      ...emptyProject(),
      ...project,
      facts: { ...EMPTY_FACTS, ...(project.facts || {}) },
      links: { ...EMPTY_LINKS, ...(project.links || {}) },
      path: project.path?.length ? project.path : emptyPath(),
      flow: project.flow?.length ? project.flow : emptyFlow(),
      journey: project.journey?.length ? project.journey : emptyJourney(),
      decisions: project.decisions?.length
        ? project.decisions
        : [{ title: '', why: '', decision: '', tradeoff: '' }],
      challenges: project.challenges?.length
        ? project.challenges
        : [{ challenge: '', solution: '' }],
      metrics: project.metrics?.length
        ? project.metrics
        : [{ before: '', after: '', value: '', label: '' }],
      quality: project.quality?.length ? project.quality : [{ title: '', items: [] }],
      impact: project.impact?.length ? project.impact : [{ value: '', label: '' }],
      learned: project.learned?.length ? project.learned : [''],
      next: project.next?.length ? project.next : [''],
      sections: { ...DEFAULT_SECTION_VISIBILITY, ...(project.sections || {}) },
      caseStudy: { ...emptyCaseStudy(), ...(project.caseStudy || {}) },
    });
    setError('');
  }

  async function uploadFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return [];
    setUploading(true);
    setError('');
    try {
      const images = await uploadFeaturedImages(files);
      showToast('Image uploaded to Supabase Storage.');
      return images.map((item) => item.url);
    } catch (err) {
      setError(err.message || 'Failed to upload image');
      return [];
    } finally {
      setUploading(false);
    }
  }

  async function handleCoverPick(event) {
    const urls = await uploadFiles(event.target.files);
    event.target.value = '';
    if (urls[0]) updateForm('image', urls[0]);
  }

  async function handleGalleryPick(event) {
    const urls = await uploadFiles(event.target.files);
    event.target.value = '';
    if (!urls.length) return;
    setForm((prev) => ({ ...prev, gallery: [...(prev.gallery || []), ...urls] }));
  }

  async function handleSaveSettings(event) {
    event.preventDefault();
    if (!settings || saving) return;
    setSaving(true);
    setError('');
    try {
      const next = await saveFeaturedSettings(settings);
      setSettings(next);
      showToast('Headings saved.');
    } catch (err) {
      setError(err.message || 'Failed to save headings');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveProject(event) {
    event.preventDefault();
    if (!form?.name?.trim() || saving) return;
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        gallery: (form.gallery || []).filter(Boolean),
        technologies: csvToList(technologiesText),
        learned: (form.learned || []).filter(Boolean),
        next: (form.next || []).filter(Boolean),
      };
      if (editingId) {
        const updated = await updateFeaturedProject(editingId, payload);
        setProjects((prev) => prev.map((item) => (item._id === editingId ? updated : item)));
        showToast('Project saved.');
      } else {
        const created = await createFeaturedProject(payload);
        setProjects((prev) => [...prev, created]);
        setEditingId(created._id);
        showToast('Project added.');
      }
    } catch (err) {
      setError(err.message || 'Failed to save project');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project) {
    if (!project?._id) return;
    const ok = window.confirm(`Delete “${project.name}”?`);
    if (!ok) return;
    try {
      await deleteFeaturedProject(project._id);
      setProjects((prev) => prev.filter((item) => item._id !== project._id));
      if (editingId === project._id) startCreate();
      showToast('Project deleted.');
    } catch (err) {
      setError(err.message || 'Failed to delete project');
    }
  }

  const liveCount = projects.filter((item) => item.isActive).length;

  return (
    <AdminShell title="Featured projects" email={email} contentClassName="dash__content--flush">
      <div className="sm fp">
        {error ? <p className="sm__error">{error}</p> : null}
        {toast ? (
          <div className="fp__toast" role="status">
            {toast}
          </div>
        ) : null}

        {!settings ? (
          <p className="sm__empty">Loading featured projects…</p>
        ) : (
          <div className="sm__layout fp__layout">
            <section className="sm__col">
              <div className="sm__col-head sm__col-head--split">
                <h2>Projects</h2>
                <span>
                  {projects.length} · {liveCount} live
                </span>
              </div>
              <div className="sm__col-body sm__col-body--scroll">
                {projects.length ? (
                  <ul className="sm__list fp__list">
                    {projects.map((project) => (
                      <li
                        key={project._id || project.slug}
                        className={`${project.isActive ? '' : 'is-hidden'}${
                          editingId === project._id ? ' is-active' : ''
                        }`}
                      >
                        <button
                          type="button"
                          className="fp__list-main"
                          onClick={() => startEdit(project)}
                        >
                          {project.image ? (
                            <img src={projectImageSrc(project.image)} alt="" />
                          ) : (
                            <span className="fp__list-ph" />
                          )}
                          <span className="sm__list-meta">
                            <span className="sm__list-title">
                              <strong>{project.name || 'Untitled'}</strong>
                              <span className={`sm__badge${project.isActive ? ' is-live' : ''}`}>
                                {project.isActive ? 'Live' : 'Hidden'}
                              </span>
                            </span>
                            <span className="fp__list-sub">{project.category || 'No category'}</span>
                          </span>
                        </button>
                        <button
                          type="button"
                          className="sm__icon-btn sm__icon-btn--danger"
                          title="Delete"
                          aria-label={`Delete ${project.name}`}
                          onClick={() => handleDelete(project)}
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="sm__empty">
                    <p>No projects yet</p>
                  </div>
                )}
              </div>
              <div className="sm__col-foot">
                <button
                  className={`sm__btn sm__btn--ghost${mode === 'headings' ? ' is-on' : ''}`}
                  type="button"
                  onClick={() => setMode('headings')}
                >
                  Headings
                </button>
                <button className="sm__btn sm__btn--primary" type="button" onClick={startCreate}>
                  New project
                </button>
              </div>
            </section>

            {mode === 'headings' ? (
              <form className="sm__col fp__span-2" onSubmit={handleSaveSettings}>
                <div className="sm__col-head sm__col-head--split">
                  <h2>Section headings</h2>
                  <span>Applies to every project page</span>
                </div>
                <div className="sm__col-body sm__col-body--scroll fp__headings-body">
                  <div className="fp__headings">
                    {HEADING_FIELDS.map(([key, label]) => (
                      <Field key={key} label={label}>
                        <input
                          value={settings[key] || ''}
                          onChange={(e) =>
                            setSettings((prev) => ({ ...prev, [key]: e.target.value }))
                          }
                        />
                      </Field>
                    ))}
                    <label className="sm__field fp__field-wide">
                      Intro copy
                      <textarea
                        rows={2}
                        value={settings.lede || ''}
                        onChange={(e) =>
                          setSettings((prev) => ({ ...prev, lede: e.target.value }))
                        }
                      />
                    </label>
                    <Field label="CTA prompt">
                      <input
                        value={settings.ctaPrompt || ''}
                        onChange={(e) =>
                          setSettings((prev) => ({ ...prev, ctaPrompt: e.target.value }))
                        }
                      />
                    </Field>
                  </div>
                </div>
                <div className="sm__col-foot">
                  <button className="sm__btn sm__btn--ghost" type="button" onClick={() => setMode('project')}>
                    Back to project
                  </button>
                  <button className="sm__btn sm__btn--primary" type="submit" disabled={saving}>
                    {saving ? 'Saving…' : 'Save headings'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <form className="sm__col" onSubmit={handleSaveProject}>
                  <div className="sm__col-head sm__col-head--split">
                    <h2>{editingId ? 'Edit project' : 'New project'}</h2>
                    <span>{section}</span>
                  </div>
                  <div className="fp__sections">
                    {SECTIONS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={section === item.id ? 'is-active' : ''}
                        onClick={() => setSection(item.id)}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <div className="sm__col-body sm__col-body--scroll fp__form-body">
                    {section === 'visibility' ? (
                      <div className="fp__section-visibility">
                        <p>Choose which sections appear on this project page. Empty sections stay hidden automatically.</p>
                        {PROJECT_SECTIONS.map((item) => (
                          <label className="fp__visibility-row" key={item.id}>
                            <input
                              type="checkbox"
                              checked={form.sections?.[item.id] !== false}
                              onChange={(event) =>
                                updateForm('sections', {
                                  ...DEFAULT_SECTION_VISIBILITY,
                                  ...form.sections,
                                  [item.id]: event.target.checked,
                                })
                              }
                            />
                            <span>{item.label}</span>
                          </label>
                        ))}
                      </div>
                    ) : null}
                    {section === 'basics' ? (
                      <div className="fp__fields">
                        <Field label="Project name">
                          <input
                            value={form.name}
                            onChange={(e) => updateForm('name', e.target.value)}
                            required
                          />
                        </Field>
                        <div className="fp__two">
                          <Field label="Slug">
                            <input
                              value={form.slug}
                              onChange={(e) => updateForm('slug', e.target.value)}
                              placeholder="paysphere"
                            />
                          </Field>
                          <Field label="Category">
                            <input
                              value={form.category}
                              onChange={(e) => updateForm('category', e.target.value)}
                            />
                          </Field>
                        </div>
                        <div className="fp__icons-head">Icon</div>
                        <div className="fp__icon-row">
                          {icons.map((icon) => (
                            <button
                              key={icon}
                              type="button"
                              className={`sm__icon-chip${form.icon === icon ? ' is-active' : ''}`}
                              onClick={() => updateForm('icon', icon)}
                            >
                              {icon}
                            </button>
                          ))}
                        </div>
                        <Field label="Technologies">
                          <input
                            value={technologiesText}
                            onChange={(e) => {
                              setTechnologiesText(e.target.value);
                              updateForm('technologies', csvToList(e.target.value));
                            }}
                            placeholder="React, Node.js, Express"
                          />
                        </Field>
                        <Field label="Short summary">
                          <textarea
                            rows={3}
                            value={form.summary}
                            onChange={(e) => updateForm('summary', e.target.value)}
                          />
                        </Field>
                      </div>
                    ) : null}

                    {section === 'story' ? (
                      <div className="fp__fields">
                        <Field label="Tagline">
                          <input
                            value={form.tagline}
                            onChange={(e) => updateForm('tagline', e.target.value)}
                          />
                        </Field>
                        <Field label="Overview">
                          <textarea
                            rows={3}
                            value={form.overview}
                            onChange={(e) => updateForm('overview', e.target.value)}
                          />
                        </Field>
                        <Field label="Constraints">
                          <textarea
                            rows={2}
                            value={form.constraints}
                            onChange={(e) => updateForm('constraints', e.target.value)}
                          />
                        </Field>
                        <div className="fp__two">
                          <Field label="Role">
                            <input
                              value={form.facts.role}
                              onChange={(e) =>
                                updateForm('facts', { ...form.facts, role: e.target.value })
                              }
                            />
                          </Field>
                          <Field label="Team">
                            <input
                              value={form.facts.team}
                              onChange={(e) =>
                                updateForm('facts', { ...form.facts, team: e.target.value })
                              }
                            />
                          </Field>
                          <Field label="Duration">
                            <input
                              value={form.facts.duration}
                              onChange={(e) =>
                                updateForm('facts', { ...form.facts, duration: e.target.value })
                              }
                            />
                          </Field>
                          <Field label="Status">
                            <input
                              value={form.facts.status}
                              onChange={(e) =>
                                updateForm('facts', { ...form.facts, status: e.target.value })
                              }
                            />
                          </Field>
                        </div>
                        <PathList
                          title="Story path"
                          items={form.path}
                          onChange={(path) => updateForm('path', path)}
                          emptyItem={() => ({ label: '', body: '' })}
                          addLabel="Add"
                        />
                      </div>
                    ) : null}

                    {section === 'hood' ? (
                      <div className="fp__fields">
                        <PairTable
                          title="Architecture nodes"
                          items={form.flow}
                          onChange={(flow) => updateForm('flow', flow)}
                          emptyItem={() => ({ label: '', tech: '' })}
                          addLabel="Add"
                          columns={[
                            { key: 'label', label: 'Label' },
                            { key: 'tech', label: 'Tech' },
                          ]}
                        />
                        <Repeatable
                          title="Decisions"
                          items={form.decisions}
                          onChange={(decisions) => updateForm('decisions', decisions)}
                          emptyItem={() => ({ title: '', why: '', decision: '', tradeoff: '' })}
                          addLabel="Add"
                        >
                          {(item, _index, patch) => (
                            <>
                              <Field label="Tab title">
                                <input
                                  value={item.title}
                                  onChange={(e) => patch({ title: e.target.value })}
                                />
                              </Field>
                              <Field label="Why">
                                <textarea
                                  rows={2}
                                  value={item.why}
                                  onChange={(e) => patch({ why: e.target.value })}
                                />
                              </Field>
                              <Field label="Decision">
                                <textarea
                                  rows={2}
                                  value={item.decision}
                                  onChange={(e) => patch({ decision: e.target.value })}
                                />
                              </Field>
                              <Field label="Trade-off">
                                <textarea
                                  rows={2}
                                  value={item.tradeoff}
                                  onChange={(e) => patch({ tradeoff: e.target.value })}
                                />
                              </Field>
                            </>
                          )}
                        </Repeatable>
                      </div>
                    ) : null}

                    {section === 'hard' ? (
                      <div className="fp__fields">
                        <PathList
                          title="Journey"
                          items={form.journey}
                          onChange={(journey) => updateForm('journey', journey)}
                          emptyItem={() => ({ title: '', body: '' })}
                          addLabel="Add"
                          headingKey="title"
                        />
                        <Repeatable
                          title="Challenges"
                          items={form.challenges}
                          onChange={(challenges) => updateForm('challenges', challenges)}
                          emptyItem={() => ({ challenge: '', solution: '' })}
                          addLabel="Add"
                        >
                          {(item, _index, patch) => (
                            <>
                              <Field label="Challenge">
                                <textarea
                                  rows={2}
                                  value={item.challenge}
                                  onChange={(e) => patch({ challenge: e.target.value })}
                                />
                              </Field>
                              <Field label="Solution">
                                <textarea
                                  rows={2}
                                  value={item.solution}
                                  onChange={(e) => patch({ solution: e.target.value })}
                                />
                              </Field>
                            </>
                          )}
                        </Repeatable>
                      </div>
                    ) : null}

                    {section === 'perform' ? (
                      <div className="fp__fields">
                        <Repeatable
                          title="Metrics"
                          items={form.metrics}
                          onChange={(metrics) => updateForm('metrics', metrics)}
                          emptyItem={() => ({ before: '', after: '', value: '', label: '' })}
                          addLabel="Add"
                        >
                          {(item, _index, patch) => (
                            <div className="fp__two">
                              <Field label="Before">
                                <input
                                  value={item.before}
                                  onChange={(e) => patch({ before: e.target.value })}
                                />
                              </Field>
                              <Field label="After">
                                <input
                                  value={item.after}
                                  onChange={(e) => patch({ after: e.target.value })}
                                />
                              </Field>
                              <Field label="Value">
                                <input
                                  value={item.value}
                                  onChange={(e) => patch({ value: e.target.value })}
                                />
                              </Field>
                              <Field label="Label">
                                <input
                                  value={item.label}
                                  onChange={(e) => patch({ label: e.target.value })}
                                />
                              </Field>
                            </div>
                          )}
                        </Repeatable>
                        <Repeatable
                          title="Quality"
                          items={form.quality}
                          onChange={(quality) => updateForm('quality', quality)}
                          emptyItem={() => ({ title: '', items: [] })}
                          addLabel="Add"
                        >
                          {(item, _index, patch) => (
                            <>
                              <Field label="Group title">
                                <input
                                  value={item.title}
                                  onChange={(e) => patch({ title: e.target.value })}
                                />
                              </Field>
                              <Field label="Items (comma separated)">
                                <input
                                  value={listToCsv(item.items)}
                                  onChange={(e) => patch({ items: csvToList(e.target.value) })}
                                />
                              </Field>
                            </>
                          )}
                        </Repeatable>
                        <PairTable
                          title="Impact"
                          items={form.impact}
                          onChange={(impact) => updateForm('impact', impact)}
                          emptyItem={() => ({ value: '', label: '' })}
                          addLabel="Add"
                          columns={[
                            { key: 'value', label: 'Value' },
                            { key: 'label', label: 'Label' },
                          ]}
                        />
                      </div>
                    ) : null}

                    {section === 'back' ? (
                      <div className="fp__fields">
                        <Field label="What I learned (one per line)">
                          <textarea
                            rows={4}
                            value={listToLines(form.learned)}
                            onChange={(e) => updateForm('learned', linesToList(e.target.value))}
                          />
                        </Field>

                        <Field label="Live project URL">
                          <input
                            value={form.links.live}
                            onChange={(e) =>
                              updateForm('links', { ...form.links, live: e.target.value })
                            }
                          />
                        </Field>
                        <Field label="GitHub URL">
                          <input
                            value={form.links.github}
                            onChange={(e) =>
                              updateForm('links', { ...form.links, github: e.target.value })
                            }
                          />
                        </Field>
                      </div>
                    ) : null}
                  </div>
                  <div className="sm__col-foot">
                    <button
                      type="button"
                      className={`sm__toggle${form.isActive ? ' is-on' : ''}`}
                      onClick={() => updateForm('isActive', !form.isActive)}
                      aria-pressed={form.isActive}
                    >
                      <span className="sm__toggle-track" aria-hidden="true">
                        <span className="sm__toggle-knob" />
                      </span>
                      Show on site
                    </button>
                    <div className="sm__actions">
                      {editingId ? (
                        <button className="sm__btn sm__btn--ghost" type="button" onClick={startCreate}>
                          Clear
                        </button>
                      ) : null}
                      <button className="sm__btn sm__btn--primary" type="submit" disabled={saving || uploading}>
                        {saving ? 'Saving…' : editingId ? 'Update' : 'Save'}
                      </button>
                    </div>
                  </div>
                </form>

                <section className="sm__col">
                  <div className="sm__col-head sm__col-head--split">
                    <h2>Images</h2>
                    <span>Saved locally</span>
                  </div>
                  <div className="sm__col-body sm__col-body--scroll fp__media-col">
                    <div className="fp__cover">
                      <span>Cover</span>
                      {form.image ? (
                        <div className="fp__cover-preview">
                          <img src={projectImageSrc(form.image)} alt="" />
                          <div className="fp__cover-actions">
                            <label className="sm__btn sm__btn--ghost">
                              {uploading ? 'Uploading…' : 'Replace'}
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                disabled={uploading}
                                onChange={handleCoverPick}
                              />
                            </label>
                            <button
                              className="sm__btn sm__btn--ghost"
                              type="button"
                              onClick={() => updateForm('image', '')}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ) : (
                        <label className="fp__drop">
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            disabled={uploading}
                            onChange={handleCoverPick}
                          />
                          <strong>{uploading ? 'Uploading…' : 'Upload cover'}</strong>
                          <em>JPG, PNG, WEBP, GIF</em>
                        </label>
                      )}
                    </div>

                    <div className="fp__cover">
                      <span>Gallery</span>
                      <div className="fp__thumbs">
                        {(form.gallery || []).map((src, index) => (
                          <div className="fp__thumb" key={`${src}-${index}`}>
                            <img src={projectImageSrc(src)} alt="" />
                            <button
                              type="button"
                              aria-label="Remove"
                              onClick={() =>
                                updateForm(
                                  'gallery',
                                  form.gallery.filter((_, i) => i !== index)
                                )
                              }
                            >
                              ×
                            </button>
                          </div>
                        ))}
                        <label className="fp__thumb fp__thumb--add">
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            multiple
                            disabled={uploading}
                            onChange={handleGalleryPick}
                          />
                          {uploading ? '…' : '+'}
                        </label>
                      </div>
                    </div>
                  </div>
                </section>
              </>
            )}
          </div>
        )}
      </div>
    </AdminShell>
  );
}

export default FeaturedProjects;
