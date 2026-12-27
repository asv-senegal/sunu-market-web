// P29 : vue d'ensemble de la plateforme
import { useTr } from '~/lib/i18n';
import { Form, Link, useLoaderData } from 'react-router';
import { api, apiOrThrow } from '~/lib/api.server';
import { REPORT_REASON } from '~/lib/format';
import { Wallet, BadgeCheck, CreditCard, ScanFace, Flag, Gift, Coins, Construction, Download, Trash2 } from 'lucide-react';
import { Bars, Donut, Spark, Delta } from '~/components/charts';
import { CountUp, stagger } from '~/components/motion';

export const handle = { title: 'Tableau De Bord' };
export const loader = ({ request }: any) => apiOrThrow(request, '/admin/stats');
export async function action({ request }: any) {
  if ((await request.formData()).get('intent') === 'provisoires') await api(request, '/admin/provisoires/supprimer', { method: 'POST' });
  return null;
}
const SRC: Record<string, [string, string]> = { subscription: ['Abonnements', 'var(--color-serie)'], featured: ['Mise En Avant', 'var(--color-accent)'], campaign: ['Campagnes', 'var(--color-ok)'], ad: ['Publicité', 'var(--color-star)'], credits: ['Commissions Tsena IA', 'var(--color-muted)'] };

// Montant lisible : en millions à partir de 1 M FCFA, sinon le montant exact (2 500 FCFA, et non « 0,00 M »)
const montant = (v: number, loc: string, devise: string) => {
  const n = Number(v || 0);
  return n >= 1e6
    ? { value: (n / 1e6).toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), unit: `M ${devise}` }
    : { value: Math.round(n).toLocaleString(loc).replace(/\s/g, ' '), unit: devise };
};

