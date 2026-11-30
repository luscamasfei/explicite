-- Consultas úteis para a equipe (Supabase → SQL Editor). Só funcionam logado no painel.

-- Quantos diagnósticos por dia e por origem (site × modo evento)
select date_trunc('day', criado_em at time zone 'America/Sao_Paulo') as dia, origem, count(*)
from diagnosticos group by 1, 2 order by 1 desc;

-- Quantas pessoas autorizaram compartilhar as respostas
select compartilhado, count(*) from diagnosticos group by 1;

-- Panorama por setor: quantidade, nota média e estágio mais comum
select setor, count(*) as total, round(avg(nota_geral)) as nota_media,
       mode() within group (order by estagio) as estagio_mais_comum
from diagnosticos where compartilhado group by setor order by total desc;

-- Pilar mais fraco de cada setor (onde vale a pena dar mais dicas)
select setor,
       round(avg(nota_infra)) as nuvem, round(avg(nota_sistemas)) as sistemas,
       round(avg(nota_ia)) as ia, round(avg(nota_gov)) as seguranca
from diagnosticos where compartilhado group by setor;

-- Riscos críticos mais frequentes (resposta 0 em backup, acesso ou LGPD)
select count(*) filter (where r_backup = 0) as sem_backup,
       count(*) filter (where r_acesso = 0) as senhas_compartilhadas,
       count(*) filter (where r_lgpd = 0) as dados_em_ia_publica
from diagnosticos where compartilhado;

-- Retenção: apagar registros com mais de 2 anos (rode quando quiser, ou agende com pg_cron)
-- delete from diagnosticos where criado_em < now() - interval '2 years';
