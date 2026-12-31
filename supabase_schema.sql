-- Klear Full Production v21 — run once in Supabase SQL Editor.
-- Safe to re-run: tables/indexes use IF NOT EXISTS and policies are dropped/recreated.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique check (username ~ '^[a-z0-9_]{3,24}$'),
  name text not null default '', country text default '', city text default '',
  bio text default '', avatar_url text default '', phone text default '',
  phone_public boolean not null default false,
  goal_enabled boolean not null default false,
  goal numeric(12,2) not null default 0, raised numeric(12,2) not null default 0,
  public_enabled boolean not null default false, verified boolean not null default false,
  methods jsonb not null default '[]'::jsonb,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.cases (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  owner_name text not null, country text default '', city text default '',
  title text not null, story text not null,
  amount numeric(12,2) not null check (amount > 0),
  raised numeric(12,2) not null default 0 check (raised >= 0),
  currency text not null default '$', verified boolean not null default false,
  zakat boolean not null default false, ramadan_category text default null,
  due_date date default null, methods jsonb not null default '[]'::jsonb,
  status text not null default 'open' check (status in ('open','settled')),
  thank_you_note text default '', settlement_receipt_url text default '',
  likes_count int not null default 0, dwell_reads int not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.case_comments (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  author_name text not null, body text not null check (length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create table if not exists public.case_likes (
  case_id uuid not null references public.cases(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(), primary key (case_id, user_id)
);
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  case_id uuid references public.cases(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete cascade,
  donor_id uuid references auth.users(id) on delete set null,
  donor_name text default 'فاعل خير', amount numeric(12,2) not null check (amount > 0), external_tx_id text default null,
  platform text not null, tx_id text default null, ref_code text default null, receipt_url text default '',
  status text not null default 'pending' check (status in ('pending','confirmed','confirmed_auto','rejected')),
  created_at timestamptz not null default now(),
  constraint donation_target_check check (case_id is not null or profile_id is not null)
);
alter table public.donations add column if not exists donor_id uuid references auth.users(id) on delete set null;
create unique index if not exists donations_unique_ref_code
  on public.donations (ref_code) where ref_code is not null;
create unique index if not exists donations_unique_tx_id
  on public.donations (upper(trim(tx_id))) where tx_id is not null and trim(tx_id) <> '';
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('case','profile')),
  target_id text not null, reason text not null,
  reporter_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'name'),''), split_part(new.email,'@',1)))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;
create or replace function public.username_available(p_username text)
returns boolean language sql stable security definer set search_path = public as $$
  select p_username ~ '^[a-z0-9_]{3,24}$'
     and not exists (select 1 from public.profiles where username = p_username and id is distinct from auth.uid())
