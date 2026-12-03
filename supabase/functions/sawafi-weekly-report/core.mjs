// منطق التقرير الأسبوعي — دوال نقية (من غير Deno ولا شبكة) علشان تتختبر في Node.
export const TZ = 'Africa/Cairo';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n, d = 0) => (n == null || !isFinite(n)) ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export function cairo(date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short' })
    .formatToParts(date).map(x => [x.type, x.value]));
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  return { y: +p.year, m: +p.month, d: +p.day, hh: +p.hour, mm: +p.minute, wd, ymd: `${p.year}-${p.month}-${p.day}` };
}
/** الـ cron بيصحّي الدالة الساعتين 17 و18 UTC؛ نبعت بس لو الساعة في القاهرة = hour واليوم = dow (الخميس=4). */
export function isSendTime(now, { dow = 4, hour = 20 } = {}) { const c = cairo(now); return c.wd === dow && c.hh === hour; }
export function weekKey(now) { return cairo(now).ymd; }
export const WEEK_MS = 7 * 24 * 3600 * 1000;
export function windowOf(now) { return { since: now.getTime() - WEEK_MS, until: now.getTime() }; }
export function fmtDate(ms) { const c = cairo(new Date(ms)); return `${String(c.d).padStart(2, '0')}/${String(c.m).padStart(2, '0')}/${c.y}`; }
export function fmtDT(ms) { const c = cairo(new Date(ms)); return `${fmtDate(ms)} ${String(c.hh).padStart(2, '0')}:${String(c.mm).padStart(2, '0')}`; }

export function rowOf(r) {
  const s = r.sum && !r.sum.err ? r.sum : null;
  const lines = (s && s.lines) || [];
  const packs = [...new Set(lines.map(l => l.pk).filter(Boolean))];
  const vars = [...new Set(lines.map(l => l.v).filter(Boolean))];
  return {
    id: r.id, name: r.name || '(من غير اسم)', note: r.note || '', u: r.u, t: r.t,
    variety: (s && s.variety) || '', client: (s && s.client) || '', packs, vars,
    pal: s ? s.pal : null, nCont: s ? s.nCont : null, costTon: s ? s.costTon : null,
    profit: s ? s.profit : null, R: s ? s.R : null, base: s ? s.base : '', T: s ? s.T : null, ok: !!s,
  };
}
export function pickWeek(reports, since) {
  return (reports || []).filter(r => !r.deleted && r.u >= since).map(rowOf).sort((a, b) => b.u - a.u);
}
export function summary(rows) {
  const w = rows.filter(r => r.ok);
  const best = w.filter(r => r.profit != null).sort((a, b) => b.profit - a.profit)[0] || null;
  const cheap = w.filter(r => r.costTon != null).sort((a, b) => a.costTon - b.costTon)[0] || null;
  return { n: rows.length, best, cheap, totalCont: w.reduce((a, r) => a + (+r.nCont || 0), 0) };
}

export function buildEmail({ reports, now, appUrl = 'https://sawafi.onrender.com/reports.html' }) {
  const { since, until } = windowOf(now);
  const rows = pickWeek(reports, since), S = summary(rows);
  const range = `${fmtDate(since)} – ${fmtDate(until)}`;
  const subject = rows.length ? `تقارير الأسبوع (${range}) — ${rows.length} تقرير` : `تقارير الأسبوع (${range}) — مفيش تقارير جديدة`;
  const dec = r => r.R == null ? '—' : `اشتري الخام لحد ${nf(r.R, 2)} ج/كجم (${r.base === 'براد' ? 'براد' : 'حاوية'})`;
  const card = r => `<tr><td style="padding:0 0 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff;border:1px solid #e3e8e4;border-radius:10px"><tr><td style="padding:14px 16px">
<div style="font-size:16px;font-weight:700;color:#14391f">${esc(r.name)}</div>
<div style="font-size:12px;color:#6b7a70;margin:2px 0 10px">${esc(r.variety)}${r.client ? ' · ' + esc(r.client) : ''} · آخر تعديل ${fmtDT(r.u)}</div>
${r.ok ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;color:#222">
<tr><td style="padding:3px 0;color:#6b7a70">الصنف · التعبئة</td><td style="padding:3px 0;font-weight:600">${esc(r.vars.join('، ') || r.variety || '—')} · ${esc(r.packs.join('، ') || '—')}</td></tr>
<tr><td style="padding:3px 0;color:#6b7a70">الحاويات · الباليت</td><td style="padding:3px 0;font-weight:600">${nf(r.nCont)} حاوية · ${nf(r.pal)} باليت</td></tr>
<tr><td style="padding:3px 0;color:#6b7a70">تكلفة الطن الصافي</td><td style="padding:3px 0;font-weight:600">${nf(r.costTon)} ج</td></tr>
<tr><td style="padding:3px 0;color:#6b7a70">ربح/خسارة الشحنة</td><td style="padding:3px 0;font-weight:700;color:${r.profit >= 0 ? '#1b7a3a' : '#b3261e'}">${r.profit >= 0 ? '+' : '−'}${nf(Math.abs(r.profit))} ج</td></tr>
<tr><td style="padding:3px 0;color:#6b7a70">القرار</td><td style="padding:3px 0;font-weight:600">${dec(r)}</td></tr></table>`
    : '<div style="color:#b3261e;font-size:13px">الملخص مش متاح للتقرير ده.</div>'}
