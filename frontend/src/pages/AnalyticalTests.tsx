import { useEffect, useState, type FormEvent } from 'react';
import { Plus, FilePlus2 } from 'lucide-react';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Field, Input, Select } from '../components/ui/Input';
import { StatusBadge } from '../components/ui/Badge';
import { useToast } from '../context/ToastContext';

interface TestRow {
  id: string; status: string; requestedAt: string;
  sample?: { sampleCode: string; labNumber?: string };
  testMethod?: { name: string; defaultUnit?: string };
  instrument?: { name: string };
  analyst?: { fullName: string };
  results: any[];
}

export default function AnalyticalTests() {
  const [tests, setTests] = useState<TestRow[]>([]);
  const [samples, setSamples] = useState<any[]>([]);
  const [methods, setMethods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [resultOpen, setResultOpen] = useState<TestRow | null>(null);
  const [saving, setSaving] = useState(false);
  const { push } = useToast();

  const [form, setForm] = useState({ sampleId: '', testMethodId: '' });
  const [resultForm, setResultForm] = useState({ analyte: '', value: '', unit: '' });

  function load() {
    setLoading(true);
    api.get('/analytical-tests').then((res) => setTests(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    api.get('/samples').then((res) => setSamples(res.data));
    api.get('/test-methods').then((res) => setMethods(res.data));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/analytical-tests', form);
      push('success', 'Ombi la uchambuzi limetumwa');
      setOpen(false);
      setForm({ sampleId: '', testMethodId: '' });
      load();
    } catch {
      push('error', 'Imeshindwa kuomba uchambuzi');
    } finally { setSaving(false); }
  }

  async function submitResult(e: FormEvent) {
    e.preventDefault();
    if (!resultOpen) return;
    try {
      await api.post(`/analytical-tests/${resultOpen.id}/results`, {
        analyte: resultForm.analyte, value: Number(resultForm.value), unit: resultForm.unit,
      });
      push('success', 'Matokeo yameongezwa');
      setResultOpen(null);
      setResultForm({ analyte: '', value: '', unit: '' });
      load();
    } catch {
      push('error', 'Imeshindwa kuongeza matokeo');
    }
  }

  async function markComplete(id: string) {
    try {
      await api.patch(`/analytical-tests/${id}/complete`);
      push('success', 'Uchambuzi umekamilika, umepelekwa QC');
      load();
    } catch {
      push('error', 'Imeshindwa kukamilisha');
    }
  }

  const columns: Column<TestRow>[] = [
    { key: 'sampleCode', header: 'Sample', render: (r) => r.sample?.sampleCode ?? '—' },
    { key: 'method', header: 'Method', render: (r) => r.testMethod?.name ?? '—' },
    { key: 'analyst', header: 'Analyst', render: (r) => r.analyst?.fullName ?? '—' },
    { key: 'results', header: 'Results', render: (r) => r.results?.length ?? 0 },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions', header: 'Actions',
      render: (r) => (
        <div className="flex gap-3">
          <button onClick={() => setResultOpen(r)} className="text-[var(--color-primary)] text-xs font-medium hover:underline">Add Result</button>
          {r.status !== 'COMPLETED' && (
            <button onClick={() => markComplete(r.id)} className="text-[var(--color-success)] text-xs font-medium hover:underline">Complete</button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AppLayout title="Laboratory Analysis">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <p className="text-sm text-[var(--color-text-secondary)]">Fire Assay, ICP-OES, ICP-MS, XRF, AAS and more</p>
        <Button icon={<Plus size={16} />} onClick={() => setOpen(true)}>Request Test</Button>
      </div>

      <DataTable
        columns={columns} data={tests} loading={loading} rowKey={(r) => r.id}
        emptyTitle="No analytical tests found."
        emptyMessage='Click "Request Test" to send a sample for laboratory analysis.'
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Request Analytical Test">
        <form onSubmit={handleSubmit}>
          <Field label="Sample" required>
            <Select required value={form.sampleId} onChange={(e) => setForm({ ...form, sampleId: e.target.value })}>
              <option value="">Select sample…</option>
              {samples.map((s) => <option key={s.id} value={s.id}>{s.sampleCode}</option>)}
            </Select>
          </Field>
          <Field label="Test Method" required>
            <Select required value={form.testMethodId} onChange={(e) => setForm({ ...form, testMethodId: e.target.value })}>
              <option value="">Select method…</option>
              {methods.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          </Field>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Sending...' : 'Request Test'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!resultOpen} onClose={() => setResultOpen(null)} title={`Add Result — ${resultOpen?.sample?.sampleCode ?? ''}`}>
        <form onSubmit={submitResult}>
          <Field label="Analyte" required>
            <Input required value={resultForm.analyte} onChange={(e) => setResultForm({ ...resultForm, analyte: e.target.value })} placeholder="Au, Cu, Fe..." />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Value" required>
              <Input type="number" step="any" required value={resultForm.value} onChange={(e) => setResultForm({ ...resultForm, value: e.target.value })} />
            </Field>
            <Field label="Unit" required>
              <Input required value={resultForm.unit} onChange={(e) => setResultForm({ ...resultForm, unit: e.target.value })} placeholder="g/t" />
            </Field>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setResultOpen(null)}>Cancel</Button>
            <Button type="submit" icon={<FilePlus2 size={14} />}>Save Result</Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
