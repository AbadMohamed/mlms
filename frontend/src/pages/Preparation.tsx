import { useEffect, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Field, Input } from '../components/ui/Input';
import { StatusBadge } from '../components/ui/Badge';
import { useToast } from '../context/ToastContext';

interface Batch {
  id: string; batchNumber: string; equipment?: string; startedAt: string; completedAt?: string;
  operator?: { fullName: string }; steps: any[];
}

export default function Preparation() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { push } = useToast();
  const [form, setForm] = useState({ batchNumber: '', equipment: '', notes: '' });

  function load() {
    setLoading(true);
    api.get('/preparation/batches').then((res) => setBatches(res.data)).finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/preparation/batches', form);
      push('success', 'Batch ya maandalizi imeundwa');
      setOpen(false);
      setForm({ batchNumber: '', equipment: '', notes: '' });
      load();
    } catch {
      push('error', 'Imeshindwa kuunda batch');
    } finally { setSaving(false); }
  }

  const columns: Column<Batch>[] = [
    { key: 'batchNumber', header: 'Batch Number', sortable: true, accessor: (r) => r.batchNumber },
    { key: 'equipment', header: 'Equipment', render: (r) => r.equipment ?? '—' },
    { key: 'operator', header: 'Operator', render: (r) => r.operator?.fullName ?? '—' },
    { key: 'steps', header: 'Steps Recorded', render: (r) => r.steps?.length ?? 0 },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.completedAt ? 'ARCHIVED' : 'IN_PREPARATION'} /> },
    { key: 'startedAt', header: 'Started', render: (r) => new Date(r.startedAt).toLocaleDateString() },
  ];

  return (
    <AppLayout title="Sample Preparation">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <p className="text-sm text-[var(--color-text-secondary)]">Drying, crushing, splitting & pulverizing batches</p>
        <Button icon={<Plus size={16} />} onClick={() => setOpen(true)}>New Batch</Button>
      </div>

      <DataTable
        columns={columns} data={batches} loading={loading} rowKey={(r) => r.id}
        emptyTitle="No preparation batches found."
        emptyMessage='Click "New Batch" to start a sample preparation batch.'
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Create Preparation Batch">
        <form onSubmit={handleSubmit}>
          <Field label="Batch Number" required>
            <Input required value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} placeholder="BATCH-2026-001" />
          </Field>
          <Field label="Equipment">
            <Input value={form.equipment} onChange={(e) => setForm({ ...form, equipment: e.target.value })} placeholder="Jaw Crusher #2" />
          </Field>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Create Batch'}</Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