${r.note ? `<div style="margin-top:8px;font-size:12px;color:#555;background:#f5f7f5;border-radius:6px;padding:6px 8px">${esc(r.note)}</div>` : ''}
</td></tr></table></td></tr>`;
  const kp = (a, b) => `<td align="center" style="padding:10px 6px;background:#eef4ef;border-radius:8px"><div style="font-size:11px;color:#6b7a70">${a}</div><div style="font-size:17px;font-weight:700;color:#14391f">${b}</div></td>`;
  const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;background:#f1f4f1;font-family:Tahoma,'Segoe UI',Arial,sans-serif;direction:rtl;text-align:right">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" dir="rtl"><tr><td align="center" style="padding:18px 10px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px" dir="rtl">
<tr><td style="background:#14391f;color:#fff;border-radius:12px 12px 0 0;padding:18px 18px">
<div style="font-size:12px;opacity:.8">العلا — الصوافي والتكاليف</div><div style="font-size:20px;font-weight:700;margin-top:2px">تقرير الأسبوع</div>
<div style="font-size:13px;opacity:.9;margin-top:4px">${range}</div></td></tr>
<tr><td style="background:#fff;padding:14px 18px;border:1px solid #e3e8e4;border-top:0">
${rows.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="6" style="border-spacing:6px"><tr>${kp('تقارير الأسبوع', nf(S.n))}${kp('إجمالي الحاويات', nf(S.totalCont))}</tr></table>
<div style="font-size:13px;color:#333;line-height:1.9;margin-top:6px">
${S.best ? `أعلى ربح: <b>${esc(S.best.name)}</b> (${S.best.profit >= 0 ? '+' : '−'}${nf(Math.abs(S.best.profit))} ج)<br>` : ''}
${S.cheap ? `أقل تكلفة طن: <b>${esc(S.cheap.name)}</b> (${nf(S.cheap.costTon)} ج)` : ''}</div>`
  : '<div style="font-size:14px;color:#333;padding:6px 0">مفيش تقارير اتحفظت أو اتعدّلت الأسبوع ده.</div>'}
</td></tr>
<tr><td style="padding:14px 0 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.map(card).join('')}</table></td></tr>
<tr><td align="center" style="padding:6px 0 4px"><a href="${esc(appUrl)}" style="display:inline-block;background:#1b7a3a;color:#fff;text-decoration:none;font-weight:700;font-size:14px;padding:10px 22px;border-radius:8px">افتح التقارير المحفوظة</a></td></tr>
<tr><td align="center" style="font-size:11px;color:#8a978e;padding:12px 6px">إيميل تلقائي كل خميس 8 مساءً بتوقيت القاهرة · الأرقام من آخر نسخة محفوظة لكل تقرير</td></tr>
</table></td></tr></table></body></html>`;
  const text = [`تقرير الأسبوع ${range}`, `عدد التقارير: ${rows.length}`, '',
    ...rows.map(r => r.ok ? `• ${r.name} — ${r.vars.join('، ') || r.variety} · ${r.packs.join('، ')} · ${nf(r.nCont)} حاوية · تكلفة الطن ${nf(r.costTon)} ج · ربح ${nf(r.profit)} ج · ${dec(r)}` : `• ${r.name} — الملخص مش متاح`), '', appUrl].join('\n');
  return { subject, html, text, count: rows.length };
}

export async function sendResend(fetchFn, { key, from, to, subject, html, text }) {
  const res = await fetchFn('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error('resend ' + res.status + ': ' + (j.message || j.name || 'failed'));
  return j.id || null;
}

const eqSafe = (a, b) => { a = String(a || ''); b = String(b || ''); if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

/** deps: {env, fetch, rpc(name,args), now()} — الـ index.ts بيركّبها. بيرجّع {status, body}. */
export async function handle({ headers, body }, deps) {
  const env = deps.env, now = deps.now();
  if (!env.CRON_SECRET || !eqSafe(headers['x-cron-secret'], env.CRON_SECRET)) return { status: 401, body: { error: 'unauthorized' } };
  const opt = { dow: +(env.SEND_DOW ?? 4), hour: +(env.SEND_HOUR ?? 20) };
  const force = body && body.force === true, dry = body && body.dry === true;
  if (!force && !isSendTime(now, opt)) return { status: 200, body: { skipped: 'not send time', cairo: cairo(now) } };
  const to = env.REPORT_TO, wk = weekKey(now), { since } = windowOf(now);
  const reports = await deps.rpc('sawafi_weekly', { p_since: since });
  const mail = buildEmail({ reports, now, appUrl: env.APP_URL || undefined });
  if (dry) return { status: 200, body: { dry: true, count: mail.count, subject: mail.subject, html: mail.html } };
  if (!to || !env.RESEND_API_KEY || !env.FROM_EMAIL) return { status: 500, body: { error: 'missing REPORT_TO / RESEND_API_KEY / FROM_EMAIL' } };
  if (!force) { const claimed = await deps.rpc('sawafi_mail_claim', { p_week: wk }); if (!claimed) return { status: 200, body: { skipped: 'already sent this week', week: wk } }; }
  try {
    const id = await sendResend(deps.fetch, { key: env.RESEND_API_KEY, from: env.FROM_EMAIL, to, subject: mail.subject, html: mail.html, text: mail.text });
    if (!force) await deps.rpc('sawafi_mail_done', { p_week: wk, p_n: mail.count, p_to: to, p_provider_id: id });
    return { status: 200, body: { sent: true, count: mail.count, week: wk, id } };
  } catch (e) {
    if (!force) await deps.rpc('sawafi_mail_release', { p_week: wk });
    return { status: 502, body: { error: String(e.message || e) } };
  }
}
