import { useEffect, useState, type FormEvent } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Plus, ArrowLeft, Truck, Package, ShieldAlert } from 'lucide-react';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Field, Input, Select, Textarea } from '../components/ui/Input';
import { StatusBadge } from '../components/ui/Badge';
import { useToast } from '../context/ToastContext';

interface DispatchRow {
  id: string; dispatchNumber: string; fromLocation: string; toLaboratory: string;
  transportMethod: string; status: string; createdAt: string;
  dispatchedBy?: { fullName: string }; _count?: { samples: number };
}

const TRANSPORT_LABELS: Record<string, string> = {
  COMPANY_VEHICLE: 'Company Vehicle',
  COURIER: 'Courier Service',
  AIR_TRANSPORT: 'Helicopter / Air Transport',
  OTHER: 'Other',
};

export default function Dispatch() {
  const [dispatches, setDispatches] = useState<DispatchRow[]>([]);
  const [samples, setSamples] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { push } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ fromLocation: '', toLaboratory: '', transportMethod: 'COMPANY_VEHICLE', sampleIds: [] as string[], notes: '' });

  function load() {
    setLoading(true);
    api.get('/dispatches').then((res) => setDispatches(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    api.get('/samples', { params: { status: 'COLLECTED' } }).then((res) => setSamples(res.data));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.sampleIds.length === 0) {
      push('warning', 'Chagua angalau sampuli moja kwa ajili ya dispatch hii');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.post('/dispatches', form);
      push('success', `Dispatch ${data.dispatchNumber} imeundwa — inasubiri approval`);
      setOpen(false);
      setForm({ fromLocation: '', toLaboratory: '', transportMethod: 'COMPANY_VEHICLE', sampleIds: [], notes: '' });
      load();
    } catch {
      push('error', 'Imeshindwa kuunda dispatch');
    } finally { setSaving(false); }
  }

  const columns: Column<DispatchRow>[] = [
    { key: 'dispatchNumber', header: 'Dispatch No.', sortable: true, accessor: (r) => r.dispatchNumber, render: (r) => (
      <button onClick={() => navigate(`/dispatches/${r.id}`)} className="font-medium text-[var(--color-primary)] hover:underline">{r.dispatchNumber}</button>
    ) },
    { key: 'route', header: 'Route', render: (r) => `${r.fromLocation} → ${r.toLaboratory}` },
    { key: 'transportMethod', header: 'Transport', render: (r) => TRANSPORT_LABELS[r.transportMethod] ?? r.transportMethod },
    { key: 'samples', header: 'Samples', render: (r) => r._count?.samples ?? 0 },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'dispatchedBy', header: 'Dispatched By', render: (r) => r.dispatchedBy?.fullName ?? '—' },
  ];

  return (
    <AppLayout title="Sample Transportation">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <p className="text-sm text-[var(--color-text-secondary)]">Dispatch, transport & chain of custody handover to the laboratory</p>
        <Button icon={<Plus size={16} />} onClick={() => setOpen(true)}>Create Dispatch</Button>
      </div>

      <DataTable
        columns={columns} data={dispatches} loading={loading} rowKey={(r) => r.id}
        emptyTitle="No dispatches found."
        emptyMessage='Click "Create Dispatch" to send collected samples to the laboratory.'
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Create Dispatch" wide>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4">
            <Field label="From Location" required>
              <Input required value={form.fromLocation} onChange={(e) => setForm({ ...form, fromLocation: e.target.value })} placeholder="Geological Camp A" />
            </Field>
            <Field label="To Laboratory" required>
              <Input required value={form.toLaboratory} onChange={(e) => setForm({ ...form, toLaboratory: e.target.value })} placeholder="Central Laboratory" />
            </Field>
          </div>
          <Field label="Transport Method">
            <Select value={form.transportMethod} onChange={(e) => setForm({ ...form, transportMethod: e.target.value })}>
              {Object.entries(TRANSPORT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          </Field>
          <Field label={`Samples to Dispatch (${form.sampleIds.length} selected)`} required>
            <div className="max-h-48 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-[8px] p-2 space-y-1">
              {samples.length === 0 && <p className="text-xs text-[var(--color-text-secondary)] p-2">No COLLECTED samples awaiting dispatch.</p>}
              {samples.map((s) => (
                <label key={s.id} className="flex items-center gap-2 text-sm px-2 py-1.5 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800">
                  <input
                    type="checkbox"
                    checked={form.sampleIds.includes(s.id)}
                    onChange={(e) => {
                      setForm((f) => ({
                        ...f,
                        sampleIds: e.target.checked ? [...f.sampleIds, s.id] : f.sampleIds.filter((id) => id !== s.id),
                      }));
                    }}
                    className="rounded border-slate-300"
                  />
                  {s.sampleCode} <span className="text-[var(--color-text-secondary)]">— {s.project?.name}</span>
                </label>
              ))}
            </div>
          </Field>
          <Field label="Notes">
            <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </Field>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Creating...' : 'Create Dispatch'}</Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}

export function DispatchDetail() {
  const { id } = useParams();
  const [dispatchData, setDispatchData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { push } = useToast();

  const [releaseModal, setReleaseModal] = useState(false);
  const [releaseForm, setReleaseForm] = useState({ vehicleNumber: '', driverName: '', route: '', courierName: '', trackingNumber: '' });
  const [deliverModal, setDeliverModal] = useState(false);
  const [receivedCount, setReceivedCount] = useState('');
  const [verifyModal, setVerifyModal] = useState<any>(null);
  const [verifyForm, setVerifyForm] = useState({ labelConfirm: '', sealStatusAtReception: 'INTACT', receivedSealNumber: '', receptionCondition: 'Good' });

  function openVerify(sample: any) {
    setVerifyModal(sample);
    setVerifyForm({ labelConfirm: '', sealStatusAtReception: 'INTACT', receivedSealNumber: sample.sealNumber ?? '', receptionCondition: 'Good' });
  }

  async function submitVerify(e: FormEvent) {
    e.preventDefault();
    if (!verifyModal) return;
    if (verifyForm.labelConfirm.trim().toUpperCase() !== verifyModal.sampleCode.toUpperCase()) {
      push('error', `Label haifanani — ulioandika "${verifyForm.labelConfirm}" si sawa na "${verifyModal.sampleCode}"`);
      return;
    }
    try {
      await api.patch(`/samples/${verifyModal.id}/receive`, {
        sealStatusAtReception: verifyForm.sealStatusAtReception,
        receivedSealNumber: verifyForm.receivedSealNumber,
        receptionCondition: verifyForm.receptionCondition,
      });
      push('success', `${verifyModal.sampleCode} imethibitishwa na kupokelewa`);
      setVerifyModal(null);
      load();
    } catch {
      push('error', 'Imeshindwa kuthibitisha sampuli');
    }
  }

  function load() {
    setLoading(true);
    api.get(`/dispatches/${id}`).then((res) => setDispatchData(res.data)).finally(() => setLoading(false));
  }
  useEffect(load, [id]);

  async function approve() {
    try {
      await api.patch(`/dispatches/${id}/approve`);
      push('success', 'Dispatch imeidhinishwa (approved)');
      load();
    } catch {
      push('error', 'Imeshindwa kuidhinisha');
    }
  }

  async function submitRelease(e: FormEvent) {
    e.preventDefault();
    try {
      await api.patch(`/dispatches/${id}/release`, releaseForm);
      push('success', 'Usafirishaji umeanza — sampuli zote ziko IN TRANSIT');
      setReleaseModal(false);
      load();
    } catch {
      push('error', 'Imeshindwa kuanzisha usafirishaji');
    }
  }

  async function submitDeliver(e: FormEvent) {
    e.preventDefault();
    try {
      const { data } = await api.patch(`/dispatches/${id}/deliver`, { receivedCount: receivedCount ? Number(receivedCount) : undefined });
      if (data.countMismatch) {
        push('warning', `⚠ Idadi ya sampuli hailingani! Expected ${dispatchData.expectedCount}, Received ${data.receivedCount}`);
      } else {
        push('success', 'Dispatch imekamilika — sampuli zimefika maabara');
      }
      setDeliverModal(false);
      load();
    } catch {
      push('error', 'Imeshindwa kukamilisha delivery');
    }
  }

  async function cancel() {
    try {
      await api.patch(`/dispatches/${id}/cancel`);
      push('warning', 'Dispatch imesitishwa');
      load();
    } catch {
      push('error', 'Imeshindwa kusitisha');
    }
  }

  if (loading || !dispatchData) {
    return <AppLayout title="Dispatch Details"><Card className="h-40 animate-pulse"><span /></Card></AppLayout>;
  }

  return (
    <AppLayout title={dispatchData.dispatchNumber}>
      <Link to="/dispatches" className="inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] mb-4">
        <ArrowLeft size={14} /> Back to Dispatches
      </Link>

      <Card className="mb-5">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-xl font-bold text-[var(--color-text)] dark:text-white flex items-center gap-2"><Truck size={18} /> {dispatchData.dispatchNumber}</h2>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">{dispatchData.fromLocation} → {dispatchData.toLaboratory} · {TRANSPORT_LABELS[dispatchData.transportMethod] ?? dispatchData.transportMethod}</p>
          </div>
          <StatusBadge status={dispatchData.status} />
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 text-sm">
          <div><dt className="text-[var(--color-text-secondary)]">Dispatched By</dt><dd className="font-medium">{dispatchData.dispatchedBy?.fullName ?? '—'}</dd></div>
          <div><dt className="text-[var(--color-text-secondary)]">Approved By</dt><dd className="font-medium">{dispatchData.approvedBy?.fullName ?? '—'}</dd></div>
          <div><dt className="text-[var(--color-text-secondary)]">Expected Count</dt><dd className="font-medium">{dispatchData.expectedCount}</dd></div>
          <div><dt className="text-[var(--color-text-secondary)]">Received Count</dt><dd className="font-medium">{dispatchData.receivedCount ?? '—'}</dd></div>
        </dl>

        {dispatchData.vehicleNumber || dispatchData.driverName || dispatchData.courierName ? (
          <div className="mt-3 text-xs text-[var(--color-text-secondary)] bg-slate-50 dark:bg-slate-800 rounded-[10px] p-2.5">
            {dispatchData.vehicleNumber && <span>Vehicle: {dispatchData.vehicleNumber} · </span>}
            {dispatchData.driverName && <span>Driver: {dispatchData.driverName} · </span>}
            {dispatchData.route && <span>Route: {dispatchData.route} · </span>}
            {dispatchData.courierName && <span>Courier: {dispatchData.courierName} · </span>}
            {dispatchData.trackingNumber && <span>Tracking: {dispatchData.trackingNumber}</span>}
          </div>
        ) : null}

        {dispatchData.receivedCount != null && dispatchData.receivedCount !== dispatchData.expectedCount && (
          <div className="mt-3 flex items-center gap-2 text-sm text-[var(--color-danger)] bg-red-50 dark:bg-red-500/10 rounded-[10px] p-2.5">
            <ShieldAlert size={16} /> Count mismatch: expected {dispatchData.expectedCount}, received {dispatchData.receivedCount}
          </div>
        )}

        <div className="flex flex-wrap gap-2 mt-5">
          {dispatchData.status === 'PENDING_APPROVAL' && <Button variant="success" onClick={approve}>Approve Dispatch</Button>}
          {dispatchData.status === 'APPROVED' && <Button onClick={() => setReleaseModal(true)}>Assign Transport & Depart</Button>}
          {dispatchData.status === 'IN_TRANSIT' && (
            <Button
              variant="success"
              onClick={() => {
                const verifiedCount = dispatchData.samples?.filter((s: any) => s.status === 'RECEIVED' || s.status === 'REJECTED').length ?? 0;
                setReceivedCount(String(verifiedCount));
                setDeliverModal(true);
              }}
            >
              Mark Delivered
            </Button>
          )}
          {(dispatchData.status === 'PENDING_APPROVAL' || dispatchData.status === 'APPROVED') && <Button variant="danger" onClick={cancel}>Cancel</Button>}
        </div>
      </Card>

      <Card>
        <h3 className="font-semibold text-[var(--color-text)] dark:text-white mb-3 flex items-center gap-2">
          <Package size={16} /> Samples in this Dispatch ({dispatchData.samples?.length ?? 0})
        </h3>
        {dispatchData.status === 'IN_TRANSIT' && (
          <p className="text-xs text-[var(--color-text-secondary)] mb-3">
            {dispatchData.samples?.filter((s: any) => s.status === 'RECEIVED' || s.status === 'REJECTED').length ?? 0} of {dispatchData.samples?.length ?? 0} samples verified
          </p>
        )}
        <ul className="divide-y divide-slate-100 dark:divide-slate-700">
          {dispatchData.samples?.map((s: any) => (
            <li key={s.id} className="py-2 flex items-center justify-between">
              <span className="text-sm">{s.sampleCode}</span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-[var(--color-text-secondary)]">Seal: {s.sealNumber ?? '—'}</span>
                <StatusBadge status={s.status} />
                {dispatchData.status === 'IN_TRANSIT' && s.status !== 'RECEIVED' && s.status !== 'REJECTED' && (
                  <button onClick={() => openVerify(s)} className="text-[var(--color-primary)] text-xs font-medium hover:underline">
                    Verify & Receive
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Modal open={!!verifyModal} onClose={() => setVerifyModal(null)} title={`Verify Sample — ${verifyModal?.sampleCode ?? ''}`}>
        <form onSubmit={submitVerify}>
          <p className="text-xs text-[var(--color-text-secondary)] mb-4">Confirm all four checks: label, seal, count (tracked automatically), and physical condition.</p>
          <Field label={`A. Label Verification — type "${verifyModal?.sampleCode ?? ''}" to confirm`} required>
            <Input required value={verifyForm.labelConfirm} onChange={(e) => setVerifyForm({ ...verifyForm, labelConfirm: e.target.value })} placeholder={verifyModal?.sampleCode} />
          </Field>
          <Field label={`B. Seal Verification — expected: ${verifyModal?.sealNumber ?? 'N/A'}`}>
            <Input value={verifyForm.receivedSealNumber} onChange={(e) => setVerifyForm({ ...verifyForm, receivedSealNumber: e.target.value })} placeholder="Received seal number" />
          </Field>
          <Field label="Seal Status">
            <Select value={verifyForm.sealStatusAtReception} onChange={(e) => setVerifyForm({ ...verifyForm, sealStatusAtReception: e.target.value })}>
              <option value="INTACT">Intact</option>
              <option value="BROKEN">Broken</option>
              <option value="NOT_SEALED">Not Sealed</option>
            </Select>
          </Field>
          <Field label="C. Physical Condition">
            <Input value={verifyForm.receptionCondition} onChange={(e) => setVerifyForm({ ...verifyForm, receptionCondition: e.target.value })} placeholder="Good — no broken bags, dry, label intact" />
          </Field>
          <p className="text-xs text-[var(--color-text-secondary)] -mt-2 mb-4">Mismatched label or seal automatically raises a tamper alert. Sample count is verified when you mark the dispatch delivered.</p>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setVerifyModal(null)}>Cancel</Button>
            <Button type="submit" variant="success">Confirm & Receive</Button>
          </div>
        </form>
      </Modal>

      <Modal open={releaseModal} onClose={() => setReleaseModal(false)} title="Assign Transport & Depart">
        <form onSubmit={submitRelease}>
          {dispatchData.transportMethod === 'COMPANY_VEHICLE' && (
            <>
              <Field label="Vehicle Number"><Input value={releaseForm.vehicleNumber} onChange={(e) => setReleaseForm({ ...releaseForm, vehicleNumber: e.target.value })} placeholder="T123 ABC" /></Field>
              <Field label="Driver"><Input value={releaseForm.driverName} onChange={(e) => setReleaseForm({ ...releaseForm, driverName: e.target.value })} /></Field>
              <Field label="Route"><Input value={releaseForm.route} onChange={(e) => setReleaseForm({ ...releaseForm, route: e.target.value })} /></Field>
            </>
          )}
          {dispatchData.transportMethod === 'COURIER' && (
            <>
              <Field label="Courier Name"><Input value={releaseForm.courierName} onChange={(e) => setReleaseForm({ ...releaseForm, courierName: e.target.value })} /></Field>
              <Field label="Tracking Number"><Input value={releaseForm.trackingNumber} onChange={(e) => setReleaseForm({ ...releaseForm, trackingNumber: e.target.value })} /></Field>
            </>
          )}
          {(dispatchData.transportMethod === 'AIR_TRANSPORT' || dispatchData.transportMethod === 'OTHER') && (
            <Field label="Reference / Tracking Number"><Input value={releaseForm.trackingNumber} onChange={(e) => setReleaseForm({ ...releaseForm, trackingNumber: e.target.value })} /></Field>
          )}
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setReleaseModal(false)}>Cancel</Button>
            <Button type="submit">Start Transport</Button>
          </div>
        </form>
      </Modal>

      <Modal open={deliverModal} onClose={() => setDeliverModal(false)} title="Mark Dispatch Delivered">
        <form onSubmit={submitDeliver}>
          <p className="text-xs text-[var(--color-text-secondary)] mb-3">Verify the physical count of samples received against the expected count ({dispatchData.expectedCount}).</p>
          <Field label="Received Count">
            <Input type="number" value={receivedCount} onChange={(e) => setReceivedCount(e.target.value)} placeholder={String(dispatchData.expectedCount)} />
          </Field>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setDeliverModal(false)}>Cancel</Button>
            <Button type="submit">Confirm Delivery</Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