$$;
create or replace function public.increment_dwell(p_case_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.cases set dwell_reads = dwell_reads + 1 where id = p_case_id
$$;

-- Owners may edit content, never money/verification fields. review_donation sets a local flag.
create or replace function public.protect_case_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if coalesce(current_setting('klear.review', true),'') <> '1' and not public.is_admin() then
    if new.raised is distinct from old.raised or new.status is distinct from old.status
       or new.verified is distinct from old.verified or new.owner_id is distinct from old.owner_id then
      raise exception 'لا يمكن تعديل المبلغ المجموع أو الحالة أو التوثيق يدويًا';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists protect_case_fields on public.cases;
create trigger protect_case_fields before update on public.cases
  for each row execute function public.protect_case_fields();

create or replace function public.protect_profile_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  if coalesce(current_setting('klear.review', true),'') <> '1' and not public.is_admin() then
    if new.raised is distinct from old.raised or new.verified is distinct from old.verified
       or new.role is distinct from old.role then
      raise exception 'لا يمكن تعديل المبلغ المجموع أو التوثيق أو الدور يدويًا';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists protect_profile_fields on public.profiles;
create trigger protect_profile_fields before update on public.profiles
  for each row execute function public.protect_profile_fields();

create or replace function public.review_donation(p_donation_id uuid, p_action text)
returns void language plpgsql security definer set search_path = public as $$
declare v_don public.donations%rowtype; v_owner uuid;
begin
  perform set_config('klear.review','1',true);
  select * into v_don from public.donations where id = p_donation_id for update;
  if not found or v_don.status <> 'pending' then
    raise exception 'التحويل غير موجود أو تمت مراجعته مسبقًا';
  end if;
  if v_don.case_id is not null then
    select owner_id into v_owner from public.cases where id = v_don.case_id;
  else v_owner := v_don.profile_id; end if;
  if v_owner is distinct from auth.uid() then raise exception 'غير مصرح لك بمراجعة هذا التحويل'; end if;
  if p_action = 'confirm' then
    update public.donations set status = 'confirmed' where id = p_donation_id;
    if v_don.case_id is not null then
      update public.cases set raised = raised + v_don.amount,
        status = case when raised + v_don.amount >= amount then 'settled' else status end
      where id = v_don.case_id;
    else
      update public.profiles set raised = raised + v_don.amount where id = v_don.profile_id;
    end if;
  elsif p_action = 'reject' then
    update public.donations set status = 'rejected' where id = p_donation_id;
  else raise exception 'إجراء غير صالح'; end if;
end $$;

alter table public.profiles enable row level security;
alter table public.cases enable row level security;
alter table public.case_comments enable row level security;
alter table public.case_likes enable row level security;
alter table public.donations enable row level security;
alter table public.reports enable row level security;

drop policy if exists "Public profiles viewable" on public.profiles;
create policy "Public profiles viewable" on public.profiles for select
  using (public_enabled = true or auth.uid() = id or public.is_admin());
drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles for insert
  with check (auth.uid() = id and role = 'user' and verified = false and raised = 0);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update
  using (auth.uid() = id or public.is_admin()) with check (auth.uid() = id or public.is_admin());

drop policy if exists "Anyone can read cases" on public.cases;
create policy "Anyone can read cases" on public.cases for select using (true);
drop policy if exists "Auth users create cases" on public.cases;
create policy "Auth users create cases" on public.cases for insert
  with check (auth.uid() = owner_id and raised = 0 and verified = false and status = 'open');
drop policy if exists "Owners update own cases" on public.cases;
create policy "Owners update own cases" on public.cases for update
  using (auth.uid() = owner_id or public.is_admin()) with check (auth.uid() = owner_id or public.is_admin());
drop policy if exists "Owners delete own cases" on public.cases;
create policy "Owners delete own cases" on public.cases for delete
  using (auth.uid() = owner_id or public.is_admin());

drop policy if exists "Anyone can read comments" on public.case_comments;
create policy "Anyone can read comments" on public.case_comments for select using (true);
drop policy if exists "Auth users add comments" on public.case_comments;
create policy "Auth users add comments" on public.case_comments for insert with check (auth.uid() = user_id);
drop policy if exists "Authors delete own comments" on public.case_comments;
create policy "Authors delete own comments" on public.case_comments for delete
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Anyone can read likes" on public.case_likes;
create policy "Anyone can read likes" on public.case_likes for select using (true);
drop policy if exists "Auth users manage own likes" on public.case_likes;
create policy "Auth users manage own likes" on public.case_likes for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Anyone can submit pending donation" on public.donations;
create policy "Anyone can submit pending donation" on public.donations for insert
  with check (status = 'pending' and (donor_id is null or donor_id = auth.uid()));
drop policy if exists "Owners and confirmed donations viewable" on public.donations;
create policy "Owners and confirmed donations viewable" on public.donations for select using (
  status in ('confirmed','confirmed_auto') or donor_id = auth.uid() or profile_id = auth.uid()
  or public.is_admin()
  or exists (select 1 from public.cases c where c.id = case_id and c.owner_id = auth.uid()));

drop policy if exists "Anyone can submit report" on public.reports;
create policy "Anyone can submit report" on public.reports for insert
  with check (reporter_id is null or reporter_id = auth.uid());
drop policy if exists "Admins read reports" on public.reports;
create policy "Admins read reports" on public.reports for select using (public.is_admin());
drop policy if exists "Admins delete reports" on public.reports;
create policy "Admins delete reports" on public.reports for delete using (public.is_admin());

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.cases, public.case_comments, public.case_likes, public.donations to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update, delete on public.cases, public.case_comments, public.case_likes to authenticated;
grant insert on public.donations, public.reports to anon, authenticated;
grant select, delete on public.reports to authenticated;
grant execute on function public.username_available(text) to anon, authenticated;
grant execute on function public.increment_dwell(uuid) to anon, authenticated;
grant execute on function public.review_donation(uuid, text) to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- Avatars are public. Donation proof receipts are private; owners/donors get signed URLs.
insert into storage.buckets (id, name, public) values ('avatars','avatars',true), ('receipts','receipts',false)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Public read avatars" on storage.objects;
create policy "Public read avatars" on storage.objects for select using (bucket_id = 'avatars');
drop policy if exists "Auth users upload avatars" on storage.objects;
create policy "Auth users upload avatars" on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Auth users update own avatars" on storage.objects;
create policy "Auth users update own avatars" on storage.objects for update
  using (bucket_id = 'avatars' and auth.uid() = owner)
  with check (bucket_id = 'avatars' and auth.uid() = owner);
drop policy if exists "Auth users delete own avatars" on storage.objects;
create policy "Auth users delete own avatars" on storage.objects for delete
  using (bucket_id = 'avatars' and auth.uid() = owner);

drop policy if exists "Public read receipts" on storage.objects;
drop policy if exists "Anyone can upload donation receipts" on storage.objects;
create policy "Anyone can upload donation receipts" on storage.objects for insert
  with check (bucket_id = 'receipts');
drop policy if exists "Donation parties read receipts" on storage.objects;
create policy "Donation parties read receipts" on storage.objects for select using (
  bucket_id = 'receipts' and (
    public.is_admin() or exists (
      select 1 from public.donations d
      left join public.cases c on c.id = d.case_id
      where d.receipt_url = storage.objects.name
        and (d.donor_id = auth.uid() or d.profile_id = auth.uid() or c.owner_id = auth.uid()))));


-- v21 migration for existing projects: zero-friction verification.
alter table public.donations drop constraint if exists donation_proof_check;
alter table public.donations add column if not exists ref_code text default null;
create unique index if not exists donations_unique_ref_code
  on public.donations (ref_code) where ref_code is not null;


-- v23 Calm Direct Flow: owner records amounts actually received.
alter table public.donations drop constraint if exists donation_proof_check;
create or replace function public.record_received_donation(
  p_case_id uuid, p_profile_id uuid, p_amount numeric, p_platform text, p_note text default ''
) returns void language plpgsql security definer set search_path = public as $$
declare v_owner uuid;
begin
  if p_amount is null or p_amount <= 0 then raise exception 'أدخل مبلغًا صحيحًا أكبر من صفر'; end if;
  perform set_config('klear.review','1',true);
  if p_case_id is not null then
    select owner_id into v_owner from public.cases where id = p_case_id for update;
    if v_owner is distinct from auth.uid() then raise exception 'غير مصرح لك بتحديث هذه الحالة'; end if;
    insert into public.donations (case_id, donor_name, amount, platform, status)
    values (p_case_id, coalesce(nullif(trim(p_note),''),'فاعل خير'), p_amount, p_platform, 'confirmed');
    update public.cases set raised = raised + p_amount,
      status = case when raised + p_amount >= amount then 'settled' else status end
    where id = p_case_id;
  elsif p_profile_id is not null then
    if p_profile_id is distinct from auth.uid() then raise exception 'غير مصرح لك بتحديث هذا الملف'; end if;
    insert into public.donations (profile_id, donor_name, amount, platform, status)
    values (p_profile_id, coalesce(nullif(trim(p_note),''),'فاعل خير'), p_amount, p_platform, 'confirmed');
    update public.profiles set raised = raised + p_amount where id = p_profile_id;
  else raise exception 'حدد الحالة أو الملف المستهدف'; end if;
end $$;
grant execute on function public.record_received_donation(uuid,uuid,numeric,text,text) to authenticated;


-- v24: server-only auto-verified donations (called by payment-webhook Edge Function
-- with the service_role key; never grant this to anon/authenticated).
create or replace function public.apply_auto_donation(
  p_case_id uuid, p_profile_id uuid, p_amount numeric,
  p_platform text, p_tx_id text
) returns void language plpgsql security definer set search_path = public as $$
begin
  if p_amount is null or p_amount <= 0 then raise exception 'invalid amount'; end if;
  if p_tx_id is null or length(trim(p_tx_id)) < 6 then raise exception 'invalid tx id'; end if;
  if exists (select 1 from public.donations where external_tx_id = trim(p_tx_id) or upper(trim(tx_id)) = upper(trim(p_tx_id))) then
    return; -- idempotent replay
  end if;
  perform set_config('klear.review','1',true);
  if p_case_id is not null then
    perform 1 from public.cases where id = p_case_id for update;
    if not found then raise exception 'case not found'; end if;
    insert into public.donations (case_id, donor_name, amount, platform, tx_id, external_tx_id, status)
    values (p_case_id, 'فاعل خير', p_amount, p_platform, trim(p_tx_id), trim(p_tx_id), 'confirmed_auto');
    update public.cases set raised = raised + p_amount,
      status = case when raised + p_amount >= amount then 'settled' else status end
    where id = p_case_id;
  elsif p_profile_id is not null then
    perform 1 from public.profiles where id = p_profile_id for update;
    if not found then raise exception 'profile not found'; end if;
    insert into public.donations (profile_id, donor_name, amount, platform, tx_id, external_tx_id, status)
    values (p_profile_id, 'فاعل خير', p_amount, p_platform, trim(p_tx_id), trim(p_tx_id), 'confirmed_auto');
    update public.profiles set raised = raised + p_amount where id = p_profile_id;
  else raise exception 'target required'; end if;
end $$;
revoke all on function public.apply_auto_donation(uuid,uuid,numeric,text,text) from public, anon, authenticated;
grant execute on function public.apply_auto_donation(uuid,uuid,numeric,text,text) to service_role;


-- v25: prevent double-counting gateway payments.
alter table public.donations add column if not exists external_tx_id text default null;
create unique index if not exists donations_unique_external_tx
  on public.donations (external_tx_id)
  where external_tx_id is not null and trim(external_tx_id) <> '';

-- v26: auto-pay order mapping for Binance Pay Merchant / NOWPayments.
-- Checkout creation (server-side, later) inserts one row per order so the
-- webhook can map merchantTradeNo / order_id back to a case or profile.
-- Service-role only: RLS on, no public policies.
create table if not exists public.auto_payment_orders (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('binance-merchant','nowpayments','stripe','paypal')),
  external_ref text not null unique,
  case_id uuid references public.cases(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete cascade,
  amount numeric not null check (amount > 0),
  status text not null default 'created' check (status in ('created','paid','cancelled','expired')),
  created_at timestamptz not null default now(),
  check ((case_id is null) <> (profile_id is null))
);
alter table public.auto_payment_orders enable row level security;
revoke all on public.auto_payment_orders from public, anon, authenticated;
grant all on public.auto_payment_orders to service_role;

-- v27: real NOWPayments per case/profile owner.
-- Owner API key + IPN secret are AES-256-GCM encrypted by Edge Functions
-- (KLEAR_ENCRYPTION_KEY in Edge env only) and stored server-only here.
-- RLS on, no public policies: anon/authenticated cannot read or write.
alter table public.profiles
  add column if not exists nowpayments_connected boolean not null default false;

create table if not exists public.payment_provider_secrets (
  owner_id uuid not null references public.profiles(id) on delete cascade,
  provider text not null check (provider in ('nowpayments')),
  api_key_ciphertext text not null,
  ipn_secret_ciphertext text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, provider)
);
alter table public.payment_provider_secrets enable row level security;
revoke all on public.payment_provider_secrets from public, anon, authenticated;
grant all on public.payment_provider_secrets to service_role;

alter table public.auto_payment_orders
  add column if not exists owner_id uuid references public.profiles(id) on delete cascade,
  add column if not exists invoice_id text default '',
  add column if not exists provider_payment_id text default '';
create index if not exists auto_payment_orders_owner_idx
  on public.auto_payment_orders (owner_id, created_at desc);

-- Only the server (service_role / review flag / admin) may flip the
-- connection flag or money fields; owners cannot fake a connection.
create or replace function public.protect_profile_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  if coalesce(current_setting('klear.review', true),'') <> '1'
     and coalesce(auth.role(),'') <> 'service_role'
     and not public.is_admin() then
    if new.raised is distinct from old.raised or new.verified is distinct from old.verified
       or new.role is distinct from old.role
       or new.nowpayments_connected is distinct from old.nowpayments_connected then
      raise exception 'لا يمكن تعديل المبلغ المجموع أو التوثيق أو الدور أو حالة الربط يدويًا';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists protect_profile_fields on public.profiles;
create trigger protect_profile_fields before update on public.profiles
  for each row execute function public.protect_profile_fields();
