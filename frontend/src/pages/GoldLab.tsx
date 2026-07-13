import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Flame } from 'lucide-react';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Field, Input, Select } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../context/ToastContext';

const STAGE_LABELS: Record<string, string> = {
  PULVERIZED: 'Pulverized', TEST_PORTION_WEIGHED: 'Portion Weighed', FLUX_ADDED: 'Flux Added',
  FUSION_COMPLETED: 'Fusion Done', LEAD_BUTTON_PRODUCED: 'Lead Button', CUPELLATION_COMPLETED: 'Cupellation Done',
  BEAD_PRODUCED: 'Bead Produced', AAS_COMPLETED: 'AAS Done', RESULT_VERIFIED: 'Verified',
  APPROVED: 'Approved', REPEAT_REQUIRED: 'Repeat Required',
};

const stageColor: Record<string, string> = {
  APPROVED: 'green', REPEAT_REQUIRED: 'red', AAS_COMPLETED: 'purple', RESULT_VERIFIED: 'blue',
};

interface FireAssayRow {
  id: string; stage: string; auResultGpt?: number; certificateNo?: string;
  analyticalTest?: { sample?: { sampleCode: string; labNumber?: string } };
}

export default function GoldLab() {
  const [rows, setRows] = useState<FireAssayRow[]>([]);
  const [pendingTests, setPendingTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { push } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ analyticalTestId: '', prepBatchId: '', pulverizerId: '' });

  function load() {
    setLoading(true);
    api.get('/fire-assay').then((res) => setRows(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    api.get('/analytical-tests').then((res) => {
      setPendingTests(res.data.filter((t: any) => t.testMethod?.code === 'FIRE_ASSAY'));
    });
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.analyticalTestId) {
      push('warning', 'Chagua Fire Assay test kwanza');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.post('/fire-assay', form);
      push('success', 'Fire Assay process imeanzishwa — hatua ya 1: Pulverized');
      setOpen(false);
      navigate(`/gold-lab/${data.id}`);
    } catch (err: any) {
      push('error', err?.response?.data?.message?.toString?.() ?? 'Imeshindwa kuanzisha process');
    } finally { setSaving(false); }
  }

  const columns: Column<FireAssayRow>[] = [
    { key: 'sampleCode', header: 'Sample', render: (r) => (
      <button onClick={() => navigate(`/gold-lab/${r.id}`)} className="font-medium text-[var(--color-primary)] hover:underline">
        {r.analyticalTest?.sample?.sampleCode ?? '—'}
      </button>
    ) },
    { key: 'labNumber', header: 'Lab No.', render: (r) => r.analyticalTest?.sample?.labNumber ?? '—' },
    { key: 'stage', header: 'Stage', render: (r) => <Badge color={stageColor[r.stage] ?? 'gray'}>{STAGE_LABELS[r.stage] ?? r.stage}</Badge> },
    { key: 'auResultGpt', header: 'Au Result', render: (r) => r.auResultGpt != null ? `${r.auResultGpt} g/t` : '—' },
    { key: 'certificateNo', header: 'Certificate', render: (r) => r.certificateNo ?? '—' },
  ];

  return (
    <AppLayout title="Gold Laboratory — Fire Assay">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <p className="text-sm text-[var(--color-text-secondary)]">Fire Assay with AAS finish — 9-stage traceable workflow</p>
        <Button icon={<Plus size={16} />} onClick={() => setOpen(true)}>Start Fire Assay</Button>
      </div>

      <DataTable
        columns={columns} data={rows} loading={loading} rowKey={(r) => r.id}
        emptyTitle="No fire assay processes found."
        emptyMessage='Click "Start Fire Assay" for a sample that has a Fire Assay test requested.'
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Start Fire Assay Process">
        <form onSubmit={handleSubmit}>
          <Field label="Fire Assay Test" required>
            <Select required value={form.analyticalTestId} onChange={(e) => setForm({ ...form, analyticalTestId: e.target.value })}>
              <option value="">Select sample with Fire Assay requested…</option>
              {pendingTests.map((t) => <option key={t.id} value={t.id}>{t.sample?.sampleCode} ({t.sample?.labNumber ?? 'no lab #'})</option>)}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Preparation Batch ID">
              <Input value={form.prepBatchId} onChange={(e) => setForm({ ...form, prepBatchId: e.target.value })} />
            </Field>
            <Field label="Pulverizer ID">
              <Input value={form.pulverizerId} onChange={(e) => setForm({ ...form, pulverizerId: e.target.value })} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving} icon={<Flame size={14} />}>{saving ? 'Starting...' : 'Start Process'}</Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
