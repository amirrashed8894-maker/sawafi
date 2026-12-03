-- Tightens grants on sawafi_* RPCs already created. Touches only those functions (no other schemas/objects).
-- Needed because Supabase default privileges grant EXECUTE on new public functions to anon/authenticated.
revoke all on function public.sawafi_put(text,jsonb), public.sawafi_list(text,timestamptz,text,int), public.sawafi_purge(text),
  public.sawafi_weekly(bigint), public.sawafi_mail_claim(text), public.sawafi_mail_done(text,int,text,text), public.sawafi_mail_release(text)
  from public, anon, authenticated;
grant execute on function public.sawafi_put(text,jsonb), public.sawafi_list(text,timestamptz,text,int), public.sawafi_purge(text) to anon, authenticated;
grant execute on function public.sawafi_weekly(bigint), public.sawafi_mail_claim(text), public.sawafi_mail_done(text,int,text,text), public.sawafi_mail_release(text) to service_role;
