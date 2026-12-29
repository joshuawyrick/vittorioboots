create table public.catalog (id integer primary key check(id=1), data jsonb not null);
create table public.orders (
 id uuid primary key, created timestamptz default now(), name text not null,email text not null,address text,city text,state text,zip text,country text,
 items jsonb not null,total numeric(12,2) default 0 check(total>=0),status text default 'Requested',tracking text default '',session text unique
);
alter table public.catalog enable row level security;
alter table public.orders enable row level security;
grant select on public.catalog to anon,authenticated;
grant insert,update on public.catalog to authenticated;
grant select,update on public.orders to authenticated;
grant all on public.catalog,public.orders to service_role;
create policy browse on public.catalog for select using(true);
create policy publish on public.catalog for all to authenticated using ((auth.jwt()->'app_metadata'->>'owner')='true') with check ((auth.jwt()->'app_metadata'->>'owner')='true');
create policy workshop on public.orders for all to authenticated using ((auth.jwt()->'app_metadata'->>'owner')='true') with check ((auth.jwt()->'app_metadata'->>'owner')='true');
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('vittorio','vittorio',true,6000000,array['image/webp']);
create policy photos on storage.objects for insert to authenticated with check (bucket_id='vittorio' and (auth.jwt()->'app_metadata'->>'owner')='true');

-- Prevent concurrent catalog editing from overwriting a new sale.
create function public.check_revision() returns trigger language plpgsql as $$
begin
 if coalesce((old.data->>'revision')::int,0)<>coalesce((new.data->>'revision')::int,0) then
  raise exception 'Catalog changed. Reload before editing.';
 end if;
 new.data=jsonb_set(new.data,'{revision}',to_jsonb(coalesce((old.data->>'revision')::int,0)+1));
 return new;
end $$;
create trigger check_revision before update on public.catalog for each row execute function public.check_revision();

-- Deduct capacity once, even when Stripe retries its event.
alter table public.orders add column counted boolean not null default false;
create function public.count_sale() returns trigger language plpgsql as $$
declare c jsonb; line jsonb; idx int;
begin
 if new.status='Paid' and not old.counted then
  select data into c from public.catalog where id=1 for update;
  for line in select value from jsonb_array_elements(new.items) loop
   select n-1 into idx from jsonb_array_elements(c->'products') with ordinality as x(p,n) where p->>'slug'=line->>'slug';
   if idx is not null then
    c=jsonb_set(c,array['products',idx::text,'stock'],to_jsonb(greatest(0,(c->'products'->idx->>'stock')::int-1)));
   end if;
  end loop;
  update public.catalog set data=c where id=1;
  new.counted=true;
 end if;
 return new;
end $$;
create trigger count_sale before update on public.orders for each row execute function public.count_sale();
