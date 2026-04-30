import TopBar from '../components/TopBar';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { companiesStore } from '../data/companies';
import { ROLE_LABEL, ROLE_SCOPE } from '../types';
import { visibleDistributors } from '../utils/scope';

export default function Settings() {
  const { user } = useAuth();
  if (!user) return null;
  const company = companiesStore.find((c) => c.id === user.companyId);
  const scoped = visibleDistributors(user);

  return (
    <>
      <TopBar title="Settings" subtitle="Account & dashboard preferences" />
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
        <Card title="Account">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs text-slate-500 mb-1">Name</div>
              <div className="font-medium text-slate-900">{user.name}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Email</div>
              <div className="font-medium text-slate-900">{user.email}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Role</div>
              <div className="font-medium text-slate-900">{ROLE_LABEL[user.role]}</div>
              <div className="text-xs text-slate-500">{ROLE_SCOPE[user.role]}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Company</div>
              <div className="font-medium text-slate-900">{company ? `${company.code} — ${company.name}` : 'Platform (all companies)'}</div>
            </div>
          </div>
        </Card>

        <Card title="Access scope">
          <div className="text-sm text-slate-700 mb-3">
            You can see <span className="font-semibold">{scoped.length}</span> distributor{scoped.length !== 1 ? 's' : ''} in this session.
          </div>
          {scoped.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {scoped.map((d) => (
                <span key={d.id} className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-brand-50 text-brand-700">
                  {d.code}
                </span>
              ))}
            </div>
          )}
        </Card>

        <Card title="Data Schema (Phase 1)" subtitle="Based on actual daily ops feed">
          <ul className="text-sm text-slate-700 space-y-2 list-disc pl-5">
            <li><strong>Grain:</strong> one row per trip date per distributor</li>
            <li><strong>Utilization (all 3 tracked):</strong> Weight % · Delivery Point % · Time %</li>
            <li><strong>Returns:</strong> split by Cancelled vs Delivery Retry</li>
            <li><strong>Sales:</strong> Net Sale, Return Value, Total Net Sale (gross attempt)</li>
            <li><strong>Run time:</strong> average per trip in minutes + formatted hours</li>
            <li><strong>Vehicle taxonomy:</strong> 2W · 1 Ton · 2 Ton · 3 Ton</li>
            <li><strong>SLA / Order-type / Category:</strong> estimated until item-level OMS feed is wired</li>
          </ul>
        </Card>

        <Card title="Integrations">
          <div className="divide-y divide-slate-100">
            {[
              { name: 'Qwipo Platform Control Plane',      status: 'Connected',  tone: 'emerald' as const },
              { name: 'ITC Order Management System',       status: 'Connected',  tone: 'emerald' as const },
              { name: 'HUL Order Management System',       status: 'Staging',    tone: 'amber' as const },
              { name: 'GPS Telemetry Provider',            status: '14/17 ITC distributors', tone: 'amber' as const },
              { name: 'ONDC Buyer App (LBNP)',             status: 'Phase 2',    tone: 'slate' as const },
            ].map((i) => (
              <div key={i.name} className="flex items-center justify-between py-3">
                <div className="font-medium text-slate-900 text-sm">{i.name}</div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  i.tone === 'emerald' ? 'bg-emerald-50 text-emerald-700' :
                  i.tone === 'amber'   ? 'bg-amber-50 text-amber-700' :
                                         'bg-slate-100 text-slate-600'
                }`}>{i.status}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
