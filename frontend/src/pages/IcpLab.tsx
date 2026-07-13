import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FlaskConical, Beaker } from 'lucide-react';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Field, Input, Select } from '../components/ui/Input';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { useToast } from '../context/ToastContext';

type Tab = 'digestions' | 'batches';

const DIGESTION_METHOD_LABELS: Record<string, string> = {
  FOUR_ACID: 'Four Acid Digestion (ICP-001)',
  AQUA_REGIA: 'Aqua Regia Digestion (ICP-002)',
  OTHER: 'Other',
};

export default function IcpLab() {
  const [tab, setTab] = useState<Tab>('digestions');
  const [digestions, setDigestions] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [pendingTests, setPendingTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [digestModal, setDigestModal] = useState(false);
  const [batchModal, setBatchModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const { push } = useToast();
  const navigate = useNavigate();

  const [digestForm, setDigestForm] = useState({ analyticalTestId: '', digestionMethod: 'FOUR_ACID', methodCode: 'ICP-001', digestionBatchNo: '', sampleWeightG: '0.25', reagentBatchNumbers: '', instrumentId: '' });
  const [batchForm, setBatchForm] = useState({ batchNumber: '', instrumentId: '', runId: '' });

  function load() {
    setLoading(true);
    Promise.all([api.get('/icp/digestions'), api.get('/icp/batches')])
      .then(([d, b]) => { setDigestions(d.data); setBatches(b.data); })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    api.get('/analytical-tests').then((res) => {
      setPendingTests(res.data.filter((t: any) => ['ICP_OES', 'ICP_MS'].includes(t.testMethod?.code)));
    });
  }, []);

  async function submitDigestion(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/icp/digestions', { ...digestForm, sampleWeightG: Number(digestForm.sampleWeightG) });
      push('success', 'Digestion imerekodiwa');
      setDigestModal(false);
      load();
    } catch (err: any) {
      push('error', err?.response?.data?.message?.toString?.() ?? 'Imeshindwa kurekodi digestion');
    } finally { setSaving(false); }
  }

  async function submitBatch(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/icp/batches', batchForm);
      push('success', `ICP Batch ${data.batchNumber} imeundwa`);
      setBatchModal(false);
      navigate(`/icp-lab/batches/${data.id}`);
    } catch {
      push('error', 'Imeshindwa kuunda batch');
    } finally { setSaving(false); }
  }

  async function reviewDigestion(id: string, qualityStatus: 'PASS' | 'REPEAT' | 'REJECTED') {
    try {
      await api.patch(`/icp/digestions/${id}/review`, { qualityStatus });
      push(qualityStatus === 'PASS' ? 'success' : 'warning', `Digestion: ${qualityStatus}`);
      load();
    } catch {
      push('error', 'Imeshindwa kupitia digestion');
    }
  }

  const digestionColumns: Column<any>[] = [
    { key: 'sample', header: 'Sample', render: (r) => r.analyticalTest?.sample?.sampleCode ?? '—' },
    { key: 'method', header: 'Method', render: (r) => DIGESTION_METHOD_LABELS[r.digestionMethod] ?? r.digestionMethod },
    { key: 'batchNo', header: 'Digestion Batch', render: (r) => r.digestionBatchNo ?? '—' },
    { key: 'weight', header: 'Weight (g)', render: (r) => r.sampleWeightG ?? '—' },
    { key: 'analyst', header: 'Analyst', render: (r) => r.analyst?.fullName ?? '—' },
    { key: 'status', header: 'Quality', render: (r) => r.qualityStatus ? <StatusBadge status={r.qualityStatus} /> : <Badge color="gray">Pending</Badge> },
    {
      key: 'actions', header: 'Review',
      render: (r) => !r.qualityStatus ? (
        <div className="flex gap-2">
          <button onClick={() => reviewDigestion(r.id, 'PASS')} className="text-[var(--color-success)] text-xs font-medium hover:underline">Pass</button>
          <button onClick={() => reviewDigestion(r.id, 'REPEAT')} className="text-[var(--color-warning)] text-xs font-medium hover:underline">Repeat</button>
          <button onClick={() => reviewDigestion(r.id, 'REJECTED')} className="text-[var(--color-danger)] text-xs font-medium hover:underline">Reject</button>
        </div>
      ) : <span className="text-xs text-[var(--color-text-secondary)]">Reviewed</span>,
    },
  ];

  const batchColumns: Column<any>[] = [
    { key: 'batchNumber', header: 'Batch No.', render: (r) => (
      <button onClick={() => navigate(`/icp-lab/batches/${r.id}`)} className="font-medium text-[var(--color-primary)] hover:underline">{r.batchNumber}</button>
    ) },
    { key: 'instrument', header: 'Instrument', render: (r) => r.instrumentId ?? '—' },
    { key: 'samples', header: 'Samples', render: (r) => r._count?.analyticalTests ?? 0 },
    { key: 'qc', header: 'QC Samples', render: (r) => r._count?.qualityControls ?? 0 },
    { key: 'analyst', header: 'Analyst', render: (r) => r.analyst?.fullName ?? '—' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <AppLayout title="ICP Laboratory">
      <p className="text-sm text-[var(--color-text-secondary)] mb-4">Acid digestion, analytical batches with QA/QC, and multi-element results</p>

      <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-700">
        <button
          onClick={() => setTab('digestions')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === 'digestions' ? 'border-[var(--color-primary)] text-[var(--color-primary)]' : 'border-transparent text-[var(--color-text-secondary)]'}`}
        >
          <Beaker size={14} className="inline mr-1.5 -mt-0.5" /> Digestions
        </button>
        <button
          onClick={() => setTab('batches')}
          className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === 'batches' ? 'border-[var(--color-primary)] text-[var(--color-primary)]' : 'border-transparent text-[var(--color-text-secondary)]'}`}
        >
          <FlaskConical size={14} className="inline mr-1.5 -mt-0.5" /> Analytical Batches
        </button>
      </div>

      {tab === 'digestions' && (
        <>
          <div className="flex justify-end mb-3">
            <Button icon={<Plus size={16} />} onClick={() => setDigestModal(true)}>Record Digestion</Button>
          </div>
          <DataTable
            columns={digestionColumns} data={digestions} loading={loading} rowKey={(r) => r.id}
            emptyTitle="No digestion records found."
            emptyMessage='Click "Record Digestion" for a sample with ICP-OES/ICP-MS requested.'
          />
        </>
      )}

      {tab === 'batches' && (
        <>
          <div className="flex justify-end mb-3">
            <Button icon={<Plus size={16} />} onClick={() => setBatchModal(true)}>Create Batch</Button>
          </div>
          <DataTable
            columns={batchColumns} data={batches} loading={loading} rowKey={(r) => r.id}
            emptyTitle="No ICP batches found."
            emptyMessage='Click "Create Batch" to group samples for an ICP instrument run.'
          />
        </>
      )}

      <Modal open={digestModal} onClose={() => setDigestModal(false)} title="Record Acid Digestion" wide>
        <form onSubmit={submitDigestion}>
          <Field label="Sample (ICP-OES / ICP-MS requested)" required>
            <Select required value={digestForm.analyticalTestId} onChange={(e) => setDigestForm({ ...digestForm, analyticalTestId: e.target.value })}>
              <option value="">Select sample…</option>
              {pendingTests.map((t) => <option key={t.id} value={t.id}>{t.sample?.sampleCode} — {t.testMethod?.name}</option>)}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Digestion Method">
              <Select value={digestForm.digestionMethod} onChange={(e) => setDigestForm({ ...digestForm, digestionMethod: e.target.value, methodCode: e.target.value === 'FOUR_ACID' ? 'ICP-001' : e.target.value === 'AQUA_REGIA' ? 'ICP-002' : '' })}>
                <option value="FOUR_ACID">Four Acid Digestion (ICP-001)</option>
                <option value="AQUA_REGIA">Aqua Regia Digestion (ICP-002)</option>
                <option value="OTHER">Other</option>
              </Select>
            </Field>
            <Field label="Digestion Batch No">
              <Input value={digestForm.digestionBatchNo} onChange={(e) => setDigestForm({ ...digestForm, digestionBatchNo: e.target.value })} placeholder="DIG-2026-001" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Sample Weight (g)">
              <Input type="number" step="any" value={digestForm.sampleWeightG} onChange={(e) => setDigestForm({ ...digestForm, sampleWeightG: e.target.value })} />
            </Field>
            <Field label="Instrument / Digestion Block ID">
              <Input value={digestForm.instrumentId} onChange={(e) => setDigestForm({ ...digestForm, instrumentId: e.target.value })} />
            </Field>
          </div>
          <Field label="Reagent Batch Numbers">
            <Input value={digestForm.reagentBatchNumbers} onChange={(e) => setDigestForm({ ...digestForm, reagentBatchNumbers: e.target.value })} placeholder="HNO3-2026-04, HCl-2026-11..." />
          </Field>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setDigestModal(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Record Digestion'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={batchModal} onClose={() => setBatchModal(false)} title="Create ICP Analytical Batch">
        <form onSubmit={submitBatch}>
          <Field label="Batch Number" required>
            <Input required value={batchForm.batchNumber} onChange={(e) => setBatchForm({ ...batchForm, batchNumber: e.target.value })} placeholder="ICP-BATCH-001" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Instrument ID">
              <Input value={batchForm.instrumentId} onChange={(e) => setBatchForm({ ...batchForm, instrumentId: e.target.value })} />
            </Field>
            <Field label="Run ID">
              <Input value={batchForm.runId} onChange={(e) => setBatchForm({ ...batchForm, runId: e.target.value })} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setBatchModal(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Creating...' : 'Create Batch'}</Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
