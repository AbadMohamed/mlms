import { useEffect, useState, type FormEvent } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, FlaskConical, ShieldCheck, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Field, Input, Select } from '../components/ui/Input';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';

const QC_LABELS: Record<string, string> = { BLANK: 'Blank', CRM: 'Standard (CRM)', DUPLICATE: 'Duplicate', CONTROL_CHART: 'Control Chart' };

export default function IcpBatchDetail() {
  const { id } = useParams();
  const [batch, setBatch] = useState<any>(null);
  const [availableTests, setAvailableTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { push } = useToast();

  const [addSamplesModal, setAddSamplesModal] = useState(false);
  const [selectedTestIds, setSelectedTestIds] = useState<string[]>([]);
  const [qcModal, setQcModal] = useState(false);
  const [qcForm, setQcForm] = useState({ type: 'BLANK', expectedValue: '', measuredValue: '' });
  const [resultModal, setResultModal] = useState<any>(null);
  const [resultRows, setResultRows] = useState([{ analyte: '', value: '', unit: 'ppm' }]);

  function load() {
    setLoading(true);
    api.get(`/icp/batches/${id}`).then((res) => setBatch(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    api.get('/analytical-tests').then((res) => {
      setAvailableTests(res.data.filter((t: any) => ['ICP_OES', 'ICP_MS'].includes(t.testMethod?.code) && !t.icpBatchId));
    });
  }, [id]);

  async function submitAddSamples(e: FormEvent) {
    e.preventDefault();
    if (selectedTestIds.length === 0) {
      push('warning', 'Chagua angalau sampuli moja');
      return;
    }
    try {
      await api.post(`/icp/batches/${id}/samples`, { analyticalTestIds: selectedTestIds });
      push('success', 'Sampuli zimeongezwa kwenye batch');
      setAddSamplesModal(false);
      setSelectedTestIds([]);
      load();
    } catch {
      push('error', 'Imeshindwa kuongeza sampuli');
    }
  }

  async function submitQc(e: FormEvent) {
    e.preventDefault();
    try {
      await api.post(`/icp/batches/${id}/qc-sample`, {
        type: qcForm.type,
        expectedValue: qcForm.expectedValue ? Number(qcForm.expectedValue) : undefined,
        measuredValue: qcForm.measuredValue ? Number(qcForm.measuredValue) : undefined,
      });
      push('success', `${QC_LABELS[qcForm.type]} imeongezwa kwenye batch`);
      setQcModal(false);
      setQcForm({ type: 'BLANK', expectedValue: '', measuredValue: '' });
      load();
    } catch {
      push('error', 'Imeshindwa kuongeza QC sample');
    }
  }

  async function submitResults(e: FormEvent) {
    e.preventDefault();
    const results = resultRows.filter((r) => r.analyte && r.value).map((r) => ({ analyte: r.analyte, value: Number(r.value), unit: r.unit }));
    if (results.length === 0) {
      push('warning', 'Ongeza angalau element moja');
      return;
    }
    try {
      await api.post('/icp/results/import', { analyticalTestId: resultModal.id, results });
      push('success', `Matokeo ${results.length} yameongezwa kwa ${resultModal.sample?.sampleCode}`);
      setResultModal(null);
      setResultRows([{ analyte: '', value: '', unit: 'ppm' }]);
      load();
    } catch {
      push('error', 'Imeshindwa kuongeza matokeo');
    }
  }

  async function reviewBatch(status: 'APPROVED' | 'FAILED' | 'QC_REVIEW') {
    try {
      await api.patch(`/icp/batches/${id}/review`, { status });
      push(status === 'APPROVED' ? 'success' : 'warning', `Batch: ${status.replace(/_/g, ' ')}`);
      load();
    } catch {
      push('error', 'Imeshindwa kupitia batch');
    }
  }

  function addResultRow() { setResultRows([...resultRows, { analyte: '', value: '', unit: 'ppm' }]); }
  function removeResultRow(i: number) { setResultRows(resultRows.filter((_, idx) => idx !== i)); }
  function updateResultRow(i: number, field: string, value: string) {
    setResultRows(resultRows.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)));
  }

  if (loading || !batch) {
    return <AppLayout title="ICP Batch"><Skeleton className="h-64" /></AppLayout>;
  }

  const blanksPass = batch.qualityControls?.filter((q: any) => q.type === 'BLANK').every((q: any) => q.status === 'PASS') ?? true;
  const allQcReviewed = batch.qualityControls?.every((q: any) => q.status !== 'UNDER_REVIEW') ?? true;

  return (
    <AppLayout title={`ICP Batch ${batch.batchNumber}`}>
      <Link to="/icp-lab" className="inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] mb-4">
        <ArrowLeft size={14} /> Back to ICP Lab
      </Link>

      <Card className="mb-5">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-xl font-bold text-[var(--color-text)] dark:text-white flex items-center gap-2"><FlaskConical size={18} /> {batch.batchNumber}</h2>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">Instrument: {batch.instrumentId ?? '—'} · Analyst: {batch.analyst?.fullName ?? '—'}</p>
          </div>
          <StatusBadge status={batch.status} />
        </div>

        {!blanksPass && (
          <p className="mt-3 text-sm text-[var(--color-danger)] bg-red-50 dark:bg-red-500/10 rounded-[10px] p-2.5">
            ⚠ Blank contamination detected — investigate before releasing results.
          </p>
        )}

        <div className="flex flex-wrap gap-2 mt-5">
          {batch.status === 'IN_PROGRESS' && <Button variant="secondary" onClick={() => reviewBatch('QC_REVIEW')}>Send to QC Review</Button>}
          {batch.status === 'QC_REVIEW' && (
            <>
              <Button variant="success" onClick={() => reviewBatch('APPROVED')} disabled={!allQcReviewed}>Approve Batch</Button>
              <Button variant="danger" onClick={() => reviewBatch('FAILED')}>Fail Batch</Button>
            </>
          )}
        </div>
        {batch.status === 'QC_REVIEW' && !allQcReviewed && (
          <p className="text-xs text-[var(--color-text-secondary)] mt-2">Review all QC samples (Blank/Standard/Duplicate) below before approving.</p>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-[var(--color-text)] dark:text-white">Samples ({batch.analyticalTests?.length ?? 0})</h3>
            <Button variant="secondary" icon={<Plus size={14} />} onClick={() => setAddSamplesModal(true)}>Add Samples</Button>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-700">
            {batch.analyticalTests?.map((t: any) => (
              <li key={t.id} className="py-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{t.sample?.sampleCode}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--color-text-secondary)]">{t.results?.length ?? 0} elements</span>
                    <button onClick={() => setResultModal(t)} className="text-[var(--color-primary)] text-xs font-medium hover:underline">Add Results</button>
                  </div>
                </div>
                {t.results?.length > 0 && (
                  <p className="text-[11px] text-[var(--color-text-secondary)] mt-1">
                    {t.results.slice(0, 6).map((r: any) => `${r.analyte}: ${r.value}${r.unit}`).join(' · ')}{t.results.length > 6 ? '…' : ''}
                  </p>
                )}
              </li>
            ))}
            {(!batch.analyticalTests || batch.analyticalTests.length === 0) && (
              <p className="text-sm text-[var(--color-text-secondary)] py-4">No samples added to this batch yet.</p>
            )}
          </ul>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-[var(--color-text)] dark:text-white flex items-center gap-2"><ShieldCheck size={16} /> QA/QC Samples</h3>
            <Button variant="secondary" icon={<Plus size={14} />} onClick={() => setQcModal(true)}>Add QC Sample</Button>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-700">
            {batch.qualityControls?.map((q: any) => (
              <li key={q.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <Badge color="purple">{QC_LABELS[q.type] ?? q.type}</Badge>
                  <span className="text-xs text-[var(--color-text-secondary)] ml-2">
                    Expected: {q.expectedValue ?? '—'} · Measured: {q.measuredValue ?? '—'}
                    {q.deviationPercent != null ? ` · Δ${q.deviationPercent.toFixed(1)}%` : ''}
                  </span>
                </div>
                <StatusBadge status={q.status} />
              </li>
            ))}
            {(!batch.qualityControls || batch.qualityControls.length === 0) && (
              <p className="text-sm text-[var(--color-text-secondary)] py-4">No QA/QC samples added yet — add a Blank, Standard, or Duplicate.</p>
            )}
          </ul>
        </Card>
      </div>

      <Modal open={addSamplesModal} onClose={() => setAddSamplesModal(false)} title="Add Samples to Batch">
        <form onSubmit={submitAddSamples}>
          <div className="max-h-64 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-[8px] p-2 space-y-1 mb-4">
            {availableTests.length === 0 && <p className="text-xs text-[var(--color-text-secondary)] p-2">No unbatched ICP-requested samples available.</p>}
            {availableTests.map((t) => (
              <label key={t.id} className="flex items-center gap-2 text-sm px-2 py-1.5 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800">
                <input
                  type="checkbox"
                  checked={selectedTestIds.includes(t.id)}
                  onChange={(e) => setSelectedTestIds(e.target.checked ? [...selectedTestIds, t.id] : selectedTestIds.filter((x) => x !== t.id))}
                  className="rounded border-slate-300"
                />
                {t.sample?.sampleCode} — {t.testMethod?.name}
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setAddSamplesModal(false)}>Cancel</Button>
            <Button type="submit">Add Selected ({selectedTestIds.length})</Button>
          </div>
        </form>
      </Modal>

      <Modal open={qcModal} onClose={() => setQcModal(false)} title="Add QA/QC Sample">
        <form onSubmit={submitQc}>
          <Field label="QC Type" required>
            <Select value={qcForm.type} onChange={(e) => setQcForm({ ...qcForm, type: e.target.value })}>
              <option value="BLANK">Blank (contamination check)</option>
              <option value="CRM">Standard / CRM (accuracy check)</option>
              <option value="DUPLICATE">Duplicate (precision check)</option>
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Expected Value"><Input type="number" step="any" value={qcForm.expectedValue} onChange={(e) => setQcForm({ ...qcForm, expectedValue: e.target.value })} placeholder={qcForm.type === 'BLANK' ? '0' : ''} /></Field>
            <Field label="Measured Value"><Input type="number" step="any" value={qcForm.measuredValue} onChange={(e) => setQcForm({ ...qcForm, measuredValue: e.target.value })} /></Field>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] -mt-2 mb-4">Deviation over 10% is automatically flagged as FAIL.</p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setQcModal(false)}>Cancel</Button>
            <Button type="submit">Add QC Sample</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!resultModal} onClose={() => setResultModal(null)} title={`Add Element Results — ${resultModal?.sample?.sampleCode ?? ''}`} wide>
        <form onSubmit={submitResults}>
          <p className="text-xs text-[var(--color-text-secondary)] mb-3">Add each element reported by the ICP instrument (up to 35+).</p>
          <div className="space-y-2 max-h-72 overflow-y-auto mb-3">
            {resultRows.map((row, i) => (
              <div key={i} className="grid grid-cols-[2fr_2fr_1.5fr_auto] gap-2 items-center">
                <Input placeholder="Element (Cu, Zn, Ni...)" value={row.analyte} onChange={(e) => updateResultRow(i, 'analyte', e.target.value)} />
                <Input type="number" step="any" placeholder="Value" value={row.value} onChange={(e) => updateResultRow(i, 'value', e.target.value)} />
                <Input placeholder="ppm / %" value={row.unit} onChange={(e) => updateResultRow(i, 'unit', e.target.value)} />
                <button type="button" onClick={() => removeResultRow(i)} className="text-[var(--color-danger)] p-1.5 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          <Button type="button" variant="secondary" onClick={addResultRow} className="mb-4">+ Add Element</Button>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setResultModal(null)}>Cancel</Button>
            <Button type="submit">Save Results</Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
