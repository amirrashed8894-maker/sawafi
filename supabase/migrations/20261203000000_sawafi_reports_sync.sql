-- الصوافي — مزامنة التقارير المحفوظة + التقرير الأسبوعي (v2.9.7)
-- اتطبّق 2026-12-03 على strawberry-erp (tbajxvopdpprnwlsilkh) في schema sawafi فقط. Edge Function والـ cron لسه مستنيين Resend.
-- الأمان: الجداول في schema خاص (sawafi) من غير أي policy للـ anon/authenticated = ممنوع قراءة/كتابة مباشرة.
-- الوصول الوحيد من التطبيق = دوال RPC بتاخد «رمز المزامنة» (256 بت عشوائي، بيتخزّن في الجهاز) وبتخزّن/تقارن hash منه بس.

create schema if not exists sawafi;
revoke all on schema sawafi from public, anon, authenticated;

create table if not exists sawafi.reports (
  owner      text        not null,                 -- sha256(رمز المزامنة) hex
  id         text        not null,                 -- نفس id التقرير على الجهاز
  name       text        not null default '',
  note       text        not null default '',
  t          bigint      not null default 0,       -- وقت الإنشاء (ms)
  u          bigint      not null default 0,       -- وقت آخر تعديل (ms) — الأحدث يكسب
  ver        text,
  data       jsonb       not null default '{}'::jsonb,   -- لقطة بيانات الأقسام (نصوص JSON زي ما هي)
  sum        jsonb,                                       -- ملخص الأرقام وقت الحفظ
  deleted    boolean     not null default false,   -- «شاهد حذف» عشان الحذف يوصل للأجهزة التانية
  server_at  timestamptz not null default clock_timestamp(),
  primary key (owner, id),
  constraint sawafi_reports_size check (octet_length(data::text) < 1500000)
);
create index if not exists sawafi_reports_owner_cursor on sawafi.reports (owner, server_at, id);
create index if not exists sawafi_reports_u on sawafi.reports (u);
alter table sawafi.reports enable row level security;      -- من غير policies = deny

create table if not exists sawafi.mail_log (
  week     text primary key,                       -- تاريخ الخميس (القاهرة) YYYY-MM-DD
  claimed  timestamptz not null default now(),
  sent_at  timestamptz,
  n        int,
  to_email text,
  provider_id text
);
alter table sawafi.mail_log enable row level security;

-- ===== دوال التطبيق (anon): بتتحقق من الرمز وتشتغل على صفوف صاحب الرمز بس =====
create or replace function public.sawafi_put(p_token text, p_reports jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_owner text; r jsonb; n int := 0;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception 'bad_token' using errcode='28000'; end if;
  if jsonb_typeof(p_reports) <> 'array' or jsonb_array_length(p_reports) > 50 then raise exception 'bad_payload' using errcode='22023'; end if;
  v_owner := encode(sha256(convert_to(p_token,'UTF8')),'hex');
  for r in select * from jsonb_array_elements(p_reports) loop
    if coalesce(r->>'id','') = '' or length(r->>'id') > 64 then raise exception 'bad_id' using errcode='22023'; end if;
    insert into sawafi.reports as x (owner,id,name,note,t,u,ver,data,sum,deleted,server_at)
    values (v_owner, r->>'id', left(coalesce(r->>'name',''),300), left(coalesce(r->>'note',''),2000),
            coalesce((r->>'t')::bigint,0), coalesce((r->>'u')::bigint,0), left(r->>'ver',20),
            case when coalesce((r->>'deleted')::boolean,false) then '{}'::jsonb else coalesce(r->'data','{}'::jsonb) end,
            case when coalesce((r->>'deleted')::boolean,false) then null else r->'sum' end,
            coalesce((r->>'deleted')::boolean,false), clock_timestamp())
    on conflict (owner,id) do update
      set name=excluded.name, note=excluded.note, t=excluded.t, u=excluded.u, ver=excluded.ver,
          data=excluded.data, sum=excluded.sum, deleted=excluded.deleted, server_at=clock_timestamp()
      where excluded.u >= x.u;
    n := n + 1;
  end loop;
  return jsonb_build_object('ok', n);
end $$;

create or replace function public.sawafi_list(p_token text, p_since_at timestamptz default null, p_since_id text default '', p_limit int default 100)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_owner text; v jsonb;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception 'bad_token' using errcode='28000'; end if;
  v_owner := encode(sha256(convert_to(p_token,'UTF8')),'hex');
  select coalesce(jsonb_agg(to_jsonb(q) order by q.server_at, q.id),'[]'::jsonb) into v from (
    select id,name,note,t,u,ver,data,sum,deleted,server_at from sawafi.reports
    where owner = v_owner and (p_since_at is null or (server_at, id) > (p_since_at, coalesce(p_since_id,'')))
    order by server_at, id limit greatest(1, least(coalesce(p_limit,100), 100))) q;
  return v;
end $$;

-- حذف نهائي لكل بيانات رمز (لو الرمز اتسرّب وعايز تغيّره)
create or replace function public.sawafi_purge(p_token text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_owner text; n int;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then raise exception 'bad_token' using errcode='28000'; end if;
  v_owner := encode(sha256(convert_to(p_token,'UTF8')),'hex');
  delete from sawafi.reports where owner = v_owner; get diagnostics n = row_count;
  return jsonb_build_object('deleted', n);
end $$;

-- ===== دوال التقرير الأسبوعي (service_role بس — الـ Edge Function) =====
create or replace function public.sawafi_weekly(p_since bigint)
returns jsonb language sql security definer set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(q) order by q.u desc),'[]'::jsonb) from (
    select id,name,note,t,u,ver,sum from sawafi.reports where deleted = false and u >= p_since order by u desc limit 500) q
$$;
create or replace function public.sawafi_mail_claim(p_week text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare k int;
begin
  insert into sawafi.mail_log(week) values (p_week) on conflict (week) do nothing; get diagnostics k = row_count;
  return k = 1;
end $$;
create or replace function public.sawafi_mail_done(p_week text, p_n int, p_to text, p_provider_id text)
returns void language sql security definer set search_path = '' as $$
  update sawafi.mail_log set sent_at = now(), n = p_n, to_email = p_to, provider_id = p_provider_id where week = p_week
$$;
create or replace function public.sawafi_mail_release(p_week text)
returns void language sql security definer set search_path = '' as $$
  delete from sawafi.mail_log where week = p_week and sent_at is null
$$;

-- REVOKE من public و anon و authenticated: في Supabase في default privileges بتعطي EXECUTE للدوال الجديدة في public للأدوار دي،
-- فـ REVOKE FROM public لوحده ما بيشيلش المنح الصريحة. دوال الأسبوع/الإيميل تفضل service_role بس.
revoke all on function public.sawafi_put(text,jsonb), public.sawafi_list(text,timestamptz,text,int), public.sawafi_purge(text),
  public.sawafi_weekly(bigint), public.sawafi_mail_claim(text), public.sawafi_mail_done(text,int,text,text), public.sawafi_mail_release(text)
  from public, anon, authenticated;
grant execute on function public.sawafi_put(text,jsonb), public.sawafi_list(text,timestamptz,text,int), public.sawafi_purge(text) to anon, authenticated;
grant execute on function public.sawafi_weekly(bigint), public.sawafi_mail_claim(text), public.sawafi_mail_done(text,int,text,text), public.sawafi_mail_release(text) to service_role;
