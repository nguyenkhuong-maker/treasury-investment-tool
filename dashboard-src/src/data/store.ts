/* Dữ liệu runtime: đọc các file JSON trong repo (data/...) khi mở trang.
   Các biến export là live binding (let) và được gán trong loadAll() trước khi render. */

export interface Loan {
  code: string; group: string; bank: 'BIDV' | 'SC'; disb: string | null; due: string; rate: number;
  principal: number; interest: number; settle: number; limit: number | null; deposits: string[];
}
export interface Deposit {
  owner: string; bank: string; code: string; type: string; principal: number; rate: number | null;
  open: string | null; due: string | null; pledged: boolean; settle: number; loans: string[];
}
/* Thẻ tín dụng của Vihali: hạn mức tín dụng quay vòng, bảo đảm bằng tiền ký quỹ/phong tỏa (nhập tay tại data/credit-cards.json) */
export interface CreditCard {
  code: string; name: string; bank: string; last4: string | null; holder: string | null;
  limit: number; used: number; rate: number | null; issue: string | null; expiry: string | null;
  statementDay: number | null; dueDay: number | null;
  collateral: { type: string; account: string; amount: number } | null; contract: string | null; note: string;
}
/* Vay cá nhân (cầm cố sổ cá nhân) và khoản đầu tư ngoài ngân quỹ (không tính runway) — từ Dashboard-fix */
export interface PersonalLoan { borrower: string; bank: string; code: string; principal: number; rate: number | null; disb: string | null; due: string | null; interest: number; collateral: string[]; terms: string; notes: string }
export interface OutsideInvestment { group: string; label: string; bank: string; owner: string; amount: number; date: string | null; source: string | null; notes: string }
export interface CompanyDeposit { bank: string; code: string; principal: number; rate: number; open: string; due: string; settle: number; loans: string[] }
export interface Wallet { grp: string; name: string; ent: string; chain: string; type: string; addr: string; st: number; btc: number; eth: number; oth: number; tot: number }
export interface Token { k: string; v: number; qty: number; c: string }
export type Entity = 'vihali' | 'personal';
export type Source = 'loan' | 'deposit' | 'carry' | 'recurring' | 'adhoc' | 'interest';
export interface PlanLine { id: string; date: string; entity: Entity; dir: 'in' | 'out'; label: string; amount: number; source: Source; note?: string }
export interface Recurring { id: string; label: string; entity: Entity; dir: 'in' | 'out'; day: number; amount: number; seen: string; on: boolean; startMonth?: string }
/* Số đầu kỳ của tháng kế hoạch, chốt tại thời điểm lập / cập nhật đầu kỳ (sheet xóa sổ, khế ước đã tất toán nên phải lưu lại) */
export interface OpeningDeposit { owner: string; bank: string; code: string; principal: number; rate: number | null; due: string | null; pledged: boolean; settle: number }
export interface OpeningDetail {
  companyAsOf: string; personalAsOf: string;
  odLimit: number; odTn: number; odTs: number; bidvVldLimit: number; scLimit: number;
  deposits: OpeningDeposit[]; personalLoans: number;
}
export interface PlanInputs {
  month: string; version: string; updatedAt?: string;
  opening: { vihali: number; personal: number; vihaliNote?: string; personalNote?: string };
  carry: PlanLine[]; recurring: Recurring[]; adhoc: PlanLine[];
  /* Ảnh chụp kế hoạch tại lần lưu/trình CFO gần nhất, dùng khi tháng đã qua */
  snapshot?: { savedAt: string; opening: { vihali: number; personal: number }; lines: PlanLine[] };
  openingDetail?: OpeningDetail;
}
export type ApprovalStatus = 'draft' | 'pending_cfo_review' | 'revision_requested' | 'approved';
export interface TLEvent { at: string; kind: 'draft' | 'submit' | 'revise' | 'approve'; text: string; note?: string }
export interface PlanApproval { version: string; status: ApprovalStatus; events: TLEvent[] }
export type PlanMode = 'live' | 'snapshot' | 'archive';
export interface PlanMonth { key: string; label: string; from: string; to: string; live: boolean; mode: PlanMode }
export interface ArchiveCell { t: string; b: boolean; n: boolean }
export type ArchiveBlock = { type: 'h'; level: number; text: string } | { type: 'p'; text: string } | { type: 'ul'; items: string[] } | { type: 'table'; head: string[]; rows: ArchiveCell[][] };
export interface ArchivePlan { title: string; meta: string; blocks: ArchiveBlock[]; source: string }

