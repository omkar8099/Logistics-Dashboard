import { useMemo, useState } from 'react';
import { Navigate, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronLeft, ChevronRight, Plus, Info } from 'lucide-react';
import TopBar from '../components/TopBar';
import Card from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { addDistributor, STATE_CITIES, STATE_COORDS, validateGst, validatePan, validatePhone } from '../data/mockData';
import { companiesStore } from '../data/companies';
import type { BusinessType, LogisticsDomain, Region, ServiceType, VehicleType } from '../types';

const BUSINESS_TYPES: BusinessType[] = ['Distributor', 'Super Distributor', 'Stockist'];
const LOGISTICS_DOMAINS: LogisticsDomain[] = ['B2B', 'B2C'];
const REGIONS: Region[] = ['North', 'South', 'East', 'West', 'Central'];
const VEHICLE_TYPES: VehicleType[] = ['2W', '1 Ton', '2 Ton', '3 Ton'];
const SERVICE_TYPES: ServiceType[] = ['Same Day', 'Next Day', 'Both'];

interface FormState {
  // Step 1
  name: string;
  contactPersonName: string;
  phone: string;
  email: string;
  // Step 2
  companyId: string;
  businessType: BusinessType;
  logisticsDomain: LogisticsDomain;
  region: Region;
  // Step 3
  state: string;
  city: string;
  address: string;
  beatNamesRaw: string;       // comma / newline separated
  gstNumber: string;
  panNumber: string;
  defaultVehicleTypes: VehicleType[];
  serviceType: ServiceType;
  active: boolean;
  consent: boolean;
}

