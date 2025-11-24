-- Create a table for votes
create table public.votes (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  package_id text not null,
  voter_address text not null,
  vote_type text check (vote_type in ('LEGIT', 'SCAM')) not null,
  signature text not null,
  
  -- Prevent double voting
  unique(package_id, voter_address)
);

-- Enable Row Level Security
alter table public.votes enable row level security;

-- Allow anyone to read votes
create policy "Public votes are viewable by everyone."
  on public.votes for select
  using ( true );

-- Allow authenticated users (via signature verification in backend/edge function) to insert
-- Note: In a real app, you'd use a Postgres Function or Edge Function to verify the signature 
-- before inserting. For this MVP schema, we assume the application layer handles verification
-- or we use a simple RLS if we had wallet-based auth.
create policy "Anyone can insert votes"
  on public.votes for insert
  with check ( true );
