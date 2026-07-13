import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { DataTable, type Column } from '../components/ui/DataTable';
import { Badge } from '../components/ui/Badge';

interface LogRow {
  id: string; action: string; entity: string; timestamp: string;
  user?: { fullName: string; role: string };
}

export default function AuditLog() {
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/audit-log').then((res) => setLogs(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const columns: Column<LogRow>[] = [
    { key: 'timestamp', header: 'Timestamp', sortable: true, accessor: (r) => new Date(r.timestamp).getTime(), render: (r) => new Date(r.timestamp).toLocaleString() },
    { key: 'user', header: 'User', render: (r) => r.user?.fullName ?? 'System' },
    { key: 'action', header: 'Action', render: (r) => <Badge color="blue">{r.action}</Badge> },
    { key: 'entity', header: 'Entity', render: (r) => r.entity },
  ];

  return (
    <AppLayout title="Audit Logs">
      <p className="text-sm text-[var(--color-text-secondary)] mb-4">System-wide activity trail (Admin only)</p>
      <DataTable
        columns={columns} data={logs} loading={loading} rowKey={(r) => r.id}
        emptyTitle="No audit records found." emptyMessage="System activity will appear here as users interact with MLMS."
      />
    </AppLayout>
  );
}
