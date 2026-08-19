-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Profiles Table
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    name text not null,
    phone text not null,
    instagram text,
    linkedin text,
    home_address text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Profiles
alter table public.profiles enable row level security;

-- 2. Rides Table
create table public.rides (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    mode text check (mode in ('solo', 'group')) not null,
    destination text not null,
    travel_date date not null,
    budget numeric(10, 2) not null,
    description text,
    status text default 'active' check (status in ('active', 'completed', 'cancelled')) not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Rides
alter table public.rides enable row level security;

-- 3. Subscriptions Table
create table public.subscriptions (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    razorpay_order_id text unique,
    razorpay_payment_id text unique,
    status text default 'inactive' check (status in ('inactive', 'active', 'expired')) not null,
    amount numeric(10, 2) not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on Subscriptions
alter table public.subscriptions enable row level security;

-- 4. Verifications Table
create table public.verifications (
    id uuid default gen_random_uuid() primary key,
    ride_id uuid references public.rides(id) on delete cascade not null,
    requester_id uuid references public.profiles(id) on delete cascade not null,
    partner_id uuid references public.profiles(id) on delete cascade not null,
    status text default 'pending' check (status in ('pending', 'confirmed', 'rejected')) not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    constraint unique_partnership unique (ride_id, requester_id, partner_id)
);

-- Enable RLS on Verifications
alter table public.verifications enable row level security;

--- RLS POLICIES ---

-- Profiles Policies
create policy "Allow users to read own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Allow premium users to read other profiles"
on public.profiles for select
using (
    exists (
        select 1 from public.subscriptions
        where subscriptions.user_id = auth.uid()
        and subscriptions.status = 'active'
    )
);

create policy "Allow users to update own profile"
on public.profiles for update
using (auth.uid() = id);

-- Rides Policies
create policy "Allow anyone to read active rides"
on public.rides for select
using (status = 'active');

create policy "Allow users to insert own rides"
on public.rides for insert
with check (auth.uid() = user_id);

create policy "Allow users to update own rides"
on public.rides for update
using (auth.uid() = user_id);

-- Subscriptions Policies
create policy "Allow users to read own subscriptions"
on public.subscriptions for select
using (auth.uid() = user_id);

-- Verifications Policies
create policy "Allow users to read own verifications"
on public.verifications for select
using (auth.uid() = requester_id or auth.uid() = partner_id);

create policy "Allow users to insert verification requests"
on public.verifications for insert
with check (auth.uid() = requester_id);

create policy "Allow recipient to update verification status"
on public.verifications for update
using (auth.uid() = partner_id);


--- AUTO-ONBOARDING TRIGGERS ---

-- Create a profile entry automatically when a new auth user registers
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, phone, home_address)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'New Traveler'),
    coalesce(new.raw_user_meta_data->>'phone', 'Not Set'),
    coalesce(new.raw_user_meta_data->>'address', 'Not Set')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
