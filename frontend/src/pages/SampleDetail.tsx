import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, User, Package, Beaker, FlaskConical, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';
import { ProcessStepper, type StepDef } from '../components/ui/ProcessStepper';

const STATUS_FLOW = [
  'COLLECTED', 'IN_TRANSIT', 'RECEIVED', 'IN_PREPARATION', 'IN_ANALYSIS',
  'QUALITY_CHECK', 'VALIDATED', 'APPROVED', 'REPORTED', 'ARCHIVED',
];

const SAMPLE_STEPS: StepDef[] = [
  { key: 'COLLECTED', label: 'Field Collection' },
  { key: 'IN_TRANSIT', label: 'Transport' },
  { key: 'RECEIVED', label: 'Lab Reception' },
  { key: 'IN_PREPARATION', label: 'Preparation' },
  { key: 'IN_ANALYSIS', label: 'Analysis' },
  { key: 'QUALITY_CHECK', label: 'Quality Control' },
  { key: 'VALIDATED', label: 'Validation' },
  { key: 'APPROVED', label: 'Approval' },
  { key: 'REPORTED', label: 'Report Sent' },
  { key: 'ARCHIVED', label: 'Archived' },
];

export default function SampleDetail() {
  const { id } = useParams();
  const [sample, setSample] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { push } = useToast();

  function load() {
    setLoading(true);
    api.get(`/samples/${id}`).then((res) => setSample(res.data)).finally(() => setLoading(false));
  }

  useEffect(load, [id]);

  async function advanceStatus() {
    if (!sample) return;
    const idx = STATUS_FLOW.indexOf(sample.status);
    const next = STATUS_FLOW[idx + 1];
    if (!next) return;
    try {
      await api.patch(`/samples/${id}/status`, { toStatus: next, notes: `Advanced to ${next}` });
      push('success', `Status ya sampuli imebadilika kuwa ${next.replace(/_/g, ' ')}`);
      load();
    } catch {
      push('error', 'Imeshindwa kubadilisha status');
    }
  }

  async function receiveSample() {
    try {
      await api.patch(`/samples/${id}/receive`, { receptionCondition: 'Good' });
      push('success', 'Sampuli imepokelewa maabara');
      load();
    } catch {
      push('error', 'Imeshindwa kupokea sampuli');
    }
  }

  if (loading || !sample) {
    return (
      <AppLayout title="Sample Details">
        <div className="space-y-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-64" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={`Sample ${sample.sampleCode}`}>
      <Link to="/samples" className="inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] mb-4">
        <ArrowLeft size={14} /> Back to Samples
      </Link>

      <Card className="mb-5 overflow-x-auto">
        <h3 className="font-semibold text-[var(--color-text)] dark:text-white mb-4">Sample Workflow Progress</h3>
        <ProcessStepper steps={SAMPLE_STEPS} currentKey={sample.status} rejectedKey="REJECTED" />
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-[var(--color-text)] dark:text-white">{sample.sampleCode}</h3>
            <StatusBadge status={sample.status} />
          </div>
          {sample.qrCode && <img src={sample.qrCode} alt="QR" className="w-32 h-32 mx-auto mb-4" />}
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between"><dt className="text-[var(--color-text-secondary)] flex items-center gap-1"><Package size={14} />Lab No.</dt><dd className="font-medium">{sample.labNumber ?? '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-[var(--color-text-secondary)]">Project</dt><dd className="font-medium">{sample.project?.name}</dd></div>
            <div className="flex justify-between"><dt className="text-[var(--color-text-secondary)]">Rock Type</dt><dd className="font-medium">{sample.rockType}</dd></div>
            <div className="flex justify-between"><dt className="text-[var(--color-text-secondary)] flex items-center gap-1"><Calendar size={14} />Collected</dt><dd className="font-medium">{sample.collectedAt ? new Date(sample.collectedAt).toLocaleDateString() : '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-[var(--color-text-secondary)] flex items-center gap-1"><User size={14} />Collector</dt><dd className="font-medium">{sample.collector?.fullName ?? '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-[var(--color-text-secondary)] flex items-center gap-1"><MapPin size={14} />GPS</dt><dd className="font-medium">{sample.latitude?.toFixed?.(4)}, {sample.longitude?.toFixed?.(4)}</dd></div>
            <div className="flex justify-between"><dt className="text-[var(--color-text-secondary)]">Priority</dt><dd><StatusBadge status={sample.priority} /></dd></div>
            {sample.samplingMethod && (
              <div className="flex justify-between"><dt className="text-[var(--color-text-secondary)]">Sampling Method</dt><dd className="font-medium">{sample.samplingMethod.replace(/_/g, ' ')}</dd></div>
            )}
          </dl>

          {(sample.sealNumber || sample.sealStatus) && (
            <div className={`mt-3 rounded-[10px] p-2.5 text-xs ${sample.sealStatus === 'BROKEN' ? 'bg-red-50 dark:bg-red-500/10 text-[var(--color-danger)]' : 'bg-slate-50 dark:bg-slate-800 text-[var(--color-text-secondary)]'}`}>
              {sample.sealStatus === 'BROKEN' && <p className="font-semibold mb-0.5">⚠ Tamper alert — seal broken</p>}
              <p>Seal: {sample.sealNumber ?? '—'} · Status: {sample.sealStatus ?? 'Not set'}</p>
              {sample.isBlindSample && <p>🔒 Registered as blind sample</p>}
            </div>
          )}

          {(sample.samplingMethod === 'CHANNEL' || sample.samplingMethod === 'CHIP' || sample.samplingMethod === 'BULK' || sample.samplingMethod === 'BOREHOLE' || sample.samplingMethod === 'QUARTERING') && (
            <div className="mt-3 rounded-[10px] p-2.5 text-xs bg-purple-50 dark:bg-purple-500/10 text-[var(--color-text)] dark:text-slate-200 space-y-1">
              <p className="font-semibold text-[var(--color-text-secondary)]">Method Details</p>
              {sample.samplingMethod === 'CHANNEL' && (
                <p>Length: {sample.channelLength ?? '—'}m · Width: {sample.channelWidth ?? '—'}cm · Orientation: {sample.channelOrientation ?? '—'}</p>
              )}
              {sample.samplingMethod === 'CHIP' && (
                <p>Chips: {sample.chipCount ?? '—'} · Area: {sample.areaCovered ?? '—'}m²</p>
              )}
              {sample.samplingMethod === 'BULK' && (
                <>
                  <p>Container: {sample.bulkContainer ?? '—'}</p>
                  <p>Transport: {sample.bulkTransportDetails ?? '—'}</p>
                  <p>Storage: {sample.bulkStorageLocation ?? '—'}</p>
                  <p>Processing test: {sample.bulkProcessingTest ?? '—'}</p>
                </>
              )}
              {sample.samplingMethod === 'BOREHOLE' && (
                <>
                  <p>Core ID: {sample.coreId ?? '—'}</p>
                  <p>From: {sample.fromDepth ?? '—'}m · To: {sample.toDepth ?? '—'}m · Length: {sample.coreLength ?? '—'}m</p>
                  <p>Recovery: {sample.recoveryPercent ?? '—'}%</p>
                </>
              )}
              {sample.samplingMethod === 'QUARTERING' && (
                <p>Original: {sample.originalWeight ?? '—'}kg → Reduced: {sample.reducedWeight ?? '—'}kg ({sample.quarteringEquipment ?? '—'})</p>
              )}
            </div>
          )}
          {sample.remarks && <p className="mt-3 text-xs text-[var(--color-text-secondary)] italic">"{sample.remarks}"</p>}

          <div className="flex flex-col gap-2 mt-5">
            {sample.status === 'COLLECTED' || sample.status === 'IN_TRANSIT' ? (
              <Button variant="success" onClick={receiveSample}>Receive at Laboratory</Button>
            ) : (
              <Button variant="secondary" onClick={advanceStatus} disabled={sample.status === 'ARCHIVED'}>
                Advance Status →
              </Button>
            )}
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-5">
          <Card>
            <h3 className="font-semibold text-[var(--color-text)] dark:text-white mb-4 flex items-center gap-2">
              <ShieldCheck size={16} /> Chain of Custody
            </h3>
            <ol className="relative border-l border-slate-200 dark:border-slate-700 ml-2">
              {sample.trackingEvents?.map((ev: any) => (
                <li key={ev.id} className="mb-5 ml-4">
                  <div className="absolute w-2.5 h-2.5 bg-[var(--color-primary)] rounded-full -left-[5px] mt-1.5 border border-white dark:border-slate-800" />
                  <time className="text-xs text-[var(--color-text-secondary)]">{new Date(ev.timestamp).toLocaleString()}</time>
                  <p className="text-sm font-medium text-[var(--color-text)] dark:text-white">{ev.toStatus.replace(/_/g, ' ')}{ev.location ? ` — ${ev.location}` : ''}</p>
                  <p className="text-xs text-[var(--color-text-secondary)]">{ev.notes} {ev.actor ? `· ${ev.actor.fullName}` : ''}</p>
                </li>
              ))}
              {(!sample.trackingEvents || sample.trackingEvents.length === 0) && (
                <p className="text-sm text-[var(--color-text-secondary)]">No tracking events yet.</p>
              )}
            </ol>
          </Card>

          <Card>
            <h3 className="font-semibold text-[var(--color-text)] dark:text-white mb-3 flex items-center gap-2">
              <Beaker size={16} /> Preparation Steps
            </h3>
            {sample.preparationSteps?.length > 0 ? (
              <ul className="text-sm divide-y divide-slate-100 dark:divide-slate-700">
                {sample.preparationSteps.map((s: any) => (
                  <li key={s.id} className="py-2 flex justify-between">
                    <span>{s.stepType}</span>
                    <span className="text-[var(--color-text-secondary)]">{s.weightBefore ?? '—'}kg → {s.weightAfter ?? '—'}kg</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-[var(--color-text-secondary)]">No preparation steps recorded yet.</p>}
          </Card>

          <Card>
            <h3 className="font-semibold text-[var(--color-text)] dark:text-white mb-3 flex items-center gap-2">
              <FlaskConical size={16} /> Analytical Tests & Results
            </h3>
            {sample.analyticalTests?.length > 0 ? (
              <div className="space-y-3">
                {sample.analyticalTests.map((t: any) => (
                  <div key={t.id} className="border border-slate-100 dark:border-slate-700 rounded-[10px] p-3">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-sm font-medium">{t.testMethod?.name}</p>
                      <StatusBadge status={t.status} />
                    </div>
                    {t.results?.length > 0 ? (
                      <table className="w-full text-xs">
                        <tbody>
                          {t.results.map((r: any) => (
                            <tr key={r.id} className="border-t border-slate-50 dark:border-slate-800">
                              <td className="py-1 text-[var(--color-text-secondary)]">{r.analyte}</td>
                              <td className="py-1 font-medium text-right">{r.value} {r.unit}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : <p className="text-xs text-[var(--color-text-secondary)]">No results entered yet.</p>}
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-[var(--color-text-secondary)]">No analytical tests requested yet.</p>}
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
