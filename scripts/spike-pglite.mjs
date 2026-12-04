import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
await db.exec(`
  create role authenticated nologin;
  grant authenticated to postgres;
  create schema if not exists auth;
  create or replace function auth.uid() returns uuid
  language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  create table public.t (id int, owner uuid);
  alter table public.t enable row level security;
  grant select, insert on public.t to authenticated;
  create policy p on public.t for select to authenticated using (owner = auth.uid());
  create policy i on public.t for insert to authenticated with check (owner = auth.uid());
  insert into public.t values (1, '11111111-1111-1111-1111-111111111111');
`);
await db.exec("begin");
await db.query(`select set_config('request.jwt.claim.sub', $1, true)`, [
  "11111111-1111-1111-1111-111111111111",
]);
await db.exec("set local role authenticated");
const ok = await db.query("select * from public.t");
await db.exec("commit");
await db.exec("begin");
await db.query(`select set_config('request.jwt.claim.sub', $1, true)`, [
  "22222222-2222-2222-2222-222222222222",
]);
await db.exec("set local role authenticated");
const none = await db.query("select * from public.t");
await db.exec("commit");
console.log("owner sees", ok.rows.length, "other sees", none.rows.length);
await db.close();
