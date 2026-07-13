import { useEffect, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Field, Input, Select, Textarea } from '../components/ui/Input';
import { StatusBadge, Badge } from '../components/ui/Badge';
import { useToast } from '../context/ToastContext';
import type { Project } from '../lib/types';

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { push } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    code: '', name: '', type: 'GREENFIELD', client: '', areaSqKm: '', explorationLicence: '', description: '',
  });

  function load() {
    setLoading(true);
    api.get('/projects').then((res) => setProjects(res.data)).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/projects', {
        ...form,
        areaSqKm: form.areaSqKm ? Number(form.areaSqKm) : undefined,
      });
      push('success', 'Project imesajiliwa kikamilifu');
      setOpen(false);
      setForm({ code: '', name: '', type: 'GREENFIELD', client: '', areaSqKm: '', explorationLicence: '', description: '' });
      load();
    } catch {
      push('error', 'Imeshindwa kuhifadhi project');
    } finally {
      setSaving(false);
    }
  }

  const columns: Column<Project>[] = [
    { key: 'code', header: 'Code', sortable: true, accessor: (r) => r.code },
    { key: 'name', header: 'Project Name', sortable: true, accessor: (r) => r.name, render: (r) => (
      <button onClick={() => navigate(`/projects/${r.id}`)} className="font-medium text-[var(--color-primary)] hover:underline text-left">{r.name}</button>
    ) },
    { key: 'type', header: 'Type', render: (r) => <Badge color={r.type === 'GREENFIELD' ? 'green' : 'blue'}>{r.type}</Badge> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'client', header: 'Client', render: (r) => r.client ?? '—' },
    { key: 'sites', header: 'Mine Sites', render: (r) => r._count?.mineSites ?? 0 },
    { key: 'samples', header: 'Samples', render: (r) => r._count?.samples ?? 0 },
    { key: 'manager', header: 'Manager', render: (r) => r.manager?.fullName ?? '—' },
  ];

  return (
    <AppLayout title="Projects">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <p className="text-sm text-[var(--color-text-secondary)]">Exploration & mining projects — Greenfield and Brownfield</p>
        <Button icon={<Plus size={16} />} onClick={() => setOpen(true)}>Add Project</Button>
      </div>

      <DataTable
        columns={columns}
        data={projects}
        loading={loading}
        rowKey={(r) => r.id}
        emptyTitle="No projects found."
        emptyMessage='Click "Add Project" to create your first exploration or mining project.'
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Create Exploration Project" wide>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Project Code" required>
              <Input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="GOLD-LV-01" />
            </Field>
            <Field label="Project Type" required>
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="GREENFIELD">Greenfield</option>
                <option value="BROWNFIELD">Brownfield</option>
              </Select>
            </Field>
          </div>
          <Field label="Project Name" required>
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Lake Victoria Gold Project" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Client">
              <Input value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} />
            </Field>
            <Field label="Area (sq km)">
              <Input type="number" value={form.areaSqKm} onChange={(e) => setForm({ ...form, areaSqKm: e.target.value })} />
            </Field>
          </div>
          <Field label="Exploration Licence">
            <Input value={form.explorationLicence} onChange={(e) => setForm({ ...form, explorationLicence: e.target.value })} />
          </Field>
          <Field label="Description">
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Project'}</Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