export default function AdminDashboard() {
  const { tr, langue, nb, loc, devise, moisCourt, moisLong } = useTr();
  const money = (v: number) => montant(v, loc, devise);
  const { kpi: k, urgent, byCategory, signups, revenue } = useLoaderData<typeof loader>();
  const total = revenue.split.reduce((a: number, s: any) => a + s.amount, 0);
  const cats = [...byCategory].sort((a: any, b: any) => b.n - a.n).slice(0, 6);
  const cmax = Math.max(1, ...cats.map((c: any) => c.n));
  const pendingH = k.oldest_verification ? Math.round((Date.now() - new Date(k.oldest_verification).getTime()) / 36e5) : 0;
  const aiUp = k.ai_cost_prev ? Math.round(((k.ai_cost_week - k.ai_cost_prev) / k.ai_cost_prev) * 100) : null;
  const alerts = [
    urgent && { icon: Flag, tone: 'bg-errf text-err', t: tr('Signalement {ref}{retard}', { ref: urgent.ref, retard: k.late_reports ? tr(' en retard') : '' }), sub: tr('{reason}, {n} signalement{s} sur cet objet', { reason: tr(REPORT_REASON[urgent.reason]) || urgent.reason, n: urgent.n, s: urgent.n > 1 ? 's' : '' }), to: `/admin/signalements/${urgent.id}`, cta: tr('Traiter') },
    k.pending_verifications > 0 && { icon: ScanFace, tone: 'bg-orange-50 text-accent', t: tr('{pending_verifications} vérification{s} en attente', { pending_verifications: k.pending_verifications, s: k.pending_verifications > 1 ? 's' : '' }), sub: tr('Plus ancienne : {pendingH} h', { pendingH }), to: '/admin/verifications', cta: tr('Ouvrir') },
    k.pending_payments > 0 && { icon: Wallet, tone: 'bg-indigo-50 text-titre', t: tr('{pending_payments} paiement{s} à vérifier', { pending_payments: k.pending_payments, s: k.pending_payments > 1 ? 's' : '' }), sub: tr('Références déclarées par les commerçants'), to: '/admin/revenus?statut=pending', cta: tr('Vérifier') },
    k.trials_ending > 0 && { icon: Gift, tone: 'bg-warnf text-warn', t: tr('{trials_ending} essai{s} finissent cette semaine', { trials_ending: k.trials_ending, s: k.trials_ending > 1 ? 's' : '' }), sub: tr('Commerçants à relancer'), to: '/admin/annonces?vue=boutiques', cta: tr('Voir') },
    aiUp != null && aiUp > 15 && { icon: Coins, tone: 'bg-indigo-50 text-titre', t: tr('Coût API Tsena IA en hausse'), sub: tr('+{aiUp} % sur 7 jours, marge à surveiller', { aiUp }), to: '/admin/tsena-ia', cta: tr('Analyser') },
  ].filter(Boolean) as any[];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="animate-fade-up"><h2 className="font-display text-2xl md:text-[28px] font-semibold text-ink">{tr('Vue D’Ensemble')}</h2>
          <p className="text-[13px] text-muted">{tr('{mois}. Tsena Market encaisse uniquement ses services, jamais les ventes entre membres.', { mois: moisLong(new Date()).replace(/^./, (c) => c.toUpperCase()) })}</p></div>
        <Link reloadDocument to="/exports/rapport.csv" className="btn-indigo h-11 md:h-10"><Download className="size-4" />{tr('Exporter Le Rapport')}</Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        <Kpi i={0} to="/admin/revenus" icon={Wallet} tone="bg-orange-50 text-accent" label={tr('Revenus du mois')} value={<>{money(k.revenue_month).value}<span className="text-[13px] font-medium text-muted ml-1">{money(k.revenue_month).unit}</span></>} foot={<Delta now={k.revenue_month} before={k.revenue_prev} />} spark={revenue.months.map((m: any) => m.total)} />
        <Kpi i={1} icon={BadgeCheck} tone="bg-turquoise-50 text-ok" label={tr('Comptes vérifiés')} value={<CountUp value={k.verified_users} />} foot={<span className="chip bg-turquoise-50 text-ok">↑ +{k.verified_30d}</span>} spark={signups.map((x: any) => x.n)} />
        <Kpi i={2} icon={CreditCard} tone="bg-indigo-50 text-titre" label={tr('Abonnés actifs')} value={<CountUp value={k.paying_shops} />} foot={<span className="text-[12px] text-muted">{tr('{trial_shops} en essai de 14 jours', { trial_shops: k.trial_shops })}</span>} />
        <Kpi i={3} to="/admin/verifications" icon={ScanFace} tone="bg-warnf text-warn" label={tr('Vérifications en attente')} value={<CountUp value={k.pending_verifications} />} foot={<span className="text-[12px] text-muted">{k.pending_verifications ? tr('plus ancienne : {pendingH} h', { pendingH }) : tr('File vide')}</span>} />
        <Kpi i={4} to="/admin/signalements" icon={Flag} tone="bg-errf text-err" label={tr('Signalements ouverts')} value={<CountUp value={k.open_reports} />} foot={<span className="text-[12px] text-muted">{k.late_reports ? tr('{late_reports} en retard', { late_reports: k.late_reports }) : tr('Aucun retard')}</span>} />
      </div>
      {k.provisional_shops > 0 && (
        <details className="card p-4 bg-warnf text-warn text-sm"><summary className="flex flex-wrap items-center gap-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden"><Construction className="size-5" /><b className="flex-1 min-w-[200px]">{tr('{n} boutiques provisoires en ligne, hors statistiques', { n: k.provisional_shops })}</b><span className="btn-ghost btn-sm">{tr('Tout Retirer')}</span></summary>
          <Form method="post" className="mt-3 flex flex-wrap items-center gap-3"><p className="flex-1 min-w-[220px]">{tr('Leurs comptes, annonces et campagnes seront supprimés définitivement. Les vraies boutiques ne changent pas.')}</p><button name="intent" value="provisoires" className="btn bg-err text-white dark:text-[#161C3A]"><Trash2 className="size-4" />{tr('Supprimer Les Boutiques Provisoires')}</button></Form></details>
      )}
      <div className="grid xl:grid-cols-[1.5fr_1fr] gap-4">
        <div className="card p-5" data-reveal="">
          <div className="flex justify-between items-baseline mb-4"><h3 className="font-display font-semibold text-ink">{tr('Revenus De La Plateforme')}</h3><span className="text-xs text-muted">{tr('en {devise}, 6 derniers mois', { devise })}</span></div>
          <Bars values={revenue.months.map((m: any) => m.total)} labels={revenue.months.map((m: any) => moisCourt(m.month))} label={tr('Revenus de la plateforme sur 6 mois')} height={200} />
        </div>
        <div className="card p-5" data-reveal="right">
          <div className="flex justify-between items-center mb-2"><h3 className="font-display font-semibold text-ink">{tr('Alertes Prioritaires')}</h3><span className="chip bg-errf text-err">{alerts.length}</span></div>
          {alerts.length ? (
            <ul className="divide-y divide-line">
              {alerts.map((x, i) => (
                <li key={i} className="flex items-center gap-3 py-3">
                  <span className={`size-9 rounded-xl flex items-center justify-center shrink-0 ${x.tone}`}><x.icon className="size-[18px]" /></span>
                  <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-ink">{x.t}</p><p className="text-[12px] text-muted">{x.sub}</p></div>
                  <Link prefetch="intent" to={x.to} className="btn-ghost btn-sm">{x.cta}</Link>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted py-6 text-center">{tr('Rien d’urgent. Bonne journée !')}</p>}
        </div>
      </div>
      <div className="grid xl:grid-cols-[1fr_1.25fr] gap-4">
        <div className="card p-5" data-reveal="">
          <h3 className="font-display font-semibold text-ink mb-4">{tr('Répartition Des Revenus')}</h3>
          <div className="flex flex-wrap items-center gap-6">
            <Donut parts={revenue.split.map((s: any) => ({ value: s.amount, color: SRC[s.purpose][1], label: tr(SRC[s.purpose][0]) }))} center={revenue.split.length} sub={tr('sources')} />
            <ul className="flex-1 min-w-[180px] space-y-2 text-[13px]">
              {Object.entries(SRC).map(([key, [l, c]]) => {
                const v = revenue.split.find((s: any) => s.purpose === key)?.amount || 0;
                return <li key={key} className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: c }} />{tr(l)}<b className="ml-auto">{total ? Math.round((v / total) * 100) : 0} %</b></li>;
              })}
            </ul>
          </div>
        </div>
        <div className="card p-5" data-reveal="right">
          <h3 className="font-display font-semibold text-ink mb-4">{tr('Annonces Publiées Par Catégorie')}</h3>
          <ul className="space-y-2.5">
            {cats.map((c: any, i: number) => (
              <li key={c.name} className="grid grid-cols-[130px_1fr_40px] items-center gap-3 text-[13px]">
                <span className="truncate text-ink-2">{langue === 'en' ? c.name_en : c.name}</span>
                <span className="h-2 rounded-full bg-sable-2 overflow-hidden"><span className="block h-full bg-orange rounded-full bar-x" style={{ width: `${(c.n / cmax) * 100}%`, animationDelay: `${i * 60}ms` }} /></span>
                <b className="text-right">{nb(c.n)}</b>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, tone, label, value, foot, spark, to, i }: any) {
  const inner = (
    <>
      <p className="text-[13px] text-muted flex items-center gap-2"><span className={`size-8 rounded flex items-center justify-center shrink-0 ${tone}`}><Icon className="size-4" /></span><span className="leading-tight">{label}</span></p>
      <p className="font-display text-[28px] font-semibold text-ink mt-3 leading-none">{value}</p>
      <div className="flex items-end justify-between gap-2 mt-3 min-h-7">{foot}{spark && <Spark values={spark} w={70} />}</div>
    </>
  );
  return to ? <Link prefetch="intent" to={to} className="card p-4 hover:-translate-y-0.5 transition-transform" {...stagger(i, 50)}>{inner}</Link> : <div className="card p-4" {...stagger(i, 50)}>{inner}</div>;
}
