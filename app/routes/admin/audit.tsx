// P35 : journal d'audit en ajout seul, empreintes chaînées, contrôle d'intégrité et export
import { useTr } from '~/lib/i18n';
import { Link, useLoaderData, Form, useActionData } from 'react-router';
import { Lock, Download, ShieldCheck, ShieldAlert } from 'lucide-react';
import { apiOrThrow } from '~/lib/api.server';
import { Toolbar, Alert } from '~/components/ui';

export const handle = { title: 'Journal D’Audit' };
export const loader = ({ request }: any) => apiOrThrow(request, '/admin/audit');
export const action = ({ request }: any) => apiOrThrow(request, '/admin/audit/verify');
const ROLE: Record<string, string> = { admin: 'Administrateur', moderator: 'Modérateur', finance: 'Finance', support: 'Support', member: 'Membre' };
const tone = (a: string) => a.includes('removed') || a.includes('cut') || a.includes('suspend') ? 'bg-errf text-err' : a.includes('refund') || a.includes('payment') ? 'bg-warnf text-warn' : a.includes('approved') || a.includes('paid') ? 'bg-turquoise-50 text-ok' : 'bg-indigo-50 text-titre';

export default function Audit() {
  const { tr, dateFr, timeFr } = useTr();
  const { items } = useLoaderData<typeof loader>();
  const v = useActionData<typeof action>() as any;
  return (
    <>
      <Toolbar>
        <div className="flex gap-2">
          <Form method="post"><button className="btn-ghost btn-sm"><ShieldCheck className="size-3.5" />{tr('Vérifier L’Intégrité')}</button></Form>
          <Link reloadDocument to="/exports/audit.csv" className="btn-indigo btn-sm"><Download className="size-3.5" />{tr('Exporter Pour Contrôle')}</Link>
        </div>
      </Toolbar>
      <div className="card p-4 mb-4 flex gap-3 items-center bg-indigo-50 border-indigo-100 text-sm text-titre animate-fade-up"><Lock className="size-5 shrink-0" />{tr('Journal en ajout seul. Aucune ligne ne peut être modifiée ni supprimée, y compris par un administrateur. Chaque ligne porte une empreinte chaînée à la précédente.')}</div>
      {v && (v.broken === 0 ? <div className="mb-4"><Alert tone="success"><span className="inline-flex items-center gap-1"><ShieldCheck className="size-4" />{tr('Chaîne intacte : {total} lignes vérifiées.', { total: v.total })}</span></Alert></div>
        : <div className="mb-4"><Alert><span className="inline-flex items-center gap-1"><ShieldAlert className="size-4" />{tr('{broken} ligne(s) incohérente(s), à partir de la n° {first_broken}.', { broken: v.broken, first_broken: v.first_broken })}</span></Alert></div>)}
      <div className="card tbl-box" data-reveal="">
        <table className="tbl">
          <thead><tr><th>{tr('Horodatage')}</th><th>{tr('Auteur')}</th><th>{tr('Action')}</th><th>{tr('Objet')}</th><th>{tr('Empreinte')}</th></tr></thead>
          <tbody>
            {items.map((a: any) => (
              <tr key={a.id}><td data-label={tr('Horodatage')} className="whitespace-nowrap">{dateFr(a.created_at)} {timeFr(a.created_at)}</td>
                <td data-label={tr('Auteur')} className="whitespace-nowrap"><span>{a.actor_name}<span className="block text-xs text-muted">{tr(ROLE[a.actor_role]) || tr('Automatique')}</span></span></td>
                <td data-main=""><span className={`chip font-mono text-[12px] ${tone(a.action)}`}>{a.action}</span></td>
                <td data-label={tr('Objet')} className="font-mono text-xs"><span className="break-all">{a.target || '–'}</span></td><td data-label={tr('Empreinte')} className="font-mono text-xs text-muted">#{a.hash?.slice(0, 8)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
