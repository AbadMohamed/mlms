import { useEffect, useState, type FormEvent } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Grid3x3, FileText, Plus, MapPin } from 'lucide-react';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Field, Input, Select, Textarea } from '../components/ui/Input';
import { StatusBadge, Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';

interface Grid {
  id: string; gridRef: string; rowLabel: string; colIndex: number; status: string;
  responsibleGeologist?: { id: string; fullName: string };
  _count?: { samples: number };
}

interface Study {
  id: string; type: string; title: string; referenceUrl?: string; studiedAt: string;
  studiedBy?: { fullName: string };
}

const studyTypeLabels: Record<string, string> = {
  SATELLITE_IMAGERY: 'Satellite Imagery',
  GEOLOGICAL_MAP: 'Geological Map',
  DRILLING_REPORT: 'Previous Drilling Report',
  SOIL_REPORT: 'Soil Report',
  MINERAL_OCCURRENCE_HISTORY: 'Mineral Occurrence History',
  GEOPHYSICAL_SURVEY: 'Geophysical Survey',
  OTHER: 'Other',
};

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState<any>(null);
  const [grids, setGrids] = useState<Grid[]>([]);
  const [studies, setStudies] = useState<Study[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { push } = useToast();

  const [gridModalOpen, setGridModalOpen] = useState(false);
  const [studyModalOpen, setStudyModalOpen] = useState(false);
  const [assignModal, setAssignModal] = useState<Grid | null>(null);
  const [saving, setSaving] = useState(false);

  const [gridForm, setGridForm] = useState({ rows: 3, cols: 3, minLatitude: '', maxLatitude: '', minLongitude: '', maxLongitude: '' });
  const [studyForm, setStudyForm] = useState({ type: 'SATELLITE_IMAGERY', title: '', referenceUrl: '', notes: '' });
  const [assignForm, setAssignForm] = useState({ responsibleGeologistId: '', status: 'PLANNED' });

  function loadAll() {
    setLoading(true);
    Promise.all([
      api.get(`/projects/${id}`),
      api.get(`/projects/${id}/grids`),
      api.get(`/projects/${id}/studies`),
    ])
      .then(([p, g, s]) => {
        setProject(p.data);
        setGrids(g.data);
        setStudies(s.data);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadAll();
    api.get('/users').then((res) => setUsers(res.data)).catch(() => {});
  }, [id]);

  async function generateGrid(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(`/projects/${id}/grids/generate`, {
        rows: Number(gridForm.rows),
        cols: Number(gridForm.cols),
        minLatitude: Number(gridForm.minLatitude),
        maxLatitude: Number(gridForm.maxLatitude),
        minLongitude: Number(gridForm.minLongitude),
        maxLongitude: Number(gridForm.maxLongitude),
      });
      push('success', 'Grid ya eneo la exploration imetengenezwa');
      setGridModalOpen(false);
      loadAll();
    } catch {
      push('error', 'Imeshindwa kutengeneza grid. Hakikisha GPS boundary ni sahihi.');
    } finally { setSaving(false); }
  }

  async function submitStudy(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/studies', { ...studyForm, projectId: id });
      push('success', 'Desktop study imeongezwa');
      setStudyModalOpen(false);
      setStudyForm({ type: 'SATELLITE_IMAGERY', title: '', referenceUrl: '', notes: '' });
      loadAll();
    } catch {
      push('error', 'Imeshindwa kuongeza study');
    } finally { setSaving(false); }
  }

  async function submitAssign(e: FormEvent) {
    e.preventDefault();
    if (!assignModal) return;
    try {
      await api.patch(`/grids/${assignModal.id}`, assignForm);
      push('success', `Grid ${assignModal.gridRef} imesasishwa`);
      setAssignModal(null);
      loadAll();
    } catch {
      push('error', 'Imeshindwa kusasisha grid');
    }
  }

  if (loading || !project) {
    return (
      <AppLayout title="Project Details">
        <div className="space-y-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-64" />
        </div>
      </AppLayout>
    );
  }

  const maxCol = grids.reduce((m, g) => Math.max(m, g.colIndex), 0);
  const rowLabels = Array.from(new Set(grids.map((g) => g.rowLabel))).sort();

  return (
    <AppLayout title={project.name}>
      <Link to="/projects" className="inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] mb-4">
        <ArrowLeft size={14} /> Back to Projects
      </Link>

      <Card className="mb-5">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-[var(--color-text)] dark:text-white">{project.name}</h2>
              <Badge color={project.type === 'GREENFIELD' ? 'green' : 'blue'}>{project.type}</Badge>
            </div>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">{project.code} · {project.client ?? 'No client set'}</p>
          </div>
          <StatusBadge status={project.status} />
        </div>
        {project.description && <p className="text-sm text-[var(--color-text-secondary)] mt-3">{project.description}</p>}
      </Card>

      {/* Exploration Grid */}
      <Card className="mb-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="font-semibold text-[var(--color-text)] dark:text-white flex items-center gap-2">
            <Grid3x3 size={16} /> Exploration Grid
          </h3>
          <Button icon={<Plus size={14} />} onClick={() => setGridModalOpen(true)} variant="secondary">
            {grids.length > 0 ? 'Regenerate Grid' : 'Generate Grid'}
          </Button>
        </div>

        {grids.length === 0 ? (
          <p className="text-sm text-[var(--color-text-secondary)]">
            No grid yet. Divide the survey area into a grid (e.g. 3×3 — A1, A2, A3 / B1, B2, B3 / C1, C2, C3) to plan sampling coverage.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <div className="inline-grid gap-2" style={{ gridTemplateColumns: `repeat(${maxCol}, minmax(84px, 1fr))` }}>
              {rowLabels.map((row) =>
                grids
                  .filter((g) => g.rowLabel === row)
                  .sort((a, b) => a.colIndex - b.colIndex)
                  .map((g) => (
                    <button
                      key={g.id}
                      onClick={() => { setAssignModal(g); setAssignForm({ responsibleGeologistId: g.responsibleGeologist?.id ?? '', status: g.status }); }}
                      className={`rounded-[10px] border p-3 text-left hover:shadow-md transition-all
                        ${g.status === 'SAMPLED' ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-800' : ''}
                        ${g.status === 'SURVEYED' ? 'bg-amber-50 border-amber-200 dark:bg-amber-500/10 dark:border-amber-800' : ''}
                        ${g.status === 'PLANNED' ? 'bg-slate-50 border-slate-200 dark:bg-slate-800 dark:border-slate-700' : ''}
                      `}
                    >
                      <p className="text-sm font-bold text-[var(--color-text)] dark:text-white">{g.gridRef}</p>
                      <p className="text-[10px] text-[var(--color-text-secondary)] truncate">{g.responsibleGeologist?.fullName ?? 'Unassigned'}</p>
                      <p className="text-[10px] text-[var(--color-text-secondary)]">{g._count?.samples ?? 0} samples</p>
                    </button>
                  )),
              )}
            </div>
            <div className="flex items-center gap-4 mt-4 text-xs text-[var(--color-text-secondary)]">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-700 inline-block" /> Planned</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-200 inline-block" /> Surveyed</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-200 inline-block" /> Sampled</span>
            </div>
          </div>
        )}
      </Card>

      {/* Desktop Studies */}
      <Card>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="font-semibold text-[var(--color-text)] dark:text-white flex items-center gap-2">
            <FileText size={16} /> Desktop Studies
          </h3>
          <Button icon={<Plus size={14} />} onClick={() => setStudyModalOpen(true)} variant="secondary">Add Study</Button>
        </div>
        <p className="text-xs text-[var(--color-text-secondary)] mb-3">
          Satellite images, geological maps, previous drilling reports, soil reports, and mineral occurrence history reviewed before field work.
        </p>

        {studies.length === 0 ? (
          <p className="text-sm text-[var(--color-text-secondary)]">No desktop study records yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-700">
            {studies.map((s) => (
              <li key={s.id} className="py-3 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <p className="text-sm font-medium text-[var(--color-text)] dark:text-white">{s.title}</p>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    {studyTypeLabels[s.type] ?? s.type} · {s.studiedBy?.fullName ?? '—'} · {new Date(s.studiedAt).toLocaleDateString()}
                  </p>
                </div>
                {s.referenceUrl && (
                  <a href={s.referenceUrl} target="_blank" rel="noreferrer" className="text-xs text-[var(--color-primary)] hover:underline">Open reference</a>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Generate Grid Modal */}
      <Modal open={gridModalOpen} onClose={() => setGridModalOpen(false)} title="Generate Exploration Grid" wide>
        <form onSubmit={generateGrid}>
          <p className="text-xs text-[var(--color-text-secondary)] mb-4 flex items-center gap-1">
            <MapPin size={13} /> Enter the survey area's bounding box (GPS corners). The area will be divided into rows × columns (A1, A2… B1, B2…).
          </p>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Rows" required>
              <Input type="number" min={1} required value={gridForm.rows} onChange={(e) => setGridForm({ ...gridForm, rows: Number(e.target.value) })} />
            </Field>
            <Field label="Columns" required>
              <Input type="number" min={1} required value={gridForm.cols} onChange={(e) => setGridForm({ ...gridForm, cols: Number(e.target.value) })} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Min Latitude" required>
              <Input type="number" step="any" required value={gridForm.minLatitude} onChange={(e) => setGridForm({ ...gridForm, minLatitude: e.target.value })} />
            </Field>
            <Field label="Max Latitude" required>
              <Input type="number" step="any" required value={gridForm.maxLatitude} onChange={(e) => setGridForm({ ...gridForm, maxLatitude: e.target.value })} />
            </Field>
            <Field label="Min Longitude" required>
              <Input type="number" step="any" required value={gridForm.minLongitude} onChange={(e) => setGridForm({ ...gridForm, minLongitude: e.target.value })} />
            </Field>
            <Field label="Max Longitude" required>
              <Input type="number" step="any" required value={gridForm.maxLongitude} onChange={(e) => setGridForm({ ...gridForm, maxLongitude: e.target.value })} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setGridModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Generating...' : 'Generate Grid'}</Button>
          </div>
        </form>
      </Modal>

      {/* Add Study Modal */}
      <Modal open={studyModalOpen} onClose={() => setStudyModalOpen(false)} title="Add Desktop Study Record">
        <form onSubmit={submitStudy}>
          <Field label="Study Type" required>
            <Select value={studyForm.type} onChange={(e) => setStudyForm({ ...studyForm, type: e.target.value })}>
              {Object.entries(studyTypeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          </Field>
          <Field label="Title" required>
            <Input required value={studyForm.title} onChange={(e) => setStudyForm({ ...studyForm, title: e.target.value })} placeholder="Regional geological map 2024" />
          </Field>
          <Field label="Reference URL / File Path">
            <Input value={studyForm.referenceUrl} onChange={(e) => setStudyForm({ ...studyForm, referenceUrl: e.target.value })} placeholder="https://..." />
          </Field>
          <Field label="Notes">
            <Textarea value={studyForm.notes} onChange={(e) => setStudyForm({ ...studyForm, notes: e.target.value })} />
          </Field>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setStudyModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Add Study'}</Button>
          </div>
        </form>
      </Modal>

      {/* Assign / Update Grid Cell Modal */}
      <Modal open={!!assignModal} onClose={() => setAssignModal(null)} title={`Grid Cell ${assignModal?.gridRef ?? ''}`}>
        <form onSubmit={submitAssign}>
          <Field label="Responsible Geologist">
            <Select value={assignForm.responsibleGeologistId} onChange={(e) => setAssignForm({ ...assignForm, responsibleGeologistId: e.target.value })}>
              <option value="">Unassigned</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.fullName}</option>)}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={assignForm.status} onChange={(e) => setAssignForm({ ...assignForm, status: e.target.value })}>
              <option value="PLANNED">Planned</option>
              <option value="SURVEYED">Surveyed</option>
              <option value="SAMPLED">Sampled</option>
            </Select>
          </Field>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setAssignModal(null)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
