-- =====================================================================
-- Explicite · banco de dados no Supabase
-- Rode este arquivo inteiro no Supabase: SQL Editor → New query → Run.
-- Pode rodar de novo sem problema (o script é idempotente).
--
-- O que ele cria:
--   1. Tabela "diagnosticos": um registro por laudo gerado, SEM nome da empresa.
--   2. RLS (Row Level Security): visitantes só podem INSERIR; ninguém de fora lê,
--      altera ou apaga registros.
--   3. Duas funções públicas que devolvem só números agregados:
--      total_diagnosticos() e comparativo_setor(setor).
-- =====================================================================

-- 1. Tabela -----------------------------------------------------------
create table if not exists public.diagnosticos (
  id             bigint generated always as identity primary key,
  criado_em      timestamptz not null default now(),
  origem         text not null default 'site' check (origem in ('site', 'evento')),
  versao         text check (char_length(versao) <= 20),
  compartilhado  boolean not null default false,

  -- Preenchidos só quando a pessoa autoriza (compartilhado = true)
  setor          text check (setor in ('varejo', 'industria', 'servicos', 'saude', 'educacao', 'outro')),
  porte          smallint check (porte between 0 and 3),
  software       text check (software in ('pronto', 'medida', 'legado')),
  r_hospedagem   smallint check (r_hospedagem between 0 and 3),
  r_backup       smallint check (r_backup between 0 and 3),
  r_integracao   smallint check (r_integracao between 0 and 3),
  r_indicadores  smallint check (r_indicadores between 0 and 3),
  r_automacao    smallint check (r_automacao between 0 and 3),
  r_usoia        smallint check (r_usoia between 0 and 3),
  r_acesso       smallint check (r_acesso between 0 and 3),
  r_lgpd         smallint check (r_lgpd between 0 and 3),
  nota_geral     smallint check (nota_geral between 0 and 100),
  nota_infra     smallint check (nota_infra between 0 and 100),
  nota_sistemas  smallint check (nota_sistemas between 0 and 100),
  nota_ia        smallint check (nota_ia between 0 and 100),
  nota_gov       smallint check (nota_gov between 0 and 100),
  estagio        text check (estagio in ('Iniciante', 'Em Transição', 'Conectada', 'Líder Digital')),

  -- Sem autorização, o registro só conta o uso: nenhum dado do diagnóstico.
  -- Com autorização, todos os campos precisam vir preenchidos.
  constraint dados_conforme_autorizacao check (
    (not compartilhado and num_nonnulls(setor, porte, software, r_hospedagem, r_backup, r_integracao, r_indicadores,
       r_automacao, r_usoia, r_acesso, r_lgpd, nota_geral, nota_infra, nota_sistemas, nota_ia, nota_gov, estagio) = 0)
    or
    (compartilhado and num_nulls(setor, porte, software, r_hospedagem, r_backup, r_integracao, r_indicadores,
       r_automacao, r_usoia, r_acesso, r_lgpd, nota_geral, nota_infra, nota_sistemas, nota_ia, nota_gov, estagio) = 0)
  )
);

create index if not exists diagnosticos_setor_idx on public.diagnosticos (setor) where compartilhado;
create index if not exists diagnosticos_criado_em_idx on public.diagnosticos (criado_em);

-- 2. Segurança (RLS) ---------------------------------------------------
alter table public.diagnosticos enable row level security;

-- O site (papel "anon") só pode inserir. Não há política de SELECT, UPDATE
-- ou DELETE: com RLS ligado, tudo o que não é permitido fica bloqueado.
drop policy if exists "site insere diagnostico" on public.diagnosticos;
create policy "site insere diagnostico"
  on public.diagnosticos for insert to anon
  with check (true);  -- os valores já são validados pelos CHECKs da tabela

-- Defesa extra: o papel público só pode INSERIR, e só nestas colunas
-- (id e criado_em são sempre preenchidos pelo próprio banco).
revoke all on public.diagnosticos from anon, authenticated;
grant insert (origem, versao, compartilhado, setor, porte, software, r_hospedagem, r_backup, r_integracao,
  r_indicadores, r_automacao, r_usoia, r_acesso, r_lgpd, nota_geral, nota_infra, nota_sistemas, nota_ia,
  nota_gov, estagio) on public.diagnosticos to anon;

-- 3. Funções públicas que devolvem só números agregados ----------------
create or replace function public.total_diagnosticos()
returns bigint
language sql stable security definer set search_path = public
as $$
  select count(*) from public.diagnosticos;
$$;

-- Médias do setor. Só responde quando há pelo menos 5 diagnósticos
-- compartilhados, para que ninguém consiga deduzir as respostas de uma empresa.
create or replace function public.comparativo_setor(p_setor text)
returns table (total bigint, media_geral numeric, media_infra numeric, media_sistemas numeric,
               media_ia numeric, media_gov numeric)
language sql stable security definer set search_path = public
as $$
  select count(*), round(avg(nota_geral)), round(avg(nota_infra)), round(avg(nota_sistemas)),
         round(avg(nota_ia)), round(avg(nota_gov))
  from public.diagnosticos
  where compartilhado and setor = p_setor
  having count(*) >= 5;
$$;

revoke all on function public.total_diagnosticos() from public;
revoke all on function public.comparativo_setor(text) from public;
grant execute on function public.total_diagnosticos() to anon, authenticated;
grant execute on function public.comparativo_setor(text) to anon, authenticated;
