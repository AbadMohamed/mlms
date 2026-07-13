import { useEffect, useState, type FormEvent } from 'react';
import { Plus, QrCode, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Field, Input, Select, Textarea } from '../components/ui/Input';
import { StatusBadge, Badge } from '../components/ui/Badge';
import { useToast } from '../context/ToastContext';
import type { Project, Sample } from '../lib/types';

const SAMPLING_METHOD_LABELS: Record<string, string> = {
  GRAB: 'Grab Sampling',
  CHANNEL: 'Channel Sampling',
  CHIP: 'Chip Sampling',
  BULK: 'Bulk Sampling',
  BOREHOLE: 'Borehole / Drill Core Sampling',
  QUARTERING: 'Quartering',
};

const emptyForm = {
  sampleCode: '', projectId: '', mineSiteId: '', drillHoleId: '', rockType: 'ROCK', depth: '', weightCollected: '',
  latitude: '', longitude: '', weather: '', remarks: '', priority: 'NORMAL',
  samplingMethod: '',
  // channel
  channelLength: '', channelWidth: '', channelOrientation: '',
  // chip
  chipCount: '', areaCovered: '',
  // bulk
  bulkContainer: '', bulkTransportDetails: '', bulkStorageLocation: '', bulkProcessingTest: '',
  // borehole / core
  coreId: '', fromDepth: '', toDepth: '', coreLength: '', recoveryPercent: '',
  // quartering
  originalWeight: '', reducedWeight: '', quarteringEquipment: '',
  // anti-fraud
  sealNumber: '', sealStatus: '', isBlindSample: false,
};