/* Sheet Balance (Dashboard Treasury Balance): số liệu hợp nhất cho tab Tổng quan, đơn vị USD */
export interface BalanceBank { bank: string; depVnd: number; loanVnd: number; depUsd: number; net: number }
export interface BalanceEntity { name: string; banks: BalanceBank[]; net: number }
export interface RunwayCase { key: string; label: string; burn: number | null; months: number; actual?: boolean }
export interface Balance {
  asOf: string; fx: number; total: number;
  individuals: { banks: { bank: string; pledged: number; unpledged: number }[]; pledged: number; unpledged: number; total: number; loans: number };
  entities: BalanceEntity[]; osBank: number;
  tokens: { stable: number; btc: number; eth: number; other: number; total: number; btcQty?: number; ethQty?: number };
  runway: { cash: number; cases: RunwayCase[] };
}
export let BALANCE: Balance | null = null;
/* Thực chi theo tháng dương lịch (data/plan-actuals.json) để đối chiếu kế hoạch */
export interface ActualRow { date: string; source?: string; cat: string; key?: string | null; label: string; payee: string; entity?: string; amount: number; usdt?: number }
export interface ActualPlanLine { date: string; label: string; amount: number }
export interface MonthActual {
  vihali: ActualRow[]; personal: ActualRow[];
  closing: { odAvailable: number; asOf: string } | null;
  plan?: { source: 'archive'; openingVihali: number | null; vihali: ActualPlanLine[]; personal: ActualPlanLine[] };
}
export let PLAN_ACTUALS: Record<string, MonthActual> = {};
export let ACTUALS_AT = '';
export let LOANS: Loan[] = [];
export let PERSONAL_DEPOSITS: Deposit[] = [];
export let PERSONAL_LOANS: PersonalLoan[] = [];
export let OUTSIDE_INVESTMENTS: OutsideInvestment[] = [];
export let COMPANY_DEPOSITS: CompanyDeposit[] = [];
export let CARDS: CreditCard[] = [];
export let RATE_WEEKS: any[] = [];
export let BIDV_VLD_LIMIT = 0;
export let SC_LIMIT = 0;
export let CRYPTO_PRICES: Record<string, number> = {};
export let CRYPTO_TOKENS: Token[] = [];
export let WALLETS: Wallet[] = [];
export let CRYPTO_TOTAL = 0;
export let CRYPTO_HISTORY: { date: string; total: number; stable: number; btc: number; eth: number; other: number }[] = [];
export let CONTRACT_LINKS: Record<string, string> = {};
export let CONTRACT_DEFAULTS: Record<string, string> = {};
export let PLAN_MONTHS: PlanMonth[] = [];
export let PLAN_INPUTS: Record<string, PlanInputs> = {};
export let APPROVALS: Record<string, Record<Entity, PlanApproval>> = {};
export let PLAN_HIGHLIGHTS: Record<string, Record<Entity, [string, string][]>> = {};
export let META = { siteVersion: '', companyUpdatedAt: '', personalUpdatedAt: '', ratesUpdatedAt: '', cryptoUpdatedAt: '', cryptoPriceDate: '' };