export default function CreateDistributor() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [createdId, setCreatedId] = useState<string | null>(null);

  const defaultCompanyId = user?.role === 'super_admin' ? companiesStore[0].id : (user?.companyId ?? companiesStore[0].id);
  const lockedCompany = user?.role !== 'super_admin';

  const [form, setForm] = useState<FormState>({
    name: '', contactPersonName: '', phone: '', email: '',
    companyId: defaultCompanyId, businessType: 'Distributor', logisticsDomain: 'B2B', region: 'North',
    state: '', city: '', address: '', beatNamesRaw: '',
    gstNumber: '', panNumber: '',
    defaultVehicleTypes: ['2W', '1 Ton'], serviceType: 'Both',
    active: true, consent: false,
  });

  if (!user || (user.role !== 'super_admin' && user.role !== 'distributor_admin')) {
    return <Navigate to="/distributors" replace />;
  }

  function patch(p: Partial<FormState>) {
    setForm((f) => ({ ...f, ...p }));
    setErrors({});
  }

  const cityOptions = useMemo(() => STATE_CITIES[form.state] ?? [], [form.state]);
  const stateOptions = useMemo(() => Object.keys(STATE_COORDS), []);

  function validateStep(n: 1 | 2 | 3): boolean {
    const e: Record<string, string> = {};
    if (n === 1) {
      if (!form.name.trim()) e.name = 'Distributor name is required';
      if (!form.contactPersonName.trim()) e.contactPersonName = 'Contact person name is required';
      if (!validatePhone(form.phone)) e.phone = 'Phone must be 10 digits';
      if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email';
    }
    if (n === 2) {
      if (!form.companyId) e.companyId = 'Company is required';
      if (!form.businessType) e.businessType = 'Business type is required';
      if (!form.region) e.region = 'Region is required';
    }
    if (n === 3) {
      if (!form.state.trim()) e.state = 'State is required';
      if (!form.city.trim()) e.city = 'City is required';
      if (form.gstNumber && !validateGst(form.gstNumber)) e.gstNumber = 'GST format: 22AAAAA0000A1Z5';
      if (form.panNumber && !validatePan(form.panNumber)) e.panNumber = 'PAN format: ABCDE1234F';
      if (form.defaultVehicleTypes.length === 0) e.defaultVehicleTypes = 'Pick at least one vehicle type';
      if (!form.consent) e.consent = 'Please confirm the details before submitting';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function goNext() {
    if (!validateStep(step)) return;
    setStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : s));
  }
  function goBack() { setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s)); }

  // Smart default: auto-set region when state changes
  function setState(state: string) {
    const r = STATE_COORDS[state]?.region;
    patch({ state, city: '', ...(r ? { region: r } : {}) });
  }

  function toggleVehicleType(t: VehicleType) {
    setForm((f) => ({
      ...f,
      defaultVehicleTypes: f.defaultVehicleTypes.includes(t)
        ? f.defaultVehicleTypes.filter((x) => x !== t)
        : [...f.defaultVehicleTypes, t],
    }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateStep(3)) return;
    const beats = form.beatNamesRaw
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const d = addDistributor({
      companyId: form.companyId,
      name: form.name.trim(),
      contactPersonName: form.contactPersonName.trim(),
      phone: form.phone.replace(/\D/g, ''),
      email: form.email.trim() || undefined,
      businessType: form.businessType,
      logisticsDomain: form.logisticsDomain,
      region: form.region,
      state: form.state.trim(),
      city: form.city.trim(),
      address: form.address.trim() || undefined,
      beatNames: beats,
      gstNumber: form.gstNumber.trim() || undefined,
      panNumber: form.panNumber.trim() || undefined,
      defaultVehicleTypes: form.defaultVehicleTypes,
      serviceType: form.serviceType,
      active: form.active,
    });
    setCreatedId(d.id);
  }

  const availableCompanies = user.role === 'super_admin'
    ? companiesStore
    : companiesStore.filter((c) => c.id === user.companyId);

  // ---- Render --------------------------------------------------------
  if (createdId) {
    return (
      <>
        <TopBar title="Distributor created" subtitle="Successfully onboarded" />
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          <div className="max-w-xl mx-auto">
            <Card>
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full bg-success-500/10 text-success-600 mx-auto flex items-center justify-center">
                  <CheckCircle2 size={36} />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mt-4">{form.name}</h2>
                <p className="text-sm text-slate-500 mt-1">has been added to your distributor network.</p>
                <div className="mt-6 flex gap-3 justify-center">
                  <Link to={`/distributor/${createdId}`} className="bg-brand-800 hover:bg-brand-900 text-white font-semibold px-4 py-2 rounded-lg inline-flex items-center gap-1.5">
                    Open distributor dashboard <ChevronRight size={16} />
                  </Link>
                  <Link to="/distributors" className="border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold px-4 py-2 rounded-lg">
                    Back to list
                  </Link>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar title="Create Distributor" subtitle="Onboard a new distributor to your network" />
      <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
        <div className="max-w-3xl mx-auto space-y-5">

          <Link to="/distributors" className="text-sm text-slate-600 hover:text-slate-900 inline-flex items-center gap-1">
            <ArrowLeft size={14} /> Back to distributors
          </Link>

          {/* Progress */}
          <div className="flex items-center gap-3">
            {[1, 2, 3].map((n) => {
              const label = n === 1 ? 'Basic Info' : n === 2 ? 'Business Details' : 'Location & Ops';
              const isActive = step === n;
              const isDone = step > n;
              return (
                <div key={n} className="flex-1 flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    isActive ? 'bg-brand-800 text-white' :
                    isDone   ? 'bg-success-500 text-white' :
                               'bg-slate-200 text-slate-600'
                  }`}>{isDone ? <Check size={14} /> : n}</div>
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-500">Step {n}</div>
                    <div className={`text-sm font-semibold truncate ${isActive ? 'text-brand-900' : 'text-slate-700'}`}>{label}</div>
                  </div>
                  {n < 3 && <div className="flex-1 h-px bg-slate-200" />}
                </div>
              );
            })}
          </div>

          <form onSubmit={submit}>
            {/* ---------------- STEP 1 ---------------- */}
            {step === 1 && (
              <Card title="A. Basic Information" subtitle="Distributor identity & contact">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Distributor Name" required error={errors.name}>
                    <input
                      type="text" autoFocus
                      value={form.name}
                      onChange={(e) => patch({ name: e.target.value })}
                      placeholder="e.g. Bengaluru South Distributor"
                      className="input"
                    />
                  </Field>
                  <Field label="Contact Person Name" required error={errors.contactPersonName}>
                    <input
                      type="text"
                      value={form.contactPersonName}
                      onChange={(e) => patch({ contactPersonName: e.target.value })}
                      placeholder="e.g. Ravi Kumar"
                      className="input"
                    />
                  </Field>
                  <Field label="Phone Number" required error={errors.phone}>
                    <div className="flex gap-2 items-stretch">
                      <span className="px-3 flex items-center text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg border border-slate-200">+91</span>
                      <input
                        type="tel" inputMode="numeric" maxLength={10}
                        value={form.phone}
                        onChange={(e) => patch({ phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                        placeholder="10-digit mobile"
                        className="input flex-1"
                      />
                    </div>
                  </Field>
                  <Field label="Email Address" error={errors.email}>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => patch({ email: e.target.value })}
                      placeholder="optional"
                      className="input"
                    />
                  </Field>
                </div>
              </Card>
            )}

            {/* ---------------- STEP 2 ---------------- */}
            {step === 2 && (
              <Card title="B. Business Details" subtitle="Company mapping and business scope">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Company" required error={errors.companyId}>
                    <select
                      value={form.companyId}
                      onChange={(e) => patch({ companyId: e.target.value })}
                      disabled={lockedCompany}
                      className="input"
                    >
                      {availableCompanies.map((c) => (
                        <option key={c.id} value={c.id}>{c.code} — {c.name}</option>
                      ))}
                    </select>
                    {lockedCompany && <p className="text-[11px] text-slate-500 mt-1">Locked to your company scope</p>}
                  </Field>
                  <Field label="Business Type" required error={errors.businessType}>
                    <select value={form.businessType} onChange={(e) => patch({ businessType: e.target.value as BusinessType })} className="input">
                      {BUSINESS_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </Field>
                  <Field label="Logistics Domain" required>
                    <div className="flex gap-2">
                      {LOGISTICS_DOMAINS.map((d) => (
                        <button
                          key={d} type="button"
                          onClick={() => patch({ logisticsDomain: d })}
                          className={`flex-1 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors ${
                            form.logisticsDomain === d ? 'bg-brand-800 border-brand-800 text-white' : 'bg-white border-slate-200 text-slate-700 hover:border-brand-300'
                          }`}
                        >{d}</button>
                      ))}
                    </div>
                  </Field>
                  <Field label="Region" required error={errors.region}>
                    <select value={form.region} onChange={(e) => patch({ region: e.target.value as Region })} className="input">
                      {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </Field>
                </div>
              </Card>
            )}

            {/* ---------------- STEP 3 ---------------- */}
            {step === 3 && (
              <div className="space-y-5">
                <Card title="C. Location & Coverage">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="State" required error={errors.state}>
                      <input
                        list="states-list"
                        value={form.state}
                        onChange={(e) => setState(e.target.value)}
                        placeholder="Start typing…"
                        className="input"
                      />
                      <datalist id="states-list">
                        {stateOptions.map((s) => <option key={s} value={s} />)}
                      </datalist>
                    </Field>
                    <Field label="City" required error={errors.city}>
                      <input
                        list="cities-list"
                        value={form.city}
                        onChange={(e) => patch({ city: e.target.value })}
                        placeholder="Start typing…"
                        className="input"
                        disabled={!form.state}
                      />
                      <datalist id="cities-list">
                        {cityOptions.map((c) => <option key={c} value={c} />)}
                      </datalist>
                      {form.state && <p className="text-[11px] text-slate-500 mt-1">Suggestions: {cityOptions.slice(0, 4).join(' · ') || 'type manually'}</p>}
                    </Field>
                    <Field label="Address" className="md:col-span-2">
                      <textarea
                        rows={2}
                        value={form.address}
                        onChange={(e) => patch({ address: e.target.value })}
                        placeholder="Street, area, landmark"
                        className="input resize-none"
                      />
                    </Field>
                    <Field label="Beat / Route Names" className="md:col-span-2">
                      <textarea
                        rows={3}
                        value={form.beatNamesRaw}
                        onChange={(e) => patch({ beatNamesRaw: e.target.value })}
                        placeholder="One per line or comma-separated — e.g. Market Road, North Hub, Ring Road Mass"
                        className="input resize-none"
                      />
                      <p className="text-[11px] text-slate-500 mt-1 inline-flex items-center gap-1">
                        <Info size={10} /> You can add more beats later from the distributor page
                      </p>
                    </Field>
                  </div>
                </Card>

                <Card title="D. Legal & Identification">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="GST Number" error={errors.gstNumber}>
                      <input
                        type="text"
                        value={form.gstNumber}
                        onChange={(e) => patch({ gstNumber: e.target.value.toUpperCase() })}
                        placeholder="22AAAAA0000A1Z5 (optional)"
                        className="input font-mono"
                        maxLength={15}
                      />
                    </Field>
                    <Field label="PAN Number" error={errors.panNumber}>
                      <input
                        type="text"
                        value={form.panNumber}
                        onChange={(e) => patch({ panNumber: e.target.value.toUpperCase() })}
                        placeholder="ABCDE1234F (optional)"
                        className="input font-mono"
                        maxLength={10}
                      />
                    </Field>
                  </div>
                </Card>

                <Card title="E. Operational Configuration">
                  <div className="space-y-4">
                    <Field label="Default Vehicle Types" required error={errors.defaultVehicleTypes}>
                      <div className="flex flex-wrap gap-2">
                        {VEHICLE_TYPES.map((t) => {
                          const on = form.defaultVehicleTypes.includes(t);
                          return (
                            <button
                              key={t} type="button"
                              onClick={() => toggleVehicleType(t)}
                              className={`px-4 py-2 rounded-lg border text-sm font-semibold transition-colors inline-flex items-center gap-1.5 ${
                                on ? 'bg-brand-800 border-brand-800 text-white' : 'bg-white border-slate-200 text-slate-700 hover:border-brand-300'
                              }`}
                            >
                              {on && <Check size={14} />} {t}
                            </button>
                          );
                        })}
                      </div>
                    </Field>
                    <Field label="Service Type" required>
                      <div className="flex gap-2 flex-wrap">
                        {SERVICE_TYPES.map((t) => (
                          <button
                            key={t} type="button"
                            onClick={() => patch({ serviceType: t })}
                            className={`px-4 py-2 rounded-lg border text-sm font-semibold transition-colors ${
                              form.serviceType === t ? 'bg-brand-800 border-brand-800 text-white' : 'bg-white border-slate-200 text-slate-700 hover:border-brand-300'
                            }`}
                          >{t}</button>
                        ))}
                      </div>
                    </Field>
                    <Field label="Status">
                      <label className="inline-flex items-center gap-3 cursor-pointer">
                        <span className="relative inline-block">
                          <input
                            type="checkbox" className="sr-only peer"
                            checked={form.active}
                            onChange={(e) => patch({ active: e.target.checked })}
                          />
                          <span className="block w-11 h-6 bg-slate-300 rounded-full peer-checked:bg-success-500 transition-colors" />
                          <span className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5" />
                        </span>
                        <span className="text-sm font-medium text-slate-700">{form.active ? 'Active' : 'Inactive'}</span>
                      </label>
                    </Field>
                  </div>
                </Card>

                <Card title="F. Confirmation">
                  <label className="inline-flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox" checked={form.consent}
                      onChange={(e) => patch({ consent: e.target.checked })}
                      className="mt-0.5 accent-brand-700 w-4 h-4"
                    />
                    <span className="text-sm text-slate-700">I confirm the distributor details are correct.</span>
                  </label>
                  {errors.consent && <p className="text-xs text-danger-600 mt-2">{errors.consent}</p>}
                </Card>
              </div>
            )}

            {/* Step nav */}
            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                onClick={goBack}
                disabled={step === 1}
                className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-100 bg-white"
              >
                <ChevronLeft size={14} /> Back
              </button>
              {step < 3 ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold px-5 py-2 rounded-lg bg-brand-800 hover:bg-brand-900 text-white shadow-card"
                >
                  Next <ChevronRight size={14} />
                </button>
              ) : (
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold px-5 py-2 rounded-lg bg-brand-800 hover:bg-brand-900 text-white shadow-card"
                >
                  <Plus size={14} /> Create distributor <ArrowRight size={14} />
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Shared input class */}
      <style>{`
        .input {
          width: 100%;
          padding: 0.5rem 0.75rem;
          border: 1px solid #e2e8f0;
          border-radius: 0.5rem;
          font-size: 0.875rem;
          background: white;
          color: #0f172a;
        }
        .input:focus { outline: none; border-color: #2563eb; box-shadow: 0 0 0 3px rgba(59,130,246,0.2); }
        .input:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
      `}</style>
    </>
  );
}

function Field({ label, required, error, children, className }: { label: string; required?: boolean; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="text-xs font-semibold text-slate-600 mb-1.5 block">
        {label}{required && <span className="text-danger-600"> *</span>}
      </label>
      {children}
      {error && <p className="text-xs text-danger-600 mt-1">{error}</p>}
    </div>
  );
}
