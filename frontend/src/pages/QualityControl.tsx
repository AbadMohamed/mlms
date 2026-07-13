import { useEffect, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Field, Input, Select } from '../components/ui/Input';
import { StatusBadge } from '../components/ui/Badge';
import { useToast } from '../context/ToastContext';

interface QcRow {
  id: string; type: string; expectedValue?: number; measuredValue?: number;
  deviationPercent?: number; status: string; sample?: { sampleCode: string };
}

export default function QualityControl() {
  const [rows, setRows] = useState<QcRow[]>([]);
  const [samples, setSamples] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { push } = useToast();

  const [form, setForm] = useState({ sampleId: '', type: 'BLANK', expectedValue: '', measuredValue: '', isBlind: false });

  function load() {
    setLoading(true);
    api.get('/quality-control').then((res) => setRows(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    api.get('/samples').then((res) => setSamples(res.data));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/quality-control', {
        ...form,
        expectedValue: form.expectedValue ? Number(form.expectedValue) : undefined,
        measuredValue: form.measuredValue ? Number(form.measuredValue) : undefined,
      });
      push('success', 'QC record imeongezwa');
      setOpen(false);
      setForm({ sampleId: '', type: 'BLANK', expectedValue: '', measuredValue: '', isBlind: false });
      load();
    } catch {
      push('error', 'Imeshindwa kuongeza QC record');
    } finally { setSaving(false); }
  }

  async function review(id: string, status: 'PASS' | 'FAIL') {
    try {
      await api.patch(`/quality-control/${id}/review`, { status });
      push(status === 'PASS' ? 'success' : 'warning', `QC ime-${status === 'PASS' ? 'pitishwa' : 'kataliwa'}`);
      load();
    } catch {
      push('error', 'Imeshindwa kupitia QC');
    }
  }

  const columns: Column<QcRow>[] = [
    { key: 'sample', header: 'Sample', render: (r) => r.sample?.sampleCode ?? '—' },
    { key: 'type', header: 'QC Type', render: (r) => r.type },
    { key: 'expectedValue', header: 'Expected', render: (r) => r.expectedValue ?? '—' },
    { key: 'measuredValue', header: 'Measured', render: (r) => r.measuredValue ?? '—' },
    { key: 'deviationPercent', header: 'Deviation %', render: (r) => r.deviationPercent != null ? `${r.deviationPercent.toFixed(1)}%` : '—' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions', header: 'Review',
      render: (r) => r.status === 'UNDER_REVIEW' ? (
        <div className="flex gap-3">
          <button onClick={() => review(r.id, 'PASS')} className="text-[var(--color-success)] text-xs font-medium hover:underline">Pass</button>
          <button onClick={() => review(r.id, 'FAIL')} className="text-[var(--color-danger)] text-xs font-medium hover:underline">Fail</button>
        </div>
      ) : <span className="text-xs text-[var(--color-text-secondary)]">Reviewed</span>,
    },
  ];

  return (
    <AppLayout title="Quality Control">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <p className="text-sm text-[var(--color-text-secondary)]">Blanks, duplicates, CRMs & control charts</p>
        <Button icon={<Plus size={16} />} onClick={() => setOpen(true)}>New QC Record</Button>
      </div>

      <DataTable
        columns={columns} data={rows} loading={loading} rowKey={(r) => r.id}
        emptyTitle="No QC records found."
        emptyMessage='Click "New QC Record" to log a blank, duplicate, or CRM check.'
      />

      <Modal open={open} onClose={() => setOpen(false)} title="New Quality Control Record">
        <form onSubmit={handleSubmit}>
          <Field label="Sample">
            <Select value={form.sampleId} onChange={(e) => setForm({ ...form, sampleId: e.target.value })}>
              <option value="">Select sample…</option>
              {samples.map((s) => <option key={s.id} value={s.id}>{s.sampleCode}</option>)}
            </Select>
          </Field>
          <Field label="QC Type" required>
            <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="BLANK">Blank</option>
              <option value="DUPLICATE">Duplicate</option>
              <option value="CRM">Certified Reference Material</option>
              <option value="CONTROL_CHART">Control Chart</option>
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Expected Value">
              <Input type="number" step="any" value={form.expectedValue} onChange={(e) => setForm({ ...form, expectedValue: e.target.value })} />
            </Field>
            <Field label="Measured Value">
              <Input type="number" step="any" value={form.measuredValue} onChange={(e) => setForm({ ...form, measuredValue: e.target.value })} />
            </Field>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] -mt-2 mb-3">Deviation over 10% is automatically flagged as FAIL.</p>
          <label className="flex items-center gap-2 text-sm text-[var(--color-text)] dark:text-slate-200 mb-4">
            <input type="checkbox" checked={form.isBlind} onChange={(e) => setForm({ ...form, isBlind: e.target.checked })} className="rounded border-slate-300" />
            Blind sample (analyst does not see expected value)
          </label>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Record'}</Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
