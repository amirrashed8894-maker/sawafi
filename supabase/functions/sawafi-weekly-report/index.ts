// Supabase Edge Function: sawafi-weekly-report — بتتنده من pg_cron (pg_net) والمصادقة بسر الـ cron.
// الأسرار بتتضبط في Supabase (Edge Function secrets): CRON_SECRET, RESEND_API_KEY, FROM_EMAIL, REPORT_TO
// SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY بيتحقنوا تلقائيًا من Supabase. ما فيش أي سر في الريبو.
import { handle } from './core.mjs';

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });
  const url = Deno.env.get('SUPABASE_URL')!, srk = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const env = Object.fromEntries(['CRON_SECRET', 'RESEND_API_KEY', 'FROM_EMAIL', 'REPORT_TO', 'SEND_DOW', 'SEND_HOUR', 'APP_URL'].map(k => [k, Deno.env.get(k)]));
  const rpc = async (name: string, args: unknown) => {
    const r = await fetch(`${url}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey: srk, Authorization: `Bearer ${srk}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
    if (!r.ok) throw new Error(`rpc ${name} ${r.status}`);
    return r.json();
  };
  let body: any = {}; try { body = await req.json(); } catch (_) { /* empty */ }
  const out = await handle({ headers: { 'x-cron-secret': req.headers.get('x-cron-secret') || '' }, body }, { env, fetch, rpc, now: () => new Date() });
  return new Response(JSON.stringify(out.body), { status: out.status, headers: { 'Content-Type': 'application/json' } });
});