const TOKEN_COLORS: Record<string, string> = {
  'USDC/USDT': 'hsl(var(--c2))', BTC: 'hsl(var(--c3))', ETH: 'hsl(var(--c1))', SOL: 'hsl(var(--c4))', OP: 'hsl(var(--c5))',
};
const pad = (n: number) => String(n).padStart(2, '0');
const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fmtStamp = (iso: string) => { const d = new Date(iso); return isNaN(d.getTime()) ? iso : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const monthKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
export function monthPeriod(key: string) {
  const [y, m] = key.split('-').map(Number);
  const next = new Date(y, m, 15); // ngày 15 tháng sau
  return { from: `${key}-01`, to: isoDate(next), label: `Tháng ${m}/${y}` };
}
export const addMonths = (key: string, n: number) => { const [y, m] = key.split('-').map(Number); return monthKey(new Date(y, m - 1 + n, 1)); };

let bust = '';
/* Bản mẫu đặt ở /preview/ đọc dữ liệu chung ở thư mục cha và không ghi gì về Apps Script */
export const PREVIEW = typeof window !== 'undefined' && !!(window as any).__TM_PREVIEW;
const D = ((typeof window !== 'undefined' && (window as any).__TM_BASE) || './') + 'data/';
async function getJson<T>(path: string, optional = false): Promise<T | null> {
  try {
    const res = await fetch(`${path}${bust}`, { cache: 'no-store' });
    if (!res.ok) { if (optional) return null; throw new Error(`${path}: ${res.status}`); }
    return (await res.json()) as T;
  } catch (e) { if (optional) return null; throw e; }
}
async function getScriptGlobal(path: string, name: string): Promise<any> {
  try {
    const res = await fetch(`${path}${bust}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const text = await res.text();
    const win: Record<string, unknown> = {};
    new Function('window', text)(win);
    return win[name] ?? null;
  } catch { return null; }
}

const todayIso = () => isoDate(new Date());

function mapCompany(c: any) {
  const today = todayIso();
  const out: Loan[] = [];
  const push = (r: any, group: string, bank: 'BIDV' | 'SC') => {
    if (!r.maturityDate || r.maturityDate < today || !(r.principalOutstanding > 0 || group.startsWith('bidv-od'))) return;
    out.push({
      code: String(r.loanCode), group, bank, disb: r.disbursementDate ?? null, due: r.maturityDate, rate: Number(r.interestRate) || 0,
      principal: Number(r.principalOutstanding) || 0, interest: Number(r.interestPayable) || 0, settle: Number(r.projectedSettlement) || 0,
      limit: r.availableLimit ?? null, deposits: (r.depositCodes || []).map(String),
    });
  };
  (c.bidvOverdraft || []).forEach((r: any) => push(r, r.branchCode === 'TS' ? 'bidv-od-ts' : 'bidv-od-tn', 'BIDV'));
  (c.bidvWorkingCapital || []).forEach((r: any) => push(r, 'bidv-vld', 'BIDV'));
  (c.scWorkingCapital || []).forEach((r: any) => push(r, 'sc-vld', 'SC'));
  LOANS = out;
  BIDV_VLD_LIMIT = Number(c.summary?.bidvWorkingCapitalAvailableLimit) || 0;
  SC_LIMIT = Number(c.summary?.scAvailableLimit) || 0;
  COMPANY_DEPOSITS = (c.companyDeposits || []).map((d: any) => ({
    bank: String(d.bank || '').replace('BIDV-TrSon', 'BIDV Trường Sơn'), code: String(d.depositCode), principal: Number(d.principal) || 0,
    rate: Number(d.interestRate) || 0, open: d.openDate, due: d.maturityDate, settle: Number(d.projectedSettlement) || 0, loans: (d.linkedLoanCodes || []).map(String),
  }));
  META.companyUpdatedAt = c.meta?.updatedAt || '';
}

function mapCards(c: any) {
  const n = (v: any) => (v == null || v === '' ? null : Number(v));
  CARDS = (c?.cards || []).filter((r: any) => r.active !== false).map((r: any) => ({
    code: String(r.code), name: r.name || 'Thẻ tín dụng', bank: r.bank || '', last4: r.cardLast4 ? String(r.cardLast4) : null, holder: r.holder || null,
    limit: Number(r.creditLimit) || 0, used: Number(r.outstanding) || 0, rate: n(r.interestRate),
    issue: r.issueDate || null, expiry: r.expiryDate || null, statementDay: n(r.statementDay), dueDay: n(r.dueDay),
    collateral: r.collateral ? { type: r.collateral.type || 'Ký quỹ', account: r.collateral.account || '', amount: Number(r.collateral.amount) || 0 } : null,
    contract: r.contractUrl || null, note: r.notes || '',
  }));
}

function mapPersonal(p: any) {
  PERSONAL_DEPOSITS = (p.personalDeposits || []).map((r: any) => ({
    owner: r.owner, bank: r.bank, code: String(r.certificateNumber || r.depositCode), type: r.depositType,
    principal: Number(r.principal) || 0, rate: r.interestRate ?? null, open: r.openDate ?? null, due: r.maturityDate ?? null,
    pledged: !!r.pledged, loans: (r.linkedLoanCodes || []).map(String),
    // CCTG đã rút một phần: "số tiền trên sổ" vẫn là số ban đầu nên cột dự thu của sheet bị lớn; dùng gốc còn lại + lãi dự thu
    settle: Number(r.amountOnCertificate) > Number(r.principal) && Number(r.accruedInterest) > 0
      ? Number(r.principal) + Number(r.accruedInterest) : Number(r.projectedSettlement) || 0,
  }));
  PERSONAL_LOANS = (p.personalLoans || []).filter((l: any) => Number(l.principalOutstanding) > 0).map((l: any) => ({
    borrower: l.borrower, bank: l.bank, code: String(l.loanCode), principal: Number(l.principalOutstanding) || 0, rate: l.interestRate ?? null,
    disb: l.disbursementDate ?? null, due: l.maturityDate ?? null, interest: Number(l.interestPayable) || 0,
    collateral: (l.collateralDepositCodes || []).map(String), terms: /%/.test(l.interestPayoutType || '') ? l.interestPayoutType : '', notes: l.notes || '',
  }));
  OUTSIDE_INVESTMENTS = (p.outsideInvestments || []).map((i: any) => ({
    group: i.group, label: i.label, bank: i.bank, owner: i.owner, amount: Number(i.amount) || 0, date: i.date ?? null, source: i.source ?? null, notes: i.notes || '',
  }));
  META.personalUpdatedAt = p.meta?.updatedAt || '';
}

function mapRates(h: any) {
  const weeks: any[] = [];
  Object.entries(h?.months || {}).sort(([a], [b]) => a.localeCompare(b)).forEach(([mk, m]: [string, any]) => {
    Object.entries(m.weeks || {}).sort(([a], [b]) => Number(a) - Number(b)).forEach(([wk, w]: [string, any]) => {
      if (!w.available) return;
      weeks.push({
        key: `${mk}-W${wk}`, month: mk, week: Number(wk), label: `T${Number(mk.slice(5))}/${mk.slice(0, 4)} · Tuần ${wk}`,
        updatedAt: w.updatedAt || '', note: w.summary?.note || '',
        medium: (w.mediumTerm?.items || []).map((i: any) => ({ name: i.name, r: i.rates || {}, corp: i.corpBorrowRate ?? null, strategy: i.strategy, comment: i.comment,
          pledge: i.personalPledgeLoan ? { spread: i.personalPledgeLoan.loanRateSpread, ltv: i.personalPledgeLoan.loanToValueRatio, r: i.personalPledgeLoan.loanRates || {} } : null })),
        short: (w.shortTerm?.items || []).map((i: any) => ({ name: i.name, r: i.rates || {}, min: i.minAmount, strategy: i.strategy })),
        ultra: (w.underOneMonth?.items || []).map((i: any) => ({ name: i.name, r: i.rates || {}, strategy: i.strategy, roll: i.rollable })),
      });
    });
  });
  RATE_WEEKS = weeks;
  META.ratesUpdatedAt = h?.meta?.updatedAt || '';
}

function mapCrypto(c: any, hist: any) {
  if (!c) return;
  CRYPTO_PRICES = c.prices || {};
  CRYPTO_TOKENS = (c.tokens || []).map((t: any) => ({ k: t.k, v: Number(t.usd) || 0, qty: Number(t.qty) || 0, c: TOKEN_COLORS[t.k] || 'hsl(var(--c6))' }));
  WALLETS = (c.wallets || []).map((w: any) => ({ grp: w.group, name: w.name, ent: w.entity, chain: w.chain, type: w.type, addr: w.address,
    st: Number(w.stable) || 0, btc: Number(w.btc) || 0, eth: Number(w.eth) || 0, oth: Number(w.other) || 0, tot: Number(w.total) || 0 }));
  CRYPTO_TOTAL = WALLETS.reduce((a, w) => a + w.tot, 0);
  CRYPTO_HISTORY = hist?.days || [];
  META.cryptoUpdatedAt = c.meta?.updatedAt || '';
  META.cryptoPriceDate = c.meta?.priceDate || '';
}

function eventsFromApproval(a: any): TLEvent[] {
  const fmt = (iso: string) => { const d = new Date(iso); return isNaN(d.getTime()) ? iso : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const ev: TLEvent[] = [];
  const hist = Array.isArray(a.history) && a.history.length ? a.history : [
    ...(a.submittedAt ? [{ at: a.submittedAt, status: 'pending_cfo_review', version: a.version }] : []),
    ...(a.reviewedAt || a.approvedAt ? [{ at: a.reviewedAt || a.approvedAt, status: a.status, version: a.version, comment: a.reviewComment }] : []),
  ];
  hist.forEach((h: any) => {
    if (h.status === 'pending_cfo_review') ev.push({ at: fmt(h.at), kind: 'submit', text: `Trình CFO ${h.version || ''}`.trim() });
    // Nội dung phản hồi CFO ghi trên trang phản hồi (Apps Script lưu vào history[].comment)
    else if (h.status === 'approved') ev.push({ at: fmt(h.at), kind: 'approve', text: `CFO duyệt ${h.version || ''}`.trim(), note: h.comment || undefined });
    else if (h.status === 'revision_requested') ev.push({ at: fmt(h.at), kind: 'revise', text: `CFO yêu cầu chỉnh sửa ${h.version || ''}`.trim(), note: h.comment || undefined });
  });
  return ev;
}

/* Nhập liệu mặc định cho tháng mới do người lập bấm tạo: đầu kỳ theo dữ liệu hiện tại, định kỳ kế thừa tháng trước */
export function defaultInputs(key: string, prev: PlanInputs | undefined): PlanInputs {
  const liquid = PERSONAL_DEPOSITS.filter(d => !d.due).reduce((a, d) => a + d.principal, 0);
  const od = LOANS.filter(l => l.group.startsWith('bidv-od')).reduce((a, l) => a + (l.limit || 0), 0);
  return {
    month: key, version: 'Draft 1',
    opening: { vihali: od, personal: liquid, vihaliNote: 'Theo HM thấu chi trên dữ liệu hiện tại', personalNote: 'Theo số dư tài khoản không kỳ hạn hiện tại' },
    carry: [], adhoc: [],
    recurring: (prev?.recurring || []).map(r => ({ ...r, startMonth: undefined })),
  };
}

const archiveCache: Record<string, Promise<ArchivePlan | null>> = {};
export function loadArchive(month: string, kind: 'company' | 'personal') {
  const k = `${month}-${kind}`;
  if (!archiveCache[k]) archiveCache[k] = getJson<ArchivePlan>(`${D}monthly-plans/archive/${k}.json`, true);
  return archiveCache[k];
}

export async function loadAll() {
  const sv = await getJson<any>(D + 'site-version.json', true);
  META.siteVersion = sv?.version || String(Date.now());
  bust = `?v=${encodeURIComponent(META.siteVersion)}`;

  const [company, personal, history, crypto, cryptoHist, links, live, plansIndex, balance, cards, actuals] = await Promise.all([
    getJson<any>(D + 'company-loans-current.json'),
    getJson<any>(D + 'personal-treasury-current.json'),
    getJson<any>(D + 'history.json'),
    getJson<any>(D + 'crypto-current.json', true),
    getJson<any>(D + 'crypto-history.json', true),
    getJson<any>(D + 'contract-links.json', true),
    getScriptGlobal(D + 'monthly-plans/live-index.js', 'MONTHLY_PLANS_LIVE_DATA'),
    getJson<any>(D + 'monthly-plans/inputs/index.json', true),
    getJson<Balance>(D + 'balance-current.json', true),
    getJson<any>(D + 'credit-cards.json', true),
    getJson<any>(D + 'plan-actuals.json', true),
  ]);
  BALANCE = balance;
  PLAN_ACTUALS = actuals?.months || {};
  ACTUALS_AT = actuals?.generatedAt || '';
  mapCompany(company); mapCards(cards); mapPersonal(personal); mapRates(history); mapCrypto(crypto, cryptoHist);
  CONTRACT_LINKS = links?.links || {};
  CONTRACT_DEFAULTS = links?.defaults || {};

  // Tháng kế hoạch: chỉ các tháng đã có file nhập liệu (người lập tự bấm lập tháng mới) + các tháng cũ trong live-index.
  // Không tự sinh tháng kế tiếp, để kế hoạch đang chờ duyệt không bị chuyển sang chế độ chỉ xem khi sang tháng.
  const inputMonths: string[] = Array.from(new Set<string>(plansIndex?.months || [])).sort().reverse();
  const loaded = await Promise.all(inputMonths.map(k => getJson<PlanInputs>(`${D}monthly-plans/inputs/${k}.json`, true)));
  const inputs: Record<string, PlanInputs> = {};
  [...inputMonths].reverse().forEach((k) => {
    const i = inputMonths.indexOf(k);
    const prevKey = Object.keys(inputs).sort().pop();
    inputs[k] = loaded[i] || defaultInputs(k, prevKey ? inputs[prevKey] : undefined);
  });
  PLAN_INPUTS = inputs;

  const archiveIdx = await getJson<any>(D + 'monthly-plans/archive/index.json', true);
  const period = (k: string) => { const p = monthPeriod(k); return { from: p.from, to: p.to, label: p.label }; };
  const archiveMonths: string[] = Array.from(new Set<string>([...(archiveIdx?.months || []), ...((live?.availableMonths || []).map((m: any) => m.key))]));
  const monthMap = new Map<string, PlanMonth>();
  archiveMonths.forEach(k => monthMap.set(k, { key: k, ...period(k), live: false, mode: 'archive' }));
  inputMonths.forEach(k => {
    monthMap.set(k, { key: k, ...period(k), live: true, mode: 'live' }); // chốt lại sau khi đọc trạng thái duyệt
  });
  PLAN_MONTHS = [...monthMap.values()].sort((a, b) => b.key.localeCompare(a.key));

  PLAN_HIGHLIGHTS = {};
  Object.entries(live?.months || {}).forEach(([k, m]: [string, any]) => {
    PLAN_HIGHLIGHTS[k] = {
      vihali: (m.company?.highlights || []).map((h: any) => [h.label, h.value]),
      personal: (m.personal?.highlights || []).map((h: any) => [h.label, h.value]),
    };
  });

  const approvals: Record<string, Record<Entity, PlanApproval>> = {};
  await Promise.all(PLAN_MONTHS.map(async (m) => {
    const [co, pe] = await Promise.all([
      getJson<any>(`${D}monthly-plans/approvals/${m.key}-company.json`, true),
      getJson<any>(`${D}monthly-plans/approvals/${m.key}-personal.json`, true),
    ]);
    const version = inputs[m.key]?.version || live?.months?.[m.key]?.company?.version || 'Draft 1';
    const build = (a: any): PlanApproval => {
      const draftEv: TLEvent = { at: inputs[m.key]?.updatedAt ? fmtStamp(inputs[m.key].updatedAt!) : '', kind: 'draft', text: `Lập ${version}` };
      if (!a) return { version, status: 'draft', events: [draftEv] };
      const events = eventsFromApproval(a);
      // Bản nháp mới sau khi CFO trả về: trạng thái quay lại "chưa trình"
      if (inputs[m.key] && a.version && a.version !== version) return { version, status: 'draft', events: [...events, draftEv] };
      return { version: a.version || version, status: a.status || 'draft', events: events.length ? events : [draftEv] };
    };
    approvals[m.key] = { vihali: build(co), personal: build(pe) };
  }));
  APPROVALS = approvals;

  // Tháng có nhập liệu còn mở (sửa, trình CFO được) khi chưa hết kỳ hoặc CFO chưa duyệt đủ Vihali + Cá nhân;
  // đã hết kỳ và duyệt đủ thì xem bản đã lưu.
  const today = todayIso();
  PLAN_MONTHS = PLAN_MONTHS.map(m => {
    if (!inputs[m.key]) return m;
    const a = approvals[m.key];
    const done = a?.vihali.status === 'approved' && a?.personal.status === 'approved';
    if (m.to >= today || !done) return { ...m, live: true, mode: 'live' };
    const mode: PlanMode = inputs[m.key].snapshot ? 'snapshot' : (archiveMonths.includes(m.key) ? 'archive' : 'snapshot');
    return { ...m, live: false, mode };
  });
}

export const CFO_APPROVAL_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbyMyXnoXOj4PJ7f5w4fPaXzbt4DpsRfA6mxIWEFV3LeYCKUO0aWle-W20CZxzEjvMhWyA/exec';
export const EDITOR_CODE = '1993';

export async function postToAppsScript(payload: unknown): Promise<{ ok: boolean; error?: string; opaque?: boolean }> {
  if (PREVIEW) return { ok: false, error: 'Bản mẫu chỉ để xem, không lưu dữ liệu' };
  const body = JSON.stringify(payload);
  try {
    const res = await fetch(CFO_APPROVAL_WEB_APP_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, redirect: 'follow' });
    const json = await res.json();
    return json.ok ? { ok: true } : { ok: false, error: json.error || 'Apps Script báo lỗi' };
  } catch {
    // Yêu cầu vẫn tới Apps Script nhưng trình duyệt không cho đọc phản hồi; không gửi lại để tránh trình CFO hai lần.
    return { ok: true, opaque: true };
  }
}
