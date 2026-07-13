import { useEffect, useState, type FormEvent } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Flame, Award } from 'lucide-react';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Field, Input, Select, Textarea } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';
import { ProcessStepper, type StepDef } from '../components/ui/ProcessStepper';

const STEPS: StepDef[] = [
  { key: 'PULVERIZED', label: 'Pulverized' },
  { key: 'TEST_PORTION_WEIGHED', label: 'Portion Weighed' },
  { key: 'FLUX_ADDED', label: 'Flux Added' },
  { key: 'FUSION_COMPLETED', label: 'Fusion' },
  { key: 'LEAD_BUTTON_PRODUCED', label: 'Lead Button' },
  { key: 'CUPELLATION_COMPLETED', label: 'Cupellation' },
  { key: 'BEAD_PRODUCED', label: 'Bead' },
  { key: 'AAS_COMPLETED', label: 'AAS Finish' },
  { key: 'RESULT_VERIFIED', label: 'Verified' },
  { key: 'APPROVED', label: 'Approved' },
];

export default function FireAssayDetail() {
  const { id } = useParams();
  const [p, setP] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { push } = useToast();

  const [weighForm, setWeighForm] = useState({ testPortionG: '50', balanceId: '', balanceCalibrationStatus: 'Valid' });
  const [fluxForm, setFluxForm] = useState({ fluxBatchNo: '', fluxType: '' });
  const [fusionForm, setFusionForm] = useState({ furnaceId: '', furnaceRunNumber: '', fusionStart: '', fusionEnd: '', fusionObservations: '' });
  const [leadForm, setLeadForm] = useState({ leadButtonWeightG: '', leadButtonAppearance: '', leadButtonAccepted: 'true' });
  const [cupelForm, setCupelForm] = useState({ cupellationBatch: '', cupellationFurnace: '', cupellationOutcome: 'PASS' });
  const [beadForm, setBeadForm] = useState({ beadId: '', beadStatus: 'Present', beadComments: '' });
  const [aasForm, setAasForm] = useState({ aasInstrumentId: '', auResultGpt: '', detectionLimit: '0.01' });
  const [reviewForm, setReviewForm] = useState({ outcome: 'PASS', certificateNo: '' });

  function load() {
    setLoading(true);
    api.get(`/fire-assay/${id}`).then((res) => setP(res.data)).finally(() => setLoading(false));
  }
  useEffect(load, [id]);

  async function handleAction(endpoint: string, body: any, successMsg: string) {
    try {
      await api.patch(`/fire-assay/${id}/${endpoint}`, body);
      push('success', successMsg);
      load();
    } catch (err: any) {
      push('error', err?.response?.data?.message?.toString?.() ?? 'Imeshindwa');
    }
  }

  if (loading || !p) {
    return <AppLayout title="Fire Assay Process"><Skeleton className="h-64" /></AppLayout>;
  }

  const sample = p.analyticalTest?.sample;
  const needsRepeat = p.stage === 'REPEAT_REQUIRED';

  return (
    <AppLayout title={`Fire Assay — ${sample?.sampleCode ?? ''}`}>
      <Link to="/gold-lab" className="inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] mb-4">
        <ArrowLeft size={14} /> Back to Gold Lab
      </Link>

      <Card className="mb-5 overflow-x-auto">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="font-semibold text-[var(--color-text)] dark:text-white flex items-center gap-2">
            <Flame size={16} /> {sample?.sampleCode} · Lab No: {sample?.labNumber ?? '—'}
          </h3>
          <Badge color={p.stage === 'APPROVED' ? 'green' : needsRepeat ? 'red' : 'blue'}>{p.stage.replace(/_/g, ' ')}</Badge>
        </div>
        <ProcessStepper steps={STEPS} currentKey={p.stage === 'REPEAT_REQUIRED' ? STEPS[STEPS.length - 1].key : p.stage} />
        {needsRepeat && (
          <p className="mt-3 text-sm text-[var(--color-danger)] bg-red-50 dark:bg-red-500/10 rounded-[10px] p-2.5">
            ⚠ Repeat required — a quality check failed at an earlier stage. Resubmit the relevant step below.
          </p>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <h4 className="font-semibold text-sm text-[var(--color-text)] dark:text-white mb-3">Process Log</h4>
          <dl className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
            {p.testPortionG && <div>Test Portion: {p.testPortionG} g · Balance {p.balanceId ?? '—'}</div>}
            {p.fluxBatchNo && <div>Flux: {p.fluxBatchNo} ({p.fluxType ?? '—'})</div>}
            {p.furnaceId && <div>Furnace: {p.furnaceId} · Run {p.furnaceRunNumber ?? '—'}</div>}
            {p.leadButtonWeightG != null && <div>Lead Button: {p.leadButtonWeightG} g · {p.leadButtonAccepted ? 'Accepted' : 'Rejected'}</div>}
            {p.cupellationBatch && <div>Cupellation: {p.cupellationBatch} ({p.cupellationOutcome ?? '—'})</div>}
            {p.beadId && <div>Bead: {p.beadId} · {p.beadStatus ?? '—'}</div>}
            {p.auResultGpt != null && <div className="font-semibold text-[var(--color-text)] dark:text-white">Au Result: {p.auResultGpt} g/t (DL {p.detectionLimit ?? '—'})</div>}
            {p.analystReviewedAt && <div>Analyst Review: {p.analystReviewedBy?.fullName} · {new Date(p.analystReviewedAt).toLocaleString()}</div>}
            {p.qaqcAt && <div>QA/QC: {p.qaqcBy?.fullName} · {p.qaqcOutcome} · {new Date(p.qaqcAt).toLocaleString()}</div>}
            {p.supervisorApprovedAt && (
              <div className="flex items-center gap-1 font-semibold text-[var(--color-success)]">
                <Award size={14} /> Certificate {p.certificateNo} — {p.supervisorApprovedBy?.fullName}
              </div>
            )}
          </dl>
        </Card>

        <Card>
          <h4 className="font-semibold text-sm text-[var(--color-text)] dark:text-white mb-3">Next Step</h4>

          {p.stage === 'PULVERIZED' && (
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); handleAction('weigh', { ...weighForm, testPortionG: Number(weighForm.testPortionG) }, 'Test portion imerekodiwa'); }}>
              <Field label="Test Portion (g)" required><Input type="number" step="any" required value={weighForm.testPortionG} onChange={(e) => setWeighForm({ ...weighForm, testPortionG: e.target.value })} /></Field>
              <Field label="Balance ID"><Input value={weighForm.balanceId} onChange={(e) => setWeighForm({ ...weighForm, balanceId: e.target.value })} /></Field>
              <Field label="Calibration Status"><Input value={weighForm.balanceCalibrationStatus} onChange={(e) => setWeighForm({ ...weighForm, balanceCalibrationStatus: e.target.value })} /></Field>
              <Button type="submit" className="w-full justify-center">Record Weighing</Button>
            </form>
          )}

          {p.stage === 'TEST_PORTION_WEIGHED' && (
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); handleAction('flux', fluxForm, 'Flux imerekodiwa'); }}>
              <Field label="Flux Batch No"><Input value={fluxForm.fluxBatchNo} onChange={(e) => setFluxForm({ ...fluxForm, fluxBatchNo: e.target.value })} /></Field>
              <Field label="Flux Type"><Input value={fluxForm.fluxType} onChange={(e) => setFluxForm({ ...fluxForm, fluxType: e.target.value })} placeholder="Litharge / soda ash / borax..." /></Field>
              <Button type="submit" className="w-full justify-center">Record Flux Addition</Button>
            </form>
          )}

          {p.stage === 'FLUX_ADDED' && (
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); handleAction('fusion', fusionForm, 'Fusion imerekodiwa'); }}>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Furnace ID"><Input value={fusionForm.furnaceId} onChange={(e) => setFusionForm({ ...fusionForm, furnaceId: e.target.value })} /></Field>
                <Field label="Run Number"><Input value={fusionForm.furnaceRunNumber} onChange={(e) => setFusionForm({ ...fusionForm, furnaceRunNumber: e.target.value })} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Fusion Start"><Input type="datetime-local" value={fusionForm.fusionStart} onChange={(e) => setFusionForm({ ...fusionForm, fusionStart: e.target.value })} /></Field>
                <Field label="Fusion End"><Input type="datetime-local" value={fusionForm.fusionEnd} onChange={(e) => setFusionForm({ ...fusionForm, fusionEnd: e.target.value })} /></Field>
              </div>
              <Field label="Observations"><Textarea value={fusionForm.fusionObservations} onChange={(e) => setFusionForm({ ...fusionForm, fusionObservations: e.target.value })} /></Field>
              <Button type="submit" className="w-full justify-center">Record Fusion</Button>
            </form>
          )}

          {(p.stage === 'FUSION_COMPLETED' || (needsRepeat && p.leadButtonAccepted === false)) && (
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); handleAction('lead-button', { ...leadForm, leadButtonWeightG: leadForm.leadButtonWeightG ? Number(leadForm.leadButtonWeightG) : undefined, leadButtonAccepted: leadForm.leadButtonAccepted === 'true' }, 'Lead button imerekodiwa'); }}>
              <Field label="Lead Button Weight (g)"><Input type="number" step="any" value={leadForm.leadButtonWeightG} onChange={(e) => setLeadForm({ ...leadForm, leadButtonWeightG: e.target.value })} /></Field>
              <Field label="Appearance"><Input value={leadForm.leadButtonAppearance} onChange={(e) => setLeadForm({ ...leadForm, leadButtonAppearance: e.target.value })} /></Field>
              <Field label="Quality">
                <Select value={leadForm.leadButtonAccepted} onChange={(e) => setLeadForm({ ...leadForm, leadButtonAccepted: e.target.value })}>
                  <option value="true">Accepted</option>
                  <option value="false">Rejected — repeat assay</option>
                </Select>
              </Field>
              <Button type="submit" className="w-full justify-center">Record Lead Button</Button>
            </form>
          )}

          {(p.stage === 'LEAD_BUTTON_PRODUCED' || (needsRepeat && p.leadButtonAccepted !== false && (p.cupellationOutcome === 'REPEAT' || p.cupellationOutcome === 'REJECTED'))) && (
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); handleAction('cupellation', cupelForm, 'Cupellation imerekodiwa'); }}>
              <Field label="Cupellation Batch"><Input value={cupelForm.cupellationBatch} onChange={(e) => setCupelForm({ ...cupelForm, cupellationBatch: e.target.value })} /></Field>
              <Field label="Furnace"><Input value={cupelForm.cupellationFurnace} onChange={(e) => setCupelForm({ ...cupelForm, cupellationFurnace: e.target.value })} /></Field>
              <Field label="Outcome">
                <Select value={cupelForm.cupellationOutcome} onChange={(e) => setCupelForm({ ...cupelForm, cupellationOutcome: e.target.value })}>
                  <option value="PASS">Pass</option>
                  <option value="REPEAT">Repeat</option>
                  <option value="REJECTED">Rejected</option>
                </Select>
              </Field>
              <Button type="submit" className="w-full justify-center">Record Cupellation</Button>
            </form>
          )}

          {p.stage === 'CUPELLATION_COMPLETED' && (
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); handleAction('bead', beadForm, 'Bead imerekodiwa'); }}>
              <Field label="Bead ID"><Input value={beadForm.beadId} onChange={(e) => setBeadForm({ ...beadForm, beadId: e.target.value })} /></Field>
              <Field label="Status">
                <Select value={beadForm.beadStatus} onChange={(e) => setBeadForm({ ...beadForm, beadStatus: e.target.value })}>
                  <option value="Present">Present</option>
                  <option value="Lost">Lost — repeat assay</option>
                </Select>
              </Field>
              <Field label="Comments"><Textarea value={beadForm.beadComments} onChange={(e) => setBeadForm({ ...beadForm, beadComments: e.target.value })} /></Field>
              <Button type="submit" className="w-full justify-center">Record Bead</Button>
            </form>
          )}

          {p.stage === 'BEAD_PRODUCED' && (
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); handleAction('aas-result', { ...aasForm, auResultGpt: Number(aasForm.auResultGpt), detectionLimit: aasForm.detectionLimit ? Number(aasForm.detectionLimit) : undefined }, 'Matokeo ya AAS yamerekodiwa'); }}>
              <Field label="AAS Instrument ID"><Input value={aasForm.aasInstrumentId} onChange={(e) => setAasForm({ ...aasForm, aasInstrumentId: e.target.value })} /></Field>
              <Field label="Gold Result (g/t)" required><Input type="number" step="any" required value={aasForm.auResultGpt} onChange={(e) => setAasForm({ ...aasForm, auResultGpt: e.target.value })} /></Field>
              <Field label="Detection Limit"><Input type="number" step="any" value={aasForm.detectionLimit} onChange={(e) => setAasForm({ ...aasForm, detectionLimit: e.target.value })} /></Field>
              <Button type="submit" className="w-full justify-center">Record AAS Result</Button>
            </form>
          )}

          {p.stage === 'AAS_COMPLETED' && !p.analystReviewedAt && (
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); handleAction('review', { reviewType: 'ANALYST', outcome: reviewForm.outcome }, 'Analyst review imekamilika'); }}>
              <p className="text-xs text-[var(--color-text-secondary)] mb-3">Gold result: <strong>{p.auResultGpt} g/t</strong></p>
              <Field label="Analyst Review Outcome">
                <Select value={reviewForm.outcome} onChange={(e) => setReviewForm({ ...reviewForm, outcome: e.target.value })}>
                  <option value="PASS">Pass — proceed to QA/QC</option>
                  <option value="REPEAT">Repeat required</option>
                </Select>
              </Field>
              <Button type="submit" className="w-full justify-center">Submit Analyst Review</Button>
            </form>
          )}

          {(p.stage === 'AAS_COMPLETED' || p.stage === 'RESULT_VERIFIED') && p.analystReviewedAt && !p.qaqcAt && (
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); handleAction('review', { reviewType: 'QAQC', outcome: reviewForm.outcome }, 'QA/QC review imekamilika'); }}>
              <Field label="QA/QC Review Outcome">
                <Select value={reviewForm.outcome} onChange={(e) => setReviewForm({ ...reviewForm, outcome: e.target.value })}>
                  <option value="PASS">Pass — proceed to supervisor approval</option>
                  <option value="REPEAT">Repeat required</option>
                </Select>
              </Field>
              <Button type="submit" className="w-full justify-center">Submit QA/QC Review</Button>
            </form>
          )}

          {p.stage === 'RESULT_VERIFIED' && p.qaqcAt && !p.supervisorApprovedAt && (
            <form onSubmit={(e: FormEvent) => { e.preventDefault(); handleAction('review', { reviewType: 'SUPERVISOR', certificateNo: reviewForm.certificateNo || undefined }, 'Imeidhinishwa — cheti kimetolewa'); }}>
              <Field label="Certificate Number (auto if left blank)"><Input value={reviewForm.certificateNo} onChange={(e) => setReviewForm({ ...reviewForm, certificateNo: e.target.value })} placeholder="CERT-2026-00123" /></Field>
              <Button type="submit" variant="success" className="w-full justify-center">Supervisor Approve & Issue Certificate</Button>
            </form>
          )}

          {p.stage === 'APPROVED' && (
            <div className="text-center py-6">
              <Award size={32} className="mx-auto text-[var(--color-success)] mb-2" />
              <p className="font-semibold text-[var(--color-text)] dark:text-white">Certificate {p.certificateNo}</p>
              <p className="text-sm text-[var(--color-text-secondary)]">Gold: {p.auResultGpt} g/t — approved by {p.supervisorApprovedBy?.fullName}</p>
            </div>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}
