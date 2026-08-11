-- PassaPraFrente initial schema
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  onboarding_category text,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_credits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  balance integer not null default 0 check (balance >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null,
  type text not null check (type in ('purchase', 'usage', 'refund', 'bonus', 'manual')),
  description text,
  reference_id text,
  created_at timestamptz not null default now()
);

create index if not exists credit_transactions_user_id_idx on public.credit_transactions(user_id);
create index if not exists credit_transactions_reference_id_idx on public.credit_transactions(reference_id);

create table if not exists public.ads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'draft' check (status in ('draft', 'generated', 'sold')),
  category text,
  product_name text,
  brand text,
  model text,
  color text,
  condition text,
  usage_time text,
  defects text,
  has_defects boolean,
  accessories text,
  city text,
  accepts_negotiation boolean,
  accepts_trade boolean,
  desired_price numeric,
  suggested_listing_price numeric,
  expected_sale_min numeric,
  expected_sale_max numeric,
  recommended_minimum numeric,
  pricing_confidence text check (pricing_confidence in ('low', 'medium', 'high')),
  pricing_reasoning text,
  generated_title text,
  title_alternatives jsonb,
  generated_description text,
  short_description text,
  olx_content text,
  marketplace_content text,
  whatsapp_content text,
  whatsapp_status_content text,
  selling_points jsonb,
  key_features jsonb,
  faqs jsonb,
  negotiation_replies jsonb,
  keywords jsonb,
  selling_tips jsonb,
  negotiation_uses integer not null default 0,
  sale_price numeric,
  pricing_feedback text check (pricing_feedback in ('yes', 'somewhat', 'no')),
  detection_confidence numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sold_at timestamptz
);

create index if not exists ads_user_id_idx on public.ads(user_id);
create index if not exists ads_status_idx on public.ads(status);
create index if not exists ads_created_at_idx on public.ads(created_at desc);

create table if not exists public.ad_images (
  id uuid primary key default gen_random_uuid(),
  ad_id uuid not null references public.ads(id) on delete cascade,
  storage_path text not null,
  position integer not null default 0,
  analysis_data jsonb,
  created_at timestamptz not null default now()
);

create index if not exists ad_images_ad_id_idx on public.ad_images(ad_id);

create table if not exists public.ad_generations (
  id uuid primary key default gen_random_uuid(),
  ad_id uuid not null references public.ads(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  input_payload jsonb,
  output_payload jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.negotiation_messages (
  id uuid primary key default gen_random_uuid(),
  ad_id uuid not null references public.ads(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  buyer_message text not null,
  response_firm text,
  response_balanced text,
  response_quick_close text,
  created_at timestamptz not null default now()
);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  provider text not null default 'kiwify',
  external_transaction_id text not null,
  product_id text,
  plan_id text,
  amount numeric,
  status text not null check (status in ('pending', 'approved', 'refunded', 'cancelled', 'chargeback')),
  raw_payload jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, external_transaction_id)
);

create table if not exists public.pending_entitlements (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  plan_id text not null,
  credits integer not null,
  external_transaction_id text not null unique,
  claimed boolean not null default false,
  claimed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists pending_entitlements_email_idx on public.pending_entitlements(email);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists user_credits_updated_at on public.user_credits;
create trigger user_credits_updated_at before update on public.user_credits
for each row execute function public.set_updated_at();

drop trigger if exists ads_updated_at on public.ads;
create trigger ads_updated_at before update on public.ads
for each row execute function public.set_updated_at();

drop trigger if exists purchases_updated_at on public.purchases;
create trigger purchases_updated_at before update on public.purchases
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  bonus integer := 1;
  entitlement record;
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );

  insert into public.user_credits (user_id, balance)
  values (new.id, bonus);

  insert into public.credit_transactions (user_id, amount, type, description)
  values (new.id, bonus, 'bonus', 'Credito de boas-vindas');

  for entitlement in
    select * from public.pending_entitlements
    where lower(email) = lower(new.email) and claimed = false
  loop
    update public.user_credits
      set balance = balance + entitlement.credits
      where user_id = new.id;

    insert into public.credit_transactions (user_id, amount, type, description, reference_id)
    values (
      new.id,
      entitlement.credits,
      'purchase',
      'Creditos do plano ' || entitlement.plan_id,
      entitlement.external_transaction_id
    );

    update public.pending_entitlements
      set claimed = true, claimed_by = new.id
      where id = entitlement.id;

    update public.purchases
      set user_id = new.id
      where external_transaction_id = entitlement.external_transaction_id;
  end loop;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.user_credits enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.ads enable row level security;
alter table public.ad_images enable row level security;
alter table public.ad_generations enable row level security;
alter table public.negotiation_messages enable row level security;
alter table public.purchases enable row level security;
alter table public.pending_entitlements enable row level security;

create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can view own credits" on public.user_credits for select using (auth.uid() = user_id);
create policy "Users can view own credit transactions" on public.credit_transactions for select using (auth.uid() = user_id);
create policy "Users can view own ads" on public.ads for select using (auth.uid() = user_id);
create policy "Users can insert own ads" on public.ads for insert with check (auth.uid() = user_id);
create policy "Users can update own ads" on public.ads for update using (auth.uid() = user_id);
create policy "Users can delete own ads" on public.ads for delete using (auth.uid() = user_id);

create policy "Users can view own ad images" on public.ad_images for select using (
  exists (select 1 from public.ads where ads.id = ad_images.ad_id and ads.user_id = auth.uid())
);
create policy "Users can insert own ad images" on public.ad_images for insert with check (
  exists (select 1 from public.ads where ads.id = ad_images.ad_id and ads.user_id = auth.uid())
);
create policy "Users can update own ad images" on public.ad_images for update using (
  exists (select 1 from public.ads where ads.id = ad_images.ad_id and ads.user_id = auth.uid())
);
create policy "Users can delete own ad images" on public.ad_images for delete using (
  exists (select 1 from public.ads where ads.id = ad_images.ad_id and ads.user_id = auth.uid())
);

create policy "Users can view own generations" on public.ad_generations for select using (auth.uid() = user_id);
create policy "Users can insert own generations" on public.ad_generations for insert with check (auth.uid() = user_id);
create policy "Users can view own negotiations" on public.negotiation_messages for select using (auth.uid() = user_id);
create policy "Users can insert own negotiations" on public.negotiation_messages for insert with check (auth.uid() = user_id);
create policy "Users can view own purchases" on public.purchases for select using (auth.uid() = user_id);

create policy "Users can upload own ad images" on storage.objects for insert with check (
  bucket_id = 'ad-images' and auth.uid()::text = (storage.foldername(name))[1]
);
create policy "Users can view own ad images storage" on storage.objects for select using (
  bucket_id = 'ad-images' and auth.uid()::text = (storage.foldername(name))[1]
);
create policy "Users can delete own ad images storage" on storage.objects for delete using (
  bucket_id = 'ad-images' and auth.uid()::text = (storage.foldername(name))[1]
);
