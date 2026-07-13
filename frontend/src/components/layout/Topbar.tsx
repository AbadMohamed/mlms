import { useState } from 'react';
import { Moon, Sun, ChevronDown, LogOut, User as UserIcon, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

const roleLabel: Record<string, string> = {
  ADMIN: 'Administrator', LAB_MANAGER: 'Laboratory Manager', GEOLOGIST: 'Geologist',
  LAB_TECHNICIAN: 'Laboratory Technician', CHEMIST: 'Chemist', QUALITY_OFFICER: 'Quality Officer',
  MINING_ENGINEER: 'Mining Engineer', CLIENT: 'Client',
};

export function Topbar({ title }: { title: string }) {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="h-16 sticky top-0 z-30 bg-white/80 dark:bg-[var(--color-card-dark)]/80 backdrop-blur border-b border-slate-100 dark:border-slate-700 flex items-center justify-between px-6">
      <div>
        <h1 className="text-lg font-semibold text-[var(--color-text)] dark:text-white">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={toggle} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-[var(--color-text-secondary)]" title="Toggle theme">
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-[var(--color-text-secondary)] relative" title="Notifications">
          <Bell size={18} />
        </button>

        <div className="relative">
          <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
            <div className="w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-xs font-semibold">
              {user?.fullName?.slice(0, 2).toUpperCase()}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-medium text-[var(--color-text)] dark:text-white leading-tight">{user?.fullName}</p>
              <p className="text-[11px] text-[var(--color-text-secondary)] leading-tight">{roleLabel[user?.role ?? ''] ?? user?.role}</p>
            </div>
            <ChevronDown size={14} className="text-slate-400" />
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[var(--color-card-dark)] rounded-[12px] shadow-lg border border-slate-100 dark:border-slate-700 py-1 animate-fade-in">
              <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text)] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800">
                <UserIcon size={15} /> Profile
              </button>
              <button
                onClick={() => { logout(); navigate('/login'); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-danger)] hover:bg-red-50 dark:hover:bg-red-500/10"
              >
                <LogOut size={15} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
