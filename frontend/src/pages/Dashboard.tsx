import { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import {
  FolderKanban, TestTubes, Activity, FlaskConical, ShieldAlert, Clock, FileCheck2, Gauge,
} from 'lucide-react';
import { api } from '../lib/api';
import { AppLayout } from '../components/layout/AppLayout';
import { KpiCard, Card } from '../components/ui/Card';
import { Skeleton } from '../components/ui/Skeleton';
import type { DashboardSummary } from '../lib/types';

const STATUS_LABELS: Record<string, string> = {
  COLLECTED: 'Collected', IN_TRANSIT: 'In Transit', RECEIVED: 'Received', IN_PREPARATION: 'In Prep',
  IN_ANALYSIS: 'In Analysis', QUALITY_CHECK: 'QC', VALIDATED: 'Validated', APPROVED: 'Approved',
  REPORTED: 'Reported', ARCHIVED: 'Archived', DISPOSED: 'Disposed', REJECTED: 'Rejected',
};

export default function Dashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/summary')
      .then((res) => setSummary(res.data))
      .finally(() => setLoading(false));
  }, []);

  const statusLabels = summary?.byStatus.map((s) => STATUS_LABELS[s.status] ?? s.status) ?? [];
  const statusCounts = summary?.byStatus.map((s) => s._count) ?? [];

  return (
    <AppLayout title="Dashboard">
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <KpiCard label="Total Projects" value={summary?.totalProjects ?? 0} icon={<FolderKanban size={20} />} />
            <KpiCard label="Total Samples" value={summary?.totalSamples ?? 0} icon={<TestTubes size={20} />} />
            <KpiCard label="Samples Today" value={summary?.samplesToday ?? 0} icon={<Activity size={20} />} />
            <KpiCard label="In Progress" value={summary?.samplesInProgress ?? 0} icon={<FlaskConical size={20} />} />
            <KpiCard label="Completed Tests" value={summary?.completedTests ?? 0} icon={<FileCheck2 size={20} />} />
            <KpiCard label="QC Failures" value={summary?.qcFailures ?? 0} icon={<ShieldAlert size={20} />} />
            <KpiCard label="Pending Approvals" value={summary?.pendingApprovals ?? 0} icon={<Clock size={20} />} />
            <KpiCard label="Avg. Turnaround" value={`${summary?.avgTurnaroundDays ?? 0}d`} icon={<Gauge size={20} />} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2">
              <h3 className="font-semibold text-[var(--color-text)] dark:text-white mb-4">Sample Status Distribution</h3>
              {statusLabels.length > 0 ? (
                <Chart
                  type="bar"
                  height={300}
                  series={[{ name: 'Samples', data: statusCounts }]}
                  options={{
                    chart: { toolbar: { show: false }, fontFamily: 'Inter' },
                    plotOptions: { bar: { borderRadius: 6, columnWidth: '55%' } },
                    dataLabels: { enabled: false },
                    colors: ['#2563EB'],
                    xaxis: { categories: statusLabels, labels: { style: { fontSize: '11px' } } },
                    grid: { borderColor: '#F1F5F9' },
                  }}
                />
              ) : (
                <p className="text-sm text-[var(--color-text-secondary)] py-12 text-center">No sample data yet.</p>
              )}
            </Card>

            <Card>
              <h3 className="font-semibold text-[var(--color-text)] dark:text-white mb-4">Projects by Type</h3>
              {summary && summary.byProjectType.length > 0 ? (
                <Chart
                  type="donut"
                  height={280}
                  series={summary.byProjectType.map((p) => p._count)}
                  options={{
                    labels: summary.byProjectType.map((p) => p.type),
                    colors: ['#22C55E', '#2563EB'],
                    legend: { position: 'bottom', fontFamily: 'Inter' },
                    dataLabels: { enabled: true },
                  }}
                />
              ) : (
                <p className="text-sm text-[var(--color-text-secondary)] py-12 text-center">No project data yet.</p>
              )}
            </Card>
          </div>
        </>
      )}
    </AppLayout>
  );
}
