import { ArrowDown } from 'lucide-react';
import {
  Map, Compass, Truck, Warehouse, Beaker, FlaskConical, ShieldCheck,
  ClipboardCheck, FileBarChart, LineChart, Gavel, Archive,
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { Card } from '../components/ui/Card';

const PHASES = [
  { n: 1, title: 'Exploration Planning', desc: 'Geologists & GIS specialists study satellite imagery, geological maps and previous drilling reports to select the survey area.', icon: Map, color: 'blue' },
  { n: 2, title: 'Field Sampling', desc: 'Geologist collects rock, soil, drill core or stream sediment. Mobile app records GPS, photos, and generates a QR code.', icon: Compass, color: 'green' },
  { n: 3, title: 'Sample Transportation', desc: 'Sample travels from mine to laboratory. Every transfer is scanned — this is the Chain of Custody.', icon: Truck, color: 'amber' },
  { n: 4, title: 'Laboratory Reception', desc: 'Reception inspects the bag, verifies label & quantity, then assigns an internal Laboratory Number (e.g. LAB202600045).', icon: Warehouse, color: 'blue' },
  { n: 5, title: 'Sample Preparation', desc: 'Drying → Crushing → Splitting → Pulverizing → Homogenization → Storage. The rock becomes a fine powder ready for analysis.', icon: Beaker, color: 'purple' },
  { n: 6, title: 'Laboratory Analysis', desc: 'Fire Assay (gold), ICP-OES/ICP-MS (multi-element), XRF (rapid composition), AAS, Moisture & Sulfur analysis.', icon: FlaskConical, color: 'purple' },
  { n: 7, title: 'Quality Control', desc: 'Blanks, duplicates, and Certified Reference Materials (CRMs) confirm accuracy. Deviations beyond threshold trigger an alert.', icon: ShieldCheck, color: 'amber' },
  { n: 8, title: 'Validation', desc: 'Supervisor reviews procedures, calibration, and QC outcome, then approves or returns the sample for re-analysis.', icon: ClipboardCheck, color: 'green' },
  { n: 9, title: 'Report Generation', desc: 'A professional PDF report is generated with results, detection limits, QC summary and approval signatures.', icon: FileBarChart, color: 'blue' },
  { n: 10, title: 'Management Review', desc: 'Lab managers monitor turnaround time, analyst productivity, equipment usage and revenue via dashboards.', icon: LineChart, color: 'purple' },
  { n: 11, title: 'Decision Making', desc: 'Mining engineers use the results to decide: continue drilling, open a mine, or stop exploration.', icon: Gavel, color: 'amber' },
  { n: 12, title: 'Sample Storage & Disposal', desc: 'Remaining material is archived (shelf/cabinet/box) for the retention period, then disposed following safety procedures.', icon: Archive, color: 'gray' },
];

const colorMap: Record<string, string> = {
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
  green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
  purple: 'bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400',
  gray: 'bg-slate-100 text-slate-500 dark:bg-slate-500/10 dark:text-slate-400',
};

export default function ProcessFlow() {
  return (
    <AppLayout title="Process Flow">
      <p className="text-sm text-[var(--color-text-secondary)] mb-6 max-w-2xl">
        The complete Mine Laboratory Management System workflow — from exploration planning
        to sample disposal. Each phase below maps to a module in MLMS.
      </p>

      <div className="flex flex-col items-stretch max-w-2xl mx-auto">
        {PHASES.map((p, i) => {
          const Icon = p.icon;
          return (
            <div key={p.n} className="flex flex-col items-center">
              <Card className="w-full flex items-start gap-4 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
                <div className={`w-11 h-11 rounded-[12px] flex items-center justify-center shrink-0 ${colorMap[p.color]}`}>
                  <Icon size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--color-text-secondary)]">Phase {p.n}</span>
                  </div>
                  <h3 className="font-semibold text-[var(--color-text)] dark:text-white">{p.title}</h3>
                  <p className="text-sm text-[var(--color-text-secondary)] mt-1">{p.desc}</p>
                </div>
              </Card>
              {i < PHASES.length - 1 && (
                <ArrowDown size={18} className="text-slate-300 dark:text-slate-600 my-2" />
              )}
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
}
