import { useEffect, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Field, Input, Select } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../context/ToastContext';
import type { User } from '../lib/types';

const roles = [
  'ADMIN', 'LAB_MANAGER', 'GEOLOGIST', 'LAB_TECHNICIAN', 'CHEMIST', 'QUALITY_OFFICER',
  'MINING_ENGINEER', 'SURVEYOR', 'GIS_SPECIALIST', 'CLIENT',
];

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const { push } = useToast();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'GEOLOGIST', department: '' });

  function load() {
    setLoading(true);
    api.get('/users').then((res) => setUsers(res.data)).catch(() => {}).finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/users', form);
      push('success', 'Mtumiaji mpya ameongezwa');
      setOpen(false);
      setForm({ fullName: '', email: '', password: '', role: 'GEOLOGIST', department: '' });
      load();
    } catch (err: any) {
      push('error', err?.response?.data?.message ?? 'Imeshindwa kuongeza mtumiaji');
    } finally { setSaving(false); }
  }

  const columns: Column<User & { department?: string; isActive?: boolean }>[] = [
    { key: 'fullName', header: 'Full Name', sortable: true, accessor: (r) => r.fullName },
    { key: 'email', header: 'Email', render: (r) => r.email },
    { key: 'role', header: 'Role', render: (r) => <Badge color="blue">{r.role.replace(/_/g, ' ')}</Badge> },
    { key: 'department', header: 'Department', render: (r: any) => r.department ?? '—' },
    { key: 'status', header: 'Status', render: (r: any) => <Badge color={r.isActive ? 'green' : 'gray'}>{r.isActive ? 'Active' : 'Inactive'}</Badge> },
  ];

  return (
    <AppLayout title="User Management">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <p className="text-sm text-[var(--color-text-secondary)]">Role-based access — Admin, Lab Manager, Geologist, Technician, Chemist, QC, Mining Engineer, Client</p>
        <Button icon={<Plus size={16} />} onClick={() => setOpen(true)}>Add User</Button>
      </div>

      <DataTable
        columns={columns} data={users} loading={loading} rowKey={(r) => r.id}
        emptyTitle="No users found."
        emptyMessage='Click "Add User" to create your first team member account.'
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Add User">
        <form onSubmit={handleSubmit}>
          <Field label="Full Name" required>
            <Input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </Field>
          <Field label="Email" required>
            <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label="Temporary Password" required>
            <Input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Role" required>
              <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {roles.map((r) => <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>)}
              </Select>
            </Field>
            <Field label="Department">
              <Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Create User'}</Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
