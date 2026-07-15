-- Enable the UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- Create the messages table
create table public.messages (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  sender_id text not null,
  receiver_id text not null,
  content text not null, -- Stores text, or Base64 string for image/audio
  type text default 'text' check (type in ('text', 'image', 'audio')),
  reply_to_id uuid references public.messages(id),
  is_deleted boolean default false
);

-- Enable Realtime for the messages table
alter publication supabase_realtime add table public.messages;

-- Enable Row Level Security (RLS)
alter table public.messages enable row level security;

-- Create policies to allow guest access
-- Note: Since we are using a custom guest ID system without Supabase Auth,
-- we are opening these policies to 'public'. In a production app with Auth,
-- you would use 'auth.uid()' to restrict access.

-- Allow anyone to insert messages
create policy "Allow public insert"
on public.messages for insert
to public
with check (true);

-- Allow anyone to read messages
create policy "Allow public select"
on public.messages for select
to public
using (true);

-- Allow anyone to update messages (needed for soft delete/unsend)
create policy "Allow public update"
on public.messages for update
to public
using (true);
