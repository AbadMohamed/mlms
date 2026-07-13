import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, FolderKanban, TestTubes, FlaskConical,
  ShieldCheck, FileBarChart, Users, ScrollText, Beaker, ChevronLeft, ChevronRight, Workflow, Truck, Flame, Atom,
} from 'lucide-react';
import { useState } from 'react';

const items = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/process-flow', label: 'Process Flow', icon: Workflow },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/samples', label: 'Samples', icon: TestTubes },
  { to: '/dispatches', label: 'Dispatch & Transport', icon: Truck },
  { to: '/preparation', label: 'Preparation', icon: Beaker },
  { to: '/analytical-tests', label: 'Lab Analysis', icon: FlaskConical },
  { to: '/gold-lab', label: 'Gold Lab (Fire Assay)', icon: Flame },
  { to: '/icp-lab', label: 'ICP Lab', icon: Atom },
  { to: '/quality-control', label: 'Quality Control', icon: ShieldCheck },
  { to: '/reports', label: 'Reports', icon: FileBarChart },
  { to: '/users', label: 'User Management', icon: Users },
  { to: '/audit-log', label: 'Audit Logs', icon: ScrollText },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`${collapsed ? 'w-[76px]' : 'w-64'} shrink-0 h-screen sticky top-0 bg-white dark:bg-[var(--color-card-dark)] border-r border-slate-100 dark:border-slate-700 flex flex-col transition-all duration-200`}>
      <div className="h-16 flex items-center gap-2 px-4 border-b border-slate-100 dark:border-slate-700">
        <div className="w-9 h-9 rounded-[10px] bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-sm shrink-0">M</div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate text-[var(--color-text)] dark:text-white">MLMS</p>
            <p className="text-[11px] text-[var(--color-text-secondary)] truncate">Mine Laboratory System</p>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]'
                  : 'text-[var(--color-text-secondary)] hover:bg-slate-100 dark:hover:bg-slate-800'
              }`
            }
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-2 border-t border-slate-100 dark:border-slate-700">
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[10px] text-xs text-[var(--color-text-secondary)] hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /> Collapse</>}
        </button>
      </div>
    </aside>
  );
}
