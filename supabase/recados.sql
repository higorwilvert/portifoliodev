-- Mural de recados do perfil.
-- Rode uma vez no Supabase: Dashboard → SQL Editor → cole tudo → Run.

create table if not exists public.recados (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(btrim(nome)) between 1 and 40),
  mensagem text not null check (char_length(btrim(mensagem)) between 1 and 500),
  avatar text not null default 'peixe' check (avatar in ('peixe', 'pato', 'lua', 'estrela', 'flor', 'et')),
  enfeite text check (enfeite in ('vlw', 'sucesso', 'show', 'addai', 'bjs')),
  visivel boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists recados_created_at_idx on public.recados (created_at desc);

alter table public.recados enable row level security;

drop policy if exists "recados visiveis sao publicos" on public.recados;
create policy "recados visiveis sao publicos" on public.recados
  for select to anon, authenticated using (visivel);

-- Sem policy de update/delete: com RLS ligado, ninguém de fora edita ou apaga.
drop policy if exists "qualquer um deixa recado" on public.recados;
create policy "qualquer um deixa recado" on public.recados
  for insert to anon, authenticated
  with check (char_length(btrim(nome)) between 1 and 40 and char_length(btrim(mensagem)) between 1 and 500);

-- Visitante só lê e insere nas colunas do recado: nunca mexe em `visivel`, nem edita ou apaga.
revoke all on public.recados from anon, authenticated;
grant select on public.recados to anon, authenticated;
grant insert (id, nome, mensagem, avatar, enfeite) on public.recados to anon, authenticated;

-- Freio contra flood: no máximo 10 recados por minuto no total.
-- security definer para contar também os recados escondidos (RLS esconderia); search_path vazio contra sequestro.
create or replace function public.recados_freio() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.recados where created_at > now() - interval '1 minute') >= 10 then
    raise exception 'muitos recados agora, tenta de novo em um minuto';
  end if;
  return new;
end $$;

revoke execute on function public.recados_freio() from public, anon, authenticated;

drop trigger if exists recados_freio on public.recados;
create trigger recados_freio before insert on public.recados
  for each row execute function public.recados_freio();

-- Moderação (opcional): recados novos só aparecem depois que você aprovar.
--   alter table public.recados alter column visivel set default false;
-- Para aprovar:  update public.recados set visivel = true where id = '...';
-- Para esconder: update public.recados set visivel = false where id = '...';