export default function Samples() {
  const [samples, setSamples] = useState<Sample[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [mineSites, setMineSites] = useState<any[]>([]);
  const [drillHoles, setDrillHoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [qrPreview, setQrPreview] = useState<string | null>(null);
  const { push } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);

  function load() {
    setLoading(true);
    api.get('/samples').then((res) => setSamples(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    api.get('/projects').then((res) => setProjects(res.data));
  }, []);

  useEffect(() => {
    if (form.projectId) {
      api.get('/mine-sites', { params: { projectId: form.projectId } }).then((res) => setMineSites(res.data));
    } else {
      setMineSites([]);
    }
    setForm((f) => ({ ...f, mineSiteId: '', drillHoleId: '' }));
  }, [form.projectId]);

  useEffect(() => {
    if (form.mineSiteId) {
      api.get('/drill-holes', { params: { mineSiteId: form.mineSiteId } }).then((res) => setDrillHoles(res.data));
    } else {
      setDrillHoles([]);
    }
  }, [form.mineSiteId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.projectId) {
      push('warning', 'Chagua project kabla ya kusajili sampuli');
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, any> = {
        sampleCode: form.sampleCode,
        projectId: form.projectId,
        mineSiteId: form.mineSiteId || undefined,
        drillHoleId: form.drillHoleId || undefined,
        rockType: form.rockType,
        depth: form.depth ? Number(form.depth) : undefined,
        weightCollected: form.weightCollected ? Number(form.weightCollected) : undefined,
        latitude: form.latitude ? Number(form.latitude) : undefined,
        longitude: form.longitude ? Number(form.longitude) : undefined,
        weather: form.weather || undefined,
        remarks: form.remarks || undefined,
        priority: form.priority,
        requestedTests: [],
        samplingMethod: form.samplingMethod || undefined,
        sealNumber: form.sealNumber || undefined,
        sealStatus: form.sealStatus || undefined,
        isBlindSample: form.isBlindSample,
      };

      if (form.samplingMethod === 'CHANNEL') {
        Object.assign(payload, {
          channelLength: form.channelLength ? Number(form.channelLength) : undefined,
          channelWidth: form.channelWidth ? Number(form.channelWidth) : undefined,
          channelOrientation: form.channelOrientation || undefined,
        });
      }
      if (form.samplingMethod === 'CHIP') {
        Object.assign(payload, {
          chipCount: form.chipCount ? Number(form.chipCount) : undefined,
          areaCovered: form.areaCovered ? Number(form.areaCovered) : undefined,
        });
      }
      if (form.samplingMethod === 'BULK') {
        Object.assign(payload, {
          bulkContainer: form.bulkContainer || undefined,
          bulkTransportDetails: form.bulkTransportDetails || undefined,
          bulkStorageLocation: form.bulkStorageLocation || undefined,
          bulkProcessingTest: form.bulkProcessingTest || undefined,
        });
      }
      if (form.samplingMethod === 'BOREHOLE') {
        Object.assign(payload, {
          coreId: form.coreId || undefined,
          fromDepth: form.fromDepth ? Number(form.fromDepth) : undefined,
          toDepth: form.toDepth ? Number(form.toDepth) : undefined,
          coreLength: form.coreLength ? Number(form.coreLength) : undefined,
          recoveryPercent: form.recoveryPercent ? Number(form.recoveryPercent) : undefined,
        });
      }
      if (form.samplingMethod === 'QUARTERING') {
        Object.assign(payload, {
          originalWeight: form.originalWeight ? Number(form.originalWeight) : undefined,
          reducedWeight: form.reducedWeight ? Number(form.reducedWeight) : undefined,
          quarteringEquipment: form.quarteringEquipment || undefined,
        });
      }

      const { data } = await api.post('/samples', payload);
      push('success', `Sampuli ${data.sampleCode} imesajiliwa. QR code imetengenezwa.`);
      setQrPreview(data.qrCode);
      setOpen(false);
      setForm(emptyForm);
      load();
    } catch (err: any) {
      push('error', err?.response?.data?.message?.toString?.() ?? 'Imeshindwa kusajili sampuli');
    } finally {
      setSaving(false);
    }
  }

  const columns: Column<Sample>[] = [
    { key: 'sampleCode', header: 'Sample Code', sortable: true, accessor: (r) => r.sampleCode },
    { key: 'labNumber', header: 'Lab No.', render: (r) => r.labNumber ?? '—' },
    { key: 'project', header: 'Project', render: (r) => r.project?.name ?? '—' },
    { key: 'samplingMethod', header: 'Method', render: (r: any) => r.samplingMethod ? <Badge color="purple">{SAMPLING_METHOD_LABELS[r.samplingMethod] ?? r.samplingMethod}</Badge> : '—' },
    { key: 'rockType', header: 'Type', render: (r) => <Badge>{r.rockType}</Badge> },
    { key: 'priority', header: 'Priority', render: (r) => <StatusBadge status={r.priority} /> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'seal', header: 'Seal',
      render: (r: any) => r.sealStatus === 'BROKEN'
        ? <span className="inline-flex items-center gap-1 text-[var(--color-danger)] text-xs font-medium"><ShieldAlert size={13} /> Broken</span>
        : r.sealNumber ? <span className="text-xs text-[var(--color-text-secondary)]">{r.sealNumber}</span> : '—',
    },
    {
      key: 'actions', header: 'Actions',
      render: (r) => (
        <button onClick={() => navigate(`/samples/${r.id}`)} className="text-[var(--color-primary)] text-xs font-medium hover:underline">
          View
        </button>
      ),
    },
  ];

  return (
    <AppLayout title="Samples">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <p className="text-sm text-[var(--color-text-secondary)]">Field sample registration & chain of custody</p>
        <Button icon={<Plus size={16} />} onClick={() => setOpen(true)}>Register Sample</Button>
      </div>

      <DataTable
        columns={columns}
        data={samples}
        loading={loading}
        rowKey={(r) => r.id}
        emptyTitle="No samples found."
        emptyMessage='Click "Register Sample" to record your first field sample.'
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Register Field Sample" wide>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Sample ID" required>
              <Input required value={form.sampleCode} onChange={(e) => setForm({ ...form, sampleCode: e.target.value })} placeholder="GOLD-0002" />
            </Field>
            <Field label="Project" required>
              <Select required value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                <option value="">Select project…</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Mine Site">
              <Select value={form.mineSiteId} onChange={(e) => setForm({ ...form, mineSiteId: e.target.value })} disabled={!form.projectId}>
                <option value="">Select mine site…</option>
                {mineSites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </Field>
            <Field label="Drill Hole">
              <Select value={form.drillHoleId} onChange={(e) => setForm({ ...form, drillHoleId: e.target.value })} disabled={!form.mineSiteId}>
                <option value="">Select drill hole…</option>
                {drillHoles.map((h) => <option key={h.id} value={h.id}>{h.holeNumber}</option>)}
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Field label="Rock Type">
              <Select value={form.rockType} onChange={(e) => setForm({ ...form, rockType: e.target.value })}>
                <option value="ROCK">Rock</option>
                <option value="SOIL">Soil</option>
                <option value="DRILL_CORE">Drill Core</option>
                <option value="STREAM_SEDIMENT">Stream Sediment</option>
                <option value="OTHER">Other</option>
              </Select>
            </Field>
            <Field label="Depth (m)">
              <Input type="number" value={form.depth} onChange={(e) => setForm({ ...form, depth: e.target.value })} />
            </Field>
            <Field label="Weight (kg)">
              <Input type="number" step="0.01" value={form.weightCollected} onChange={(e) => setForm({ ...form, weightCollected: e.target.value })} />
            </Field>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Field label="Latitude">
              <Input type="number" step="any" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} />
            </Field>
            <Field label="Longitude">
              <Input type="number" step="any" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} />
            </Field>
            <Field label="Priority">
              <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="LOW">Low</option>
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </Select>
            </Field>
          </div>

          {/* --- Phase 2: Sampling Method --- */}
          <div className="border-t border-slate-100 dark:border-slate-700 pt-4 mt-2 mb-4">
            <h4 className="text-sm font-semibold text-[var(--color-text)] dark:text-white mb-3">Sampling Method</h4>
            <Field label="Method">
              <Select value={form.samplingMethod} onChange={(e) => setForm({ ...form, samplingMethod: e.target.value })}>
                <option value="">Not specified</option>
                {Object.entries(SAMPLING_METHOD_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
            </Field>

            {form.samplingMethod === 'CHANNEL' && (
              <div className="grid grid-cols-3 gap-4">
                <Field label="Channel Length (m)"><Input type="number" step="any" value={form.channelLength} onChange={(e) => setForm({ ...form, channelLength: e.target.value })} /></Field>
                <Field label="Channel Width (cm)"><Input type="number" step="any" value={form.channelWidth} onChange={(e) => setForm({ ...form, channelWidth: e.target.value })} /></Field>
                <Field label="Orientation"><Input value={form.channelOrientation} onChange={(e) => setForm({ ...form, channelOrientation: e.target.value })} /></Field>
              </div>
            )}

            {form.samplingMethod === 'CHIP' && (
              <div className="grid grid-cols-2 gap-4">
                <Field label="Number of Chips"><Input type="number" value={form.chipCount} onChange={(e) => setForm({ ...form, chipCount: e.target.value })} /></Field>
                <Field label="Area Covered (m²)"><Input type="number" step="any" value={form.areaCovered} onChange={(e) => setForm({ ...form, areaCovered: e.target.value })} /></Field>
              </div>
            )}

            {form.samplingMethod === 'BULK' && (
              <div className="grid grid-cols-2 gap-4">
                <Field label="Container"><Input value={form.bulkContainer} onChange={(e) => setForm({ ...form, bulkContainer: e.target.value })} /></Field>
                <Field label="Transport Details"><Input value={form.bulkTransportDetails} onChange={(e) => setForm({ ...form, bulkTransportDetails: e.target.value })} /></Field>
                <Field label="Storage Location"><Input value={form.bulkStorageLocation} onChange={(e) => setForm({ ...form, bulkStorageLocation: e.target.value })} /></Field>
                <Field label="Processing Test"><Input value={form.bulkProcessingTest} onChange={(e) => setForm({ ...form, bulkProcessingTest: e.target.value })} /></Field>
              </div>
            )}

            {form.samplingMethod === 'BOREHOLE' && (
              <div className="grid grid-cols-2 gap-4">
                <Field label="Core ID"><Input value={form.coreId} onChange={(e) => setForm({ ...form, coreId: e.target.value })} placeholder="DDH001-025" /></Field>
                <Field label="Recovery %"><Input type="number" step="any" value={form.recoveryPercent} onChange={(e) => setForm({ ...form, recoveryPercent: e.target.value })} /></Field>
                <Field label="From Depth (m)"><Input type="number" step="any" value={form.fromDepth} onChange={(e) => setForm({ ...form, fromDepth: e.target.value })} /></Field>
                <Field label="To Depth (m)"><Input type="number" step="any" value={form.toDepth} onChange={(e) => setForm({ ...form, toDepth: e.target.value })} /></Field>
                <Field label="Core Length (m)"><Input type="number" step="any" value={form.coreLength} onChange={(e) => setForm({ ...form, coreLength: e.target.value })} /></Field>
              </div>
            )}

            {form.samplingMethod === 'QUARTERING' && (
              <div className="grid grid-cols-3 gap-4">
                <Field label="Original Weight (kg)"><Input type="number" step="any" value={form.originalWeight} onChange={(e) => setForm({ ...form, originalWeight: e.target.value })} /></Field>
                <Field label="Reduced Weight (kg)"><Input type="number" step="any" value={form.reducedWeight} onChange={(e) => setForm({ ...form, reducedWeight: e.target.value })} /></Field>
                <Field label="Equipment"><Input value={form.quarteringEquipment} onChange={(e) => setForm({ ...form, quarteringEquipment: e.target.value })} /></Field>
              </div>
            )}
          </div>

          {/* --- Anti-fraud / tamper evidence --- */}
          <div className="border-t border-slate-100 dark:border-slate-700 pt-4 mb-4">
            <h4 className="text-sm font-semibold text-[var(--color-text)] dark:text-white mb-1 flex items-center gap-1.5">
              <ShieldAlert size={15} /> Anti-Fraud Controls
            </h4>
            <p className="text-xs text-[var(--color-text-secondary)] mb-3">Tamper evidence protects against salting (fraudulent grade inflation).</p>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Seal Number"><Input value={form.sealNumber} onChange={(e) => setForm({ ...form, sealNumber: e.target.value })} placeholder="S000456" /></Field>
              <Field label="Seal Status">
                <Select value={form.sealStatus} onChange={(e) => setForm({ ...form, sealStatus: e.target.value })}>
                  <option value="">Not set</option>
                  <option value="INTACT">Intact</option>
                  <option value="BROKEN">Broken</option>
                  <option value="NOT_SEALED">Not Sealed</option>
                </Select>
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm text-[var(--color-text)] dark:text-slate-200 mt-1">
              <input type="checkbox" checked={form.isBlindSample} onChange={(e) => setForm({ ...form, isBlindSample: e.target.checked })} className="rounded border-slate-300" />
              Register as blind sample (lab won't see expected values)
            </label>
          </div>

          <Field label="Weather">
            <Input value={form.weather} onChange={(e) => setForm({ ...form, weather: e.target.value })} placeholder="Sunny" />
          </Field>
          <Field label="Remarks">
            <Textarea value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} placeholder="Visible sulphides..." />
          </Field>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Register Sample'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!qrPreview} onClose={() => setQrPreview(null)} title="Sample QR Code">
        <div className="flex flex-col items-center gap-3">
          {qrPreview && <img src={qrPreview} alt="Sample QR" className="w-48 h-48" />}
          <p className="text-xs text-[var(--color-text-secondary)] flex items-center gap-1"><QrCode size={14} /> Print and attach this label to the sample bag.</p>
          <Button variant="secondary" onClick={() => setQrPreview(null)}>Close</Button>
        </div>
      </Modal>
    </AppLayout>
  );
}
