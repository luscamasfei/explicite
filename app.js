'use strict';

/* ---------- Dados do diagnóstico ---------- */

const SETORES = {
  varejo: { nome: 'Varejo', notas: {
    infra: 'No varejo, o caixa precisa continuar vendendo sem internet: exija do PDV um modo de contingência offline.',
    sistemas: 'Integre PDV, loja virtual e estoque para que cada venda baixe o saldo em todos os canais.',
    ia: 'Bons pontos de partida no varejo são as dúvidas sobre pedidos e trocas e a sugestão de reposição, sempre com revisão humana.',
    gov: 'Restrinja o acesso ao cadastro de clientes e nunca guarde números de cartão em planilhas.'
  }},
  industria: { nome: 'Indústria', notas: {
    infra: 'Na indústria, o que controla máquina deve continuar operando sem internet: mantenha esse controle local e leve cópias para a nuvem.',
    sistemas: 'Ligue o apontamento de produção ao ERP para que estoque e custo reflitam o que saiu da fábrica.',
    ia: 'Comece por relatórios de manutenção e de qualidade, em que a IA resume e uma pessoa técnica valida.',
    gov: 'Separe a rede das máquinas da rede administrativa e proteja projetos e fórmulas, que são segredo industrial.'
  }},
  servicos: { nome: 'Serviços', notas: {
    infra: 'Em serviços, o principal ativo são documentos: use armazenamento em nuvem com versionamento e permissão por projeto.',
    sistemas: 'Ligue proposta, contrato, horas e faturamento para saber a margem real de cada cliente.',
    ia: 'Resumos de reunião, triagem de chamados e minutas de proposta dão retorno rápido, desde que alguém revise antes do envio.',
    gov: 'Confira as cláusulas de confidencialidade dos contratos antes de usar dados de clientes em qualquer IA.'
  }},
  saude: { nome: 'Saúde', notas: {
    infra: 'Na saúde, agenda e prontuário não podem parar: exija do fornecedor um SLA de disponibilidade e criptografia dos dados.',
    sistemas: 'Integre agenda, prontuário e faturamento de convênios para acabar com a redigitação na recepção.',
    ia: 'Use IA em tarefas administrativas, como confirmação de consultas. A decisão clínica é sempre de um profissional de saúde.',
    gov: 'Dados de saúde são dados pessoais sensíveis (LGPD, art. 11): limite o acesso por função, registre quem acessa e não os coloque em IAs públicas.'
  }},
  educacao: { nome: 'Educação', notas: {
    infra: 'Na educação, matrícula e provas criam picos de acesso: prefira serviços em nuvem que escalem nesses períodos.',
    sistemas: 'Integre matrícula, financeiro e plataforma de aulas para manter um cadastro único de cada aluno.',
    ia: 'Comece pelo atendimento da secretaria e defina regras claras para o uso de IA por professores e alunos.',
    gov: 'Dados de crianças e adolescentes devem ser tratados no melhor interesse deles (LGPD, art. 14).'
  }},
  outro: { nome: 'Outro setor', notas: {} }
};

const PORTES = ['Até 9', '10 a 49', '50 a 249', '250 ou mais'];

const SOFTWARES = {
  pronto: 'Pronto de mercado',
  medida: 'Desenvolvido sob medida',
  legado: 'Legado, instalado em servidor'
};

const MODELOS = {
  pronto: { sigla: 'SaaS', texto: 'Como a empresa usa software de mercado, o caminho mais simples é contratar a versão em nuvem: Google Workspace ou Microsoft 365 para e-mail e arquivos, e um ERP em nuvem. O fornecedor cuida de servidor, atualização e disponibilidade.' },
  medida: { sigla: 'PaaS', texto: 'Como a empresa tem aplicações próprias, publique-as em plataformas gerenciadas, como Azure App Service, Google Cloud Run ou AWS Elastic Beanstalk, com banco de dados gerenciado. A equipe cuida do código e a plataforma cuida do servidor. E-mail e arquivos podem ir para SaaS.' },
  legado: { sigla: 'IaaS', texto: 'Como o sistema depende de instalação em servidor, mova-o primeiro para máquinas virtuais na AWS, Azure ou GCP, sem reescrever nada. Depois, planeje a troca por uma solução SaaS, porque em IaaS a empresa continua responsável por atualizar e proteger o servidor.' }
};

const link2 = c => c.porte >= 1
  ? ' Com a operação na nuvem, a internet vira ponto único de falha: contrate um segundo link de outra operadora ou um failover 4G/5G.'
  : ' Tenha um plano para quedas de internet, como um roteador 4G/5G de reserva.';

const PILARES = [
  {
    id: 'infra', nome: 'Infraestrutura e nuvem', curto: 'Nuvem', eixo: 'Nuvem',
    descricao: 'Onde os dados moram e o que acontece quando algo falha.',
    perguntas: [
      {
        id: 'hospedagem', texto: 'Onde rodam os sistemas e arquivos da empresa?',
        opcoes: [
          'Em um computador de escritório que faz papel de servidor',
          'Em um servidor local dedicado, sem redundância',
          'Parte na nuvem, parte em servidor local',
          'Na nuvem, com alta disponibilidade e custos acompanhados'
        ],
        rec: [
          { t: 'Tirar os sistemas do computador que faz papel de servidor', d: c => `Uma falha nessa máquina para a operação inteira. Migre primeiro o sistema mais crítico, usando o modelo ${MODELOS[c.software].sigla} indicado neste laudo.` + link2(c) },
          { t: 'Planejar a saída do servidor local sem redundância', d: c => `Faça o inventário de sistemas, volumes de dados e contratos, e defina a ordem de migração para ${MODELOS[c.software].sigla}. Até lá, tenha um plano de recuperação com tempo de retorno definido.` + link2(c) },
          { t: 'Concluir a migração e controlar os custos (FinOps)', d: c => 'Defina uma data para desligar o que ainda roda localmente. Na nuvem, identifique os recursos por área, configure alertas de orçamento e revise a fatura todo mês.' + link2(c) },
          { t: 'Manter a disponibilidade e a disciplina de custos', d: () => 'Simule uma falha ao menos uma vez por ano para comprovar a alta disponibilidade. Continue eliminando recursos ociosos e revisando os contratos de nuvem.' }
        ]
      },
      {
        id: 'backup', critica: true, texto: 'Como é feito o backup?',
        opcoes: [
          'Não há rotina de backup definida',
          'Manual, em HD externo',
          'Automático na nuvem, sem teste de restauração',
          'Automático na regra 3-2-1, com restauração testada'
        ],
        rec: [
          { t: 'Implantar backup automático imediatamente', d: () => 'Sem backup, uma falha de disco ou um ataque de ransomware pode encerrar a operação. Ative hoje um backup automático em nuvem dos dados críticos e evolua para a regra 3-2-1: 3 cópias, em 2 mídias diferentes, com 1 fora da empresa.' },
          { t: 'Trocar o HD externo por backup automático 3-2-1', d: () => 'Backup manual depende de memória e fica exposto ao mesmo incêndio, furto ou ransomware que atingir o escritório. Automatize a cópia para a nuvem e mantenha 3 cópias, em 2 mídias, com 1 fora da empresa.' },
          { t: 'Testar a restauração do backup', d: () => 'Backup que nunca foi restaurado é uma suposição. Agende um teste trimestral, meça quanto tempo leva e mantenha uma cópia imutável, que um ransomware não consiga apagar.' },
          { t: 'Manter os testes de restauração', d: () => 'Registre o resultado de cada teste e reveja a cobertura sempre que um sistema novo entrar em operação.' }
        ]
      }
    ]
  },
  {
    id: 'sistemas', nome: 'Sistemas e fluxo de dados', curto: 'Sistemas', eixo: 'Sistemas',
    descricao: 'Se vendas, finanças e operação enxergam os mesmos números.',
    perguntas: [
      {
        id: 'integracao', texto: 'Como são controlados clientes, vendas e finanças?',
        opcoes: [
          'Em planilhas soltas, WhatsApp e e-mail',
          'Uma área tem sistema, as outras usam planilha',
          'ERP e CRM separados, com digitação dupla ou exportação manual',
          'ERP e CRM integrados por API, com fonte única de dados'
        ],
        rec: [
          { t: 'Centralizar os dados e sair das planilhas soltas', d: c => `Escolha ${c.porte <= 1 ? 'um ERP em nuvem para pequenas empresas, que já inclua financeiro e estoque' : 'um ERP que cubra financeiro, estoque e operação'} e defina um responsável por cadastro. Migre clientes, produtos e contas antes de desligar as planilhas.` },
          { t: 'Levar as áreas restantes para um sistema integrado', d: () => 'Mapeie as planilhas que sustentam a operação e substitua primeiro as que têm mais retrabalho. Adote um CRM que converse com o ERP desde o início.' },
          { t: 'Integrar CRM e ERP por API', d: () => 'A venda fechada no CRM deve gerar pedido e cobrança no ERP sem nova digitação. Use a API dos sistemas ou uma ferramenta de integração no-code, como Make, Zapier ou n8n, e defina qual sistema é o dono de cada dado.' },
          { t: 'Proteger a fonte única de dados', d: () => 'Monitore falhas nas integrações e faça revisões periódicas da qualidade dos cadastros, para evitar duplicidades.' }
        ]
      },
      {
        id: 'indicadores', texto: 'Como a gestão acompanha os indicadores?',
        opcoes: [
          'Não acompanha, ou só quando alguém pede',
          'Com relatórios manuais, uma vez por mês',
          'Com dashboards que nem sempre batem entre as áreas',
          'Com dashboards em tempo real e definições únicas'
        ],
        rec: [
          { t: 'Definir os indicadores essenciais do negócio', d: () => 'Escolha de 3 a 5 números que orientam decisões, como faturamento, margem e inadimplência, e nomeie um responsável por cada um. Revise-os toda semana.' },
          { t: 'Automatizar os relatórios gerenciais', d: () => 'Conecte os sistemas a uma ferramenta como Looker Studio ou Power BI. O tempo gasto para montar o relatório passa a ser usado na análise.' },
          { t: 'Unificar a definição dos indicadores', d: () => 'Documente como cada indicador é calculado e de qual sistema ele vem. Se as áreas usam fórmulas diferentes, nenhum dashboard resolve a divergência.' },
          { t: 'Usar os dados para antecipar decisões', d: () => 'Acrescente metas e alertas aos dashboards e revise os indicadores que ninguém mais usa.' }
        ]
      }
    ]
  },
  {
    id: 'ia', nome: 'IA generativa e automação', curto: 'IA e automação', eixo: 'IA',
    descricao: 'Quanto trabalho repetitivo ainda passa pelas mãos da equipe.',
    perguntas: [
      {
        id: 'automacao', texto: 'Como são tratadas as tarefas repetitivas?',
        opcoes: [
          'Tudo é feito manualmente',
          'Há iniciativas pontuais de algumas pessoas',
          'Há fluxos no-code em alguns processos, sem medição de resultado',
          'Os processos são mapeados, automatizados e têm ganho medido'
        ],
        rec: [
          { t: 'Mapear os gargalos manuais', d: () => 'Peça para cada área listar as tarefas repetitivas e as horas gastas por semana. Escolha uma tarefa frequente, de baixo risco, e automatize-a como piloto.' },
          { t: 'Transformar iniciativas isoladas em processo', d: () => 'Documente o que já funciona, troque contas pessoais por contas da empresa e defina um responsável por cada automação, para que ela não dependa de uma única pessoa.' },
          { t: 'Medir o ganho das automações', d: () => 'Registre as horas gastas antes e depois de cada fluxo, além da taxa de erro. Use esses números para decidir qual processo automatizar em seguida.' },
          { t: 'Ampliar as automações com governança', d: () => 'Mantenha um inventário dos fluxos, com responsável e monitoramento de falhas, e reavalie os ganhos a cada semestre.' }
        ]
      },
      {
        id: 'usoia', texto: 'Como a equipe usa IA generativa?',
        opcoes: [
          'Cada pessoa usa por conta própria, sem critério nem revisão',
          'Ainda não usamos',
          'Em tarefas definidas, com revisão informal',
          'Com humano no comando, verificação de erros e ganho medido'
        ],
        rec: [
          { t: 'Dar método ao uso de IA que já acontece', d: () => 'Descubra quais ferramentas estão em uso e para quê. Defina as tarefas permitidas, ofereça uma ferramenta corporativa e exija revisão humana de tudo que sair para clientes.' },
          { t: 'Fazer um piloto de IA com revisão humana', d: () => 'Escolha uma tarefa interna, como resumir reuniões ou rascunhar respostas, sem dados pessoais. Meça o tempo economizado por 30 dias antes de ampliar.' },
          { t: 'Formalizar a revisão humana (human-in-the-loop)', d: () => 'Defina quem revisa cada tipo de saída e como conferir fatos, números e citações, porque a IA pode inventar informações com aparência convincente.' },
          { t: 'Manter a qualidade do uso de IA', d: () => 'Reavalie periodicamente ferramentas e prompts, compartilhe os que funcionam e continue medindo erros e ganhos.' }
        ]
      }
    ]
  },
  {
    id: 'gov', nome: 'Governança, ética e segurança', curto: 'Segurança e LGPD', eixo: 'Segurança',
    descricao: 'Quem acessa o quê e como os dados pessoais são protegidos.',
    perguntas: [
      {
        id: 'acesso', critica: true, texto: 'Como é o controle de acesso aos sistemas?',
        opcoes: [
          'Senhas compartilhadas, sem autenticação em duas etapas',
          'Contas individuais, sem autenticação em duas etapas',
          'MFA nas contas principais, com acessos raramente revisados',
          'MFA em todas as contas, menor privilégio e revisão periódica'
        ],
        rec: [
          { t: 'Acabar com as senhas compartilhadas', d: () => 'Com senha compartilhada, não há como saber quem fez o quê. Crie contas individuais, adote um gerenciador de senhas e ative o MFA, começando por e-mail, banco e sistemas de gestão.' },
          { t: 'Ativar MFA em todas as contas', d: () => 'Comece por e-mail, administradores e financeiro. O MFA barra a maior parte dos acessos feitos com senhas vazadas e está incluído na maioria dos serviços em nuvem.' },
          { t: 'Aplicar o menor privilégio e revisar os acessos', d: c => `Dê a cada pessoa só o acesso que a função exige e revise as permissões a cada trimestre. Remova os acessos no dia do desligamento.${c.porte >= 2 ? ' Nesse porte, o login único (SSO) centraliza esse controle e abre caminho para uma abordagem Zero Trust.' : ''}` },
          { t: 'Evoluir para Zero Trust', d: () => 'Continue revisando os acessos e passe a verificar também o dispositivo e o contexto de cada login, em vez de confiar em quem já está na rede.' }
        ]
      },
      {
        id: 'lgpd', critica: true, texto: 'Como a empresa lida com a LGPD e com dados em IAs?',
        opcoes: [
          'Dados de clientes são colados em IAs públicas, sem política',
          'Conhecemos a LGPD, mas não há ações concretas nem política de IA',
          'Há política escrita e treinamento pontual, com mapeamento parcial dos dados',
          'Dados mapeados, canal do titular, anonimização e treinamento recorrente'
        ],
        rec: [
          { t: 'Parar de colocar dados pessoais em IAs públicas', d: c => `Comunique a proibição hoje mesmo e ofereça uma alternativa: ferramenta corporativa ou dados anonimizados. Depois, publique uma política curta de uso de IA e mapeie quais dados pessoais a empresa trata.${lgpdPorte(c)}` },
          { t: 'Sair do conhecimento para a adequação à LGPD', d: c => `Mapeie quais dados pessoais são coletados, com qual finalidade e base legal, e quem os acessa (art. 37). Publique uma política de uso de IA que proíba dados pessoais em ferramentas públicas.${lgpdPorte(c)}` },
          { t: 'Completar o mapeamento e tornar o treinamento recorrente', d: () => 'Termine o inventário de dados, anonimize o que for para testes ou IA e faça treinamentos periódicos. Prepare um plano de incidentes: quando houver risco ou dano relevante, ANPD e titulares devem ser comunicados em até 3 dias úteis (Resolução CD/ANPD nº 15/2024).' },
          { t: 'Manter a conformidade viva', d: () => 'Reveja o inventário a cada novo sistema, avalie fornecedores e simule um incidente por ano. Em projetos novos, aplique Privacy by Design desde o início.' }
        ]
      }
    ]
  }
];

function lgpdPorte(c) {
  return c.porte <= 1
    ? ' Micro e pequenas empresas podem ter regras simplificadas (Resolução CD/ANPD nº 2/2022), mas continuam obrigadas a manter um canal de contato com os titulares.'
    : ' Indique o encarregado pelo tratamento de dados (art. 41) e publique o canal de contato com os titulares.';
}

const ESTAGIOS = [
  { nome: 'Iniciante', min: 0, cor: '#B3261E', resumo: 'A operação depende de pessoas e arquivos soltos, e os riscos de parada e perda de dados são altos. As primeiras ações devem proteger o que já existe.' },
  { nome: 'Em Transição', min: 35, cor: '#8A5A00', resumo: 'Já existem sistemas e iniciativas digitais, mas eles ainda não conversam entre si. O maior ganho agora vem de integrar, padronizar e fechar as falhas de segurança.' },
  { nome: 'Conectada', min: 60, cor: '#2742C8', resumo: 'Os sistemas conversam e a gestão usa dados para decidir. Falta fechar as lacunas restantes e medir melhor os resultados.' },
  { nome: 'Líder Digital', min: 85, cor: '#1B6E4B', resumo: 'Nuvem, dados, IA e segurança já fazem parte da rotina. O foco passa a ser a melhoria contínua.' }
];

const PATAMAR = 60;


/* ---------- Caso exemplo aleatório ----------
   Cada cenário tem uma tendência de nota por pilar (escala 0 a 3), setores, portes e softwares
   compatíveis e uma história. As respostas são a tendência do pilar mais um ruído aleatório.
   usoia: lista de índices coerentes com o cenário (0 = cada um usa por conta própria, 1 = ainda não usamos).
   risco: chance de resposta 0 em cada pergunta crítica; sem chance, a resposta crítica fica entre 1 e 3.
   fixas: respostas que a história exige. */
const TODOS_SETORES = ['varejo', 'industria', 'servicos', 'saude', 'educacao', 'outro'];
const CENARIOS = [
  { id: 'legado', nome: 'Legado em risco', setores: ['industria', 'varejo', 'outro'], portes: [1, 2, 3], softwares: ['legado'],
    tendencia: { infra: .8, sistemas: 1.3, ia: .7, gov: 1.2 }, usoia: [1, 1, 0], risco: { backup: .45, acesso: .2 },
    historia: 'ERP antigo instalado num servidor de oito anos, backup em HD externo que o gerente leva para casa e nenhum teste de restauração.' },
  { id: 'nativa', nome: 'Nativa digital', setores: ['servicos', 'educacao', 'varejo'], portes: [0, 1, 2], softwares: ['pronto', 'medida'],
    tendencia: { infra: 2.7, sistemas: 2.6, ia: 2.4, gov: 2.5 }, usoia: [2, 3], risco: {},
    historia: 'Nasceu na nuvem, usa só ferramentas SaaS e já mede o ganho das automações. O desafio agora é crescer sem perder o controle dos custos.' },
  { id: 'crescimento', nome: 'Crescimento acelerado', setores: ['varejo', 'servicos', 'industria'], portes: [1, 2], softwares: ['pronto', 'legado'],
    tendencia: { infra: 1.7, sistemas: 1, ia: 1.4, gov: 1.3 }, usoia: [0, 2], risco: { acesso: .3 },
    historia: 'Dobrou de tamanho em dois anos. As planilhas não acompanharam e cada área criou os próprios controles.' },
  { id: 'enxuta', nome: 'Pequena e enxuta', setores: ['servicos', 'saude', 'varejo', 'outro'], portes: [0, 1], softwares: ['pronto'],
    tendencia: { infra: .9, sistemas: .8, ia: .7, gov: 1 }, usoia: [1, 0], risco: { acesso: .45, backup: .25 },
    historia: 'Não há equipe de TI: um técnico terceirizado aparece quando algo quebra e os arquivos ficam num computador do escritório.' },
  { id: 'sensiveis', nome: 'Dados sensíveis em adequação', setores: ['saude', 'educacao'], portes: [1, 2, 3], softwares: ['pronto', 'medida'],
    tendencia: { infra: 2.1, sistemas: 1.9, ia: 1.3, gov: 1 }, usoia: [1, 2], risco: { lgpd: .3 },
    historia: 'A infraestrutura é organizada, mas os dados de pacientes ou alunos ainda não foram mapeados e a adequação à LGPD começou há pouco.' },
  { id: 'iasemregra', nome: 'IA sem política', setores: ['servicos', 'varejo', 'educacao', 'outro'], portes: [0, 1, 2], softwares: ['pronto', 'medida'],
    tendencia: { infra: 1.8, sistemas: 1.8, ia: 1.6, gov: 1.1 }, usoia: [0], risco: { lgpd: .6 },
    historia: 'A equipe adotou IA generativa por conta própria e ganhou velocidade, mas ninguém sabe quais dados de clientes já foram colados nessas ferramentas.' },
  { id: 'ransomware', nome: 'Depois do ransomware', setores: TODOS_SETORES, portes: [1, 2], softwares: ['legado', 'pronto'],
    tendencia: { infra: 1.4, sistemas: 1.5, ia: 1, gov: 1.4 }, usoia: [1, 0, 2], risco: { acesso: .35 }, fixas: { backup: 2 },
    historia: 'Perdeu uma semana de vendas num ataque de ransomware. Agora tem backup automático em nuvem, mas nunca testou a restauração.' },
  { id: 'modernizacao', nome: 'Em modernização', setores: TODOS_SETORES, portes: [2, 3], softwares: ['medida', 'legado'],
    tendencia: { infra: 2.4, sistemas: 2.3, ia: 2, gov: 2.3 }, usoia: [2, 3], risco: {},
    historia: 'A TI virtualizou os servidores e já tem política de acesso. O plano é migrar para a nuvem sem parar a operação.' },
  { id: 'fabrica', nome: 'Fábrica conectada', setores: ['industria'], portes: [1, 2, 3], softwares: ['medida', 'legado'],
    tendencia: { infra: 1.9, sistemas: 2.4, ia: 1.7, gov: 1.7 }, usoia: [1, 2], risco: {},
    historia: 'O apontamento de produção alimenta o ERP em tempo real, mas a rede das máquinas ainda divide espaço com a rede do escritório.' }
];

/* Partes dos nomes fictícios: tipo de negócio por setor + um núcleo */
const NOME_TIPOS = {
  varejo: ['Distribuidora', 'Empório', 'Magazine', 'Atacadista', 'Mercado', 'Ótica', 'Livraria', 'Papelaria'],
  industria: ['Metalúrgica', 'Indústria', 'Têxtil', 'Embalagens', 'Usinagem', 'Laticínios', 'Móveis'],
  servicos: ['Consultoria', 'Contabilidade', 'Engenharia', 'Agência', 'Assessoria', 'Arquitetura'],
  saude: ['Clínica', 'Laboratório', 'Odontologia', 'Centro Médico', 'Fisioterapia', 'Policlínica'],
  educacao: ['Colégio', 'Escola', 'Instituto', 'Centro Educacional', 'Escola de Idiomas'],
  outro: ['Grupo', 'Cooperativa', 'Companhia', 'Associação']
};
const NOME_NUCLEOS = ['Sol Nascente', 'Ipê Roxo', 'Maré Mansa', 'Serra Clara', 'Rio Manso', 'Lua Cheia', 'Brisa Leve', 'Terra Boa',
  'Pedra Lisa', 'Cajueiro', 'Bem-te-vi', 'Sabiá', 'Quaresmeira', 'Vento Sul', 'Beija-Flor', 'Caravela', 'Seriema', 'Jabuticaba',
  'Arco-Íris', 'Mandacaru', 'Tucano', 'Estrela Guia', 'Canto da Mata', 'Pôr do Sol', 'Raiz Forte', 'Fio de Prata', 'Céu Aberto', 'Bons Ventos'];

const sorteio = { nomes: new Set(), ultimoCenario: null };
const RISCOS_NOME = { backup: 'falta de backup', acesso: 'senhas compartilhadas', lgpd: 'dados pessoais em IAs públicas' };

/* Número em [0, 1): crypto quando houver, Math.random como alternativa */
function aleatorio() {
  try {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return buf[0] / 4294967296;
  } catch (e) {
    return Math.random();
  }
}
const sortear = lista => lista[Math.floor(aleatorio() * lista.length)];
const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

/* estado: de quem é o sorteio (botão de demo, abertura, faixa ou vitrine). Sem lista de nomes, o nome pode repetir. */
function gerarDemo(estado = sorteio) {
  const cenario = sortear(CENARIOS.filter(c => c.id !== estado.ultimoCenario));
  const setor = sortear(cenario.setores);
  const usados = estado.nomes || new Set();
  let empresa = '';
  for (let tentativa = 0; tentativa < 300 && (!empresa || usados.has(empresa)); tentativa++) {
    empresa = `${sortear(NOME_TIPOS[setor])} ${sortear(NOME_NUCLEOS)} (fictícia)`;
  }
  if (usados.has(empresa)) empresa = empresa.replace(' (fictícia)', ` ${usados.size + 1} (fictícia)`);

  const respostas = {};
  PILARES.forEach(p => p.perguntas.forEach(q => {
    const ruido = (aleatorio() * 2 - 1) * .9;
    let nivel = limitar(Math.round(cenario.tendencia[p.id] + ruido), 0, 3);
    if (q.critica) nivel = aleatorio() < (cenario.risco[q.id] || 0) ? 0 : Math.max(nivel, 1);
    respostas[q.id] = nivel;
  }));
  respostas.usoia = sortear(cenario.usoia);
  Object.assign(respostas, cenario.fixas);
  /* Quem ainda não usa IA não pode estar colando dados de clientes em IA pública */
  if (respostas.usoia === 1 && respostas.lgpd === 0) respostas.lgpd = 1;

  usados.add(empresa);
  estado.ultimoCenario = cenario.id;
  return {
    empresa, setor, respostas,
    porte: sortear(cenario.portes),
    software: sortear(cenario.softwares),
    cenario: { nome: cenario.nome, historia: cenario.historia }
  };
}

/* ---------- Motor de cálculo ---------- */

function calcular(respostas) {
  const pilares = PILARES.map(p => {
    const pontos = p.perguntas.reduce((s, q) => s + respostas[q.id], 0);
    return { id: p.id, nome: p.nome, curto: p.curto, eixo: p.eixo, nota: Math.round(pontos / (3 * p.perguntas.length) * 100) };
  });
  const todas = PILARES.flatMap(p => p.perguntas.map(q => ({ ...q, pilar: p.id, pilarCurto: p.curto })));
  const geral = Math.round(todas.reduce((s, q) => s + respostas[q.id], 0) / (3 * todas.length) * 100);

  let indice = 0;
  ESTAGIOS.forEach((e, i) => { if (geral >= e.min) indice = i; });

  const riscos = todas.filter(q => q.critica && respostas[q.id] === 0);
  const travado = riscos.length > 0 && indice > 1;
  if (travado) indice = 1;

  const notaDe = id => pilares.find(p => p.id === id).nota;
  const acoes = todas
    .map((q, ordem) => {
      const nivel = respostas[q.id];
      const peso = (3 - nivel) * (q.critica ? 2 : 1);
      return { q, nivel, peso, ordem, prazo: peso >= 4 ? 'Até 30 dias' : peso >= 2 ? '30 a 90 dias' : peso === 1 ? '90 a 180 dias' : 'Contínuo' };
    })
    .sort((a, b) => b.peso - a.peso || notaDe(a.q.pilar) - notaDe(b.q.pilar) || a.ordem - b.ordem);

  return { pilares, geral, estagio: ESTAGIOS[indice], travado, riscos, acoes };
}

function prioridadeDoPilar(nota) {
  return nota < 35 ? 'Alta' : nota < 60 ? 'Média' : nota < 85 ? 'Baixa' : 'Manter';
}

/* ---------- Interface ---------- */

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const PERGUNTAS = PILARES.flatMap(p => p.perguntas.map(q => ({ ...q, pilarNome: p.nome })));
const TOTAL = PERGUNTAS.length;
const VAO = 7;
const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let passo = 0;
let grafico = null;
let casoDemo = null;
let particulas = null;

function contar(el, valor, { de = Number(el.dataset.valor || 0), atraso = 0, duracao = 620 } = {}) {
  cancelAnimationFrame(el._contagem);
  clearTimeout(el._espera);
  el.dataset.valor = valor;
  if (semMovimento || de === valor) { el.textContent = valor; return; }
  el.textContent = de;
  el._espera = setTimeout(() => {
    const inicio = performance.now();
    const quadro = agora => {
      const t = Math.min((agora - inicio) / duracao, 1);
      el.textContent = Math.round(de + (valor - de) * (1 - Math.pow(1 - t, 3)));
      if (t < 1) el._contagem = requestAnimationFrame(quadro);
    };
    el._contagem = requestAnimationFrame(quadro);
  }, atraso);
}

function montarFormulario() {
  const preencher = (el, pares) => {
    el.innerHTML = '<option value="">Selecione</option>' + pares.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('');
  };
  preencher($('setor'), Object.entries(SETORES).map(([k, s]) => [k, s.nome]));
  preencher($('porte'), PORTES.map((t, i) => [i, t]));
  preencher($('software'), Object.entries(SOFTWARES));

  $('perguntas').innerHTML = PERGUNTAS.map((q, i) => `
    <fieldset class="passo" data-passo="${i + 1}" hidden>
      <legend class="pergunta" tabindex="-1"><span class="rotulo-pilar">${esc(q.pilarNome)}</span>${esc(q.texto)}</legend>
      <div class="opcoes">
        ${q.opcoes.map((o, n) => `
          <label class="opcao"><input type="radio" name="${q.id}" value="${n}"><span>${esc(o)}</span><span class="tecla" aria-hidden="true">${n + 1}</span></label>`).join('')}
      </div>
    </fieldset>`).join('');

  $('trilha').innerHTML = PERGUNTAS.map((q, i) => `<button type="button" data-ir="${i + 1}" aria-label="Pergunta ${i + 1} de ${TOTAL}"></button>`).join('');
}

function lerFicha() {
  const respostas = {};
  PERGUNTAS.forEach(q => {
    const marcada = document.querySelector(`input[name="${q.id}"]:checked`);
    if (marcada) respostas[q.id] = Number(marcada.value);
  });
  return {
    empresa: $('empresa').value.trim(),
    setor: $('setor').value,
    porte: $('porte').value === '' ? null : Number($('porte').value),
    software: $('software').value,
    respostas
  };
}

function pendenciasCadastro(f) {
  const lista = [];
  if (!f.empresa) lista.push('nome da empresa');
  if (!f.setor) lista.push('setor');
  if (f.porte === null) lista.push('colaboradores');
  if (!f.software) lista.push('software principal');
  return lista;
}

function juntar(lista) {
  return lista.length < 2 ? lista.join('') : lista.slice(0, -1).join(', ') + ' e ' + lista[lista.length - 1];
}

function protocolo(f, data) {
  const texto = f.empresa + JSON.stringify(f.respostas);
  let h = 7;
  for (const ch of texto) h = (h * 31 + ch.codePointAt(0)) % 65536;
  const dia = [data.getFullYear(), String(data.getMonth() + 1).padStart(2, '0'), String(data.getDate()).padStart(2, '0')].join('');
  return `EX-${dia}-${h.toString(16).toUpperCase().padStart(4, '0')}`;
}

/* Navegação entre as perguntas */

function irPara(destino, { focar = true } = {}) {
  const direcao = destino >= passo ? 1 : -1;
  passo = destino;
  document.querySelectorAll('.passo').forEach(el => {
    const ativo = Number(el.dataset.passo) === passo;
    el.hidden = !ativo;
    el.classList.remove('entrando');
    if (ativo) {
      el.style.setProperty('--dir', direcao);
      void el.offsetWidth;
      el.classList.add('entrando');
      if (focar) el.querySelector('.pergunta').focus({ preventScroll: true });
    }
  });
  atualizar();
}

function avancar() {
  if (passo < TOTAL) { irPara(passo + 1); return; }
  const f = lerFicha();
  if (pendenciasCadastro(f).length) { irPara(0); return; }
  const faltando = PERGUNTAS.findIndex(q => f.respostas[q.id] === undefined);
  if (faltando >= 0) { irPara(faltando + 1); return; }
  $('ficha').hidden = true;
  $('laudo').scrollIntoView();
}

function abrirFicha(destino) {
  $('ficha').hidden = false;
  irPara(destino, { focar: false });
  $('ficha').scrollIntoView();
}

function atualizarNavegacao(f) {
  const cadastroOk = pendenciasCadastro(f).length === 0;
  const respondida = passo > 0 && f.respostas[PERGUNTAS[passo - 1].id] !== undefined;
  $('btn-voltar').hidden = passo === 0;
  $('btn-avancar').disabled = passo === 0 ? !cadastroOk : !respondida;
  /* O Safari descarta o clique se o texto do botão for trocado entre apertar e soltar */
  const rotulo = passo === 0 ? 'Começar' : passo === TOTAL ? 'Ver laudo' : 'Próxima';
  if ($('btn-avancar').textContent !== rotulo) $('btn-avancar').textContent = rotulo;
  $('dica').textContent = passo === 0
    ? (cadastroOk ? '' : `Falta preencher: ${juntar(pendenciasCadastro(f))}.`)
    : `${passo} de ${TOTAL}`;
  document.querySelectorAll('#trilha button').forEach((b, i) => {
    b.classList.toggle('feita', f.respostas[PERGUNTAS[i].id] !== undefined);
    b.classList.toggle('atual', i + 1 === passo);
    b.disabled = !cadastroOk;
  });
}

function atualizar() {
  const f = lerFicha();
  atualizarNavegacao(f);
  const completa = pendenciasCadastro(f).length === 0 && Object.keys(f.respostas).length === TOTAL;
  const primeira = completa && $('laudo').hidden;
  $('laudo').hidden = !completa;
  if (!completa) return;
  const r = calcular(f.respostas);
  renderizarLaudo(f, r, primeira);
  if (primeira) registrarDiagnostico(f, r);
  atualizarComparativo(f, r);
}

/* Laudo */

function renderizarLaudo(f, r, primeira) {
  const folha = $('laudo');
  if (primeira && !semMovimento) {
    folha.classList.add('revelando');
    clearTimeout(folha._fim);
    folha._fim = setTimeout(() => folha.classList.remove('revelando'), 3400);
    if (r.estagio.nome === 'Líder Digital') setTimeout(comemorar, 1500);
  }
  const ctx = { setor: f.setor, porte: f.porte, software: f.software };
  const agora = new Date();
  const modelo = MODELOS[f.software];

  $('l-protocolo').textContent = protocolo(f, agora);
  $('l-data').textContent = agora.toLocaleDateString('pt-BR');
  $('titulo-laudo').textContent = f.empresa;
  $('l-identificacao').textContent = `${SETORES[f.setor].nome}, ${PORTES[f.porte].toLowerCase()} colaboradores, software ${SOFTWARES[f.software].toLowerCase()}`;
  $('l-caso').hidden = !casoDemo;
  $('l-caso').textContent = casoDemo ? `Caso exemplo fictício · cenário ${casoDemo.nome}. ${casoDemo.historia}` : '';
  contar($('l-geral'), r.geral, primeira ? { de: 0, atraso: 200, duracao: 1400 } : {});
  $('l-estagio').textContent = r.estagio.nome;
  $('l-resumo').textContent = r.estagio.resumo;
  r.pilares.forEach(p => { $(`q-${p.id}`).textContent = `${p.nota}%`; });

  const trava = $('l-trava');
  trava.hidden = r.riscos.length === 0;
  if (r.riscos.length) {
    const nomes = r.riscos.map(q => RISCOS_NOME[q.id]);
    trava.textContent = `Risco crítico: ${juntar(nomes)}. ` + (r.travado
      ? `Pela nota, a empresa seria classificada acima de Em Transição, mas ${r.riscos.length > 1 ? 'esses riscos limitam' : 'esse risco limita'} o estágio até a correção.`
      : `Resolva ${r.riscos.length > 1 ? 'esses pontos' : 'esse ponto'} antes de qualquer outro investimento.`);
  }

  const notas = r.pilares.map(p => p.nota);
  const maior = Math.max(...notas), menor = Math.min(...notas);
  const comNota = n => juntar(r.pilares.filter(p => p.nota === n).map(p => p.curto));
  $('l-destaque').textContent = maior === menor
    ? 'Os quatro pilares estão no mesmo patamar, sem um gargalo isolado.'
    : `Ponto mais forte: ${comNota(maior)} (${maior}%). Principal gargalo: ${comNota(menor)} (${menor}%).`;

  const pendentes = r.acoes.filter(a => a.nivel < 3).slice(0, 3);
  $('l-prioridades').innerHTML = pendentes.length
    ? pendentes.map((a, i) => `
      <li>
        <span class="prioridade-num">${i + 1}</span>
        <span class="prioridade-titulo">${esc(a.q.rec[a.nivel].t)}</span>
        <span class="prioridade-meta">${esc(a.q.pilarCurto)}, ${esc(a.prazo.toLowerCase())}</span>
      </li>`).join('')
    : '<li><span class="prioridade-titulo">Nenhuma pendência. Siga as ações de manutenção de cada pilar.</span></li>';

  $('l-modelo-titulo').textContent = `Modelo de nuvem indicado: ${modelo.sigla}`;
  $('l-modelo').textContent = modelo.texto;

  $('l-plano').innerHTML = PILARES.map(p => {
    const nota = r.pilares.find(x => x.id === p.id).nota;
    const notaSetor = SETORES[f.setor].notas[p.id];
    const itens = r.acoes.filter(a => a.q.pilar === p.id);
    return `
      <div class="pilar">
        <div>
          <h4 class="pilar-nome">${esc(p.nome)}</h4>
          <p class="pilar-nota">${nota}%</p>
          <p class="pilar-prioridade">Prioridade: ${prioridadeDoPilar(nota).toLowerCase()}</p>
        </div>
        <div>
          ${notaSetor ? `<p class="pilar-setor">${esc(notaSetor)}</p>` : ''}
          ${itens.map(a => {
            const rec = a.q.rec[a.nivel];
            return `<div class="acao">
              <p class="acao-titulo">${esc(rec.t)}<span class="acao-prazo">${esc(a.prazo)}</span></p>
              <p class="acao-texto">${esc(rec.d(ctx))}</p>
            </div>`;
          }).join('')}
        </div>
      </div>`;
  }).join('');

  desenharMedidor(r);
}

/* O gráfico é o anel da logo: um quadrante por pilar */
function dadosDoMedidor(r) {
  return r.pilares.flatMap(p => [p.nota, 100 - p.nota, VAO]);
}

/* As cores do medidor vêm das variáveis do tema ativo, no style.css */
function coresDoTema() {
  const css = getComputedStyle(document.documentElement);
  const v = nome => css.getPropertyValue(nome).trim();
  return {
    pilares: [1, 2, 3, 4].map(n => v(`--pilar-${n}`)),
    trilho: v('--trilho'), superficie: v('--superficie'), texto: v('--texto'), linha: v('--dica-borda')
  };
}

function pintarMedidor(cores) {
  const ds = grafico.data.datasets[0];
  ds.backgroundColor = ds.hoverBackgroundColor = cores.pilares.flatMap(cor => [cor, cores.trilho, 'transparent']);
  Object.assign(grafico.options.plugins.tooltip, {
    backgroundColor: cores.superficie, borderColor: cores.linha, titleColor: cores.texto, bodyColor: cores.texto
  });
}

function desenharMedidor(r) {
  if (typeof Chart === 'undefined') {
    $('grafico').hidden = true;
    $('grafico-falhou').hidden = false;
    return;
  }
  const dados = dadosDoMedidor(r);
  if (grafico) {
    grafico.data.datasets[0].data = dados;
    grafico.update();
    return;
  }
  const cores = coresDoTema();
  const fatias = cores.pilares.flatMap(cor => [cor, cores.trilho, 'transparent']);
  grafico = new Chart($('grafico'), {
    type: 'doughnut',
    data: {
      labels: r.pilares.flatMap(p => [p.curto, '', '']),
      datasets: [{
        data: dados,
        backgroundColor: fatias,
        hoverBackgroundColor: fatias,
        borderWidth: 0,
        hoverOffset: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '93%',
      rotation: (VAO / 2) * 360 / (400 + VAO * 4),
      animation: { duration: semMovimento ? 0 : 1300, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          filter: i => i.dataIndex % 3 === 0,
          displayColors: false,
          backgroundColor: cores.superficie,
          borderColor: cores.linha,
          titleColor: cores.texto,
          bodyColor: cores.texto,
          borderWidth: 1,
          titleFont: { family: 'Geist' }, bodyFont: { family: 'Geist' },
          callbacks: { label: i => `Nota: ${i.raw}%` }
        }
      }
    }
  });
}

/* ---------- Estatísticas anônimas (Supabase) ----------
   Conta quantos diagnósticos são feitos e, se a pessoa autorizar, guarda as respostas
   SEM o nome da empresa, para comparar cada laudo com a média do setor.
   A chave abaixo é a "publishable key" (ou a "anon key" antiga): ela é pública por
   natureza e pode ficar no código. Quem protege o banco são as regras de RLS do arquivo
   supabase/schema.sql. NUNCA coloque aqui a "secret key" nem a "service_role key". */
const SUPABASE = {
  url: 'https://falrihhmtpbggjfkghfh.supabase.co',
  chave: 'sb_publishable_N5yoV47xdXFyT0x5AV3IJw_78rgHvAV'
};
const VERSAO = '2026.11';
const mediasPorSetor = {};

function supabaseAtivo() {
  /* Testes automatizados (navigator.webdriver) nunca gravam no banco real:
     ou ficam sem Supabase, ou usam um endereço falso informado pelo próprio teste */
  if (navigator.webdriver) {
    if (!window.EXPLICITE_TESTA_SUPABASE) return false;
    Object.assign(SUPABASE, window.EXPLICITE_TESTA_SUPABASE);
  }
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(SUPABASE.url) && !SUPABASE.chave.startsWith('COLE');
}

/* Chamada à API REST do Supabase, sem biblioteca extra. Desiste em 6 segundos. */
async function chamarSupabase(caminho, corpo, { semResposta = false } = {}) {
  const cabecalhos = { apikey: SUPABASE.chave, 'Content-Type': 'application/json' };
  if (SUPABASE.chave.startsWith('eyJ')) cabecalhos.Authorization = `Bearer ${SUPABASE.chave}`; /* "anon key" antiga, em formato JWT */
  if (semResposta) cabecalhos.Prefer = 'return=minimal';
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), 6000);
  try {
    const resposta = await fetch(`${SUPABASE.url}/rest/v1/${caminho}`, {
      method: 'POST', headers: cabecalhos, body: JSON.stringify(corpo), signal: controle.signal, keepalive: true
    });
    if (!resposta.ok) throw new Error(`Supabase respondeu ${resposta.status}`);
    return semResposta ? null : resposta.json();
  } finally {
    clearTimeout(limite);
  }
}

/* Um registro por laudo gerado. Casos exemplo (demo) não contam. */
function registrarDiagnostico(f, r) {
  if (!supabaseAtivo() || casoDemo) return;
  const compartilhar = $('compartilhar').checked;
  const nota = id => r.pilares.find(p => p.id === id).nota;
  const registro = { origem: modoEvento ? 'evento' : 'site', versao: VERSAO, compartilhado: compartilhar };
  if (compartilhar) {
    Object.assign(registro, {
      setor: f.setor, porte: f.porte, software: f.software,
      nota_geral: r.geral, nota_infra: nota('infra'), nota_sistemas: nota('sistemas'), nota_ia: nota('ia'), nota_gov: nota('gov'),
      estagio: r.estagio.nome
    });
    PERGUNTAS.forEach(q => { registro[`r_${q.id}`] = f.respostas[q.id]; });
  }
  chamarSupabase('diagnosticos', registro, { semResposta: true })
    .then(() => mostrarContador())
    .catch(() => { /* sem internet ou banco fora do ar: o laudo continua funcionando normalmente */ });
}

/* Compara o laudo com a média das empresas do mesmo setor (mínimo de 5 diagnósticos) */
function escreverComparativo(f, r) {
  const el = $('l-comparativo');
  const medias = mediasPorSetor[f.setor];
  if (!medias || casoDemo) { el.hidden = true; return; }
  const dif = r.geral - Number(medias.media_geral);
  const posicao = dif > 2 ? `${dif} pontos acima` : dif < -2 ? `${-dif} pontos abaixo` : 'praticamente igual à';
  const colunas = { infra: 'media_infra', sistemas: 'media_sistemas', ia: 'media_ia', gov: 'media_gov' };
  const maiorAtraso = r.pilares
    .map(p => ({ p, atraso: Number(medias[colunas[p.id]]) - p.nota }))
    .sort((a, b) => b.atraso - a.atraso)[0];
  el.textContent = `Comparativo com o setor ${SETORES[f.setor].nome}: ${medias.total} empresas já fizeram o diagnóstico, `
    + `com nota média de ${Number(medias.media_geral)}%. A sua nota está ${posicao}${dif > 2 || dif < -2 ? ' da' : ''} média. `
    + (maiorAtraso.atraso > 0
      ? `Onde você mais fica atrás do setor: ${maiorAtraso.p.nome} (${maiorAtraso.p.nota}% contra ${Number(medias[colunas[maiorAtraso.p.id]])}%). Comece por esse pilar.`
      : 'Você está à frente da média do setor em todos os pilares.');
  el.hidden = false;
}

function atualizarComparativo(f, r) {
  if (!supabaseAtivo() || casoDemo) { $('l-comparativo').hidden = true; return; }
  if (f.setor in mediasPorSetor) { escreverComparativo(f, r); return; }
  mediasPorSetor[f.setor] = null; /* evita buscar o mesmo setor duas vezes ao mesmo tempo */
  chamarSupabase('rpc/comparativo_setor', { p_setor: f.setor })
    .then(linhas => {
      mediasPorSetor[f.setor] = linhas[0] || null;
      const atual = lerFicha();
      if (atual.setor === f.setor && !$('laudo').hidden) escreverComparativo(atual, calcular(atual.respostas));
    })
    .catch(() => { delete mediasPorSetor[f.setor]; });
}

/* "N diagnósticos já feitos" na abertura */
function mostrarContador() {
  if (!supabaseAtivo()) return;
  chamarSupabase('rpc/total_diagnosticos', {})
    .then(total => {
      const n = Number(total);
      if (!n) return;
      $('contador').textContent = `${n.toLocaleString('pt-BR')} ${n === 1 ? 'diagnóstico feito' : 'diagnósticos feitos'} com o Explicite`;
      $('contador').hidden = false;
    })
    .catch(() => {});
}

/* Tema claro e escuro: só a preferência de tema é salva no navegador */
const CHAVE_TEMA = 'explicite-tema';
const temaAtual = () => document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';

function lerTemaSalvo() {
  try {
    const t = localStorage.getItem(CHAVE_TEMA);
    return t === 'light' || t === 'dark' ? t : null;
  } catch (e) {
    return null;
  }
}

function aplicarTema(tema, { salvar = false } = {}) {
  document.documentElement.setAttribute('data-theme', tema);
  if (salvar) {
    try { localStorage.setItem(CHAVE_TEMA, tema); } catch (e) { /* sem armazenamento: o tema vale só nesta visita */ }
  }
  $('btn-tema').setAttribute('aria-label', tema === 'light'
    ? 'Tema claro ativo. Mudar para o tema escuro'
    : 'Tema escuro ativo. Mudar para o tema claro');
  if (grafico) {
    pintarMedidor(coresDoTema());
    grafico.update('none');
  }
  if (particulas) particulas.medir();
}

function aplicarFicha(d) {
  casoDemo = d.cenario || null;
  $('empresa').value = d.empresa;
  $('setor').value = d.setor;
  $('porte').value = d.porte;
  $('software').value = d.software;
  Object.entries(d.respostas).forEach(([id, nivel]) => {
    document.querySelector(`input[name="${id}"][value="${nivel}"]`).checked = true;
  });
  atualizar();
}

/* ---------- Abertura chamativa e modo evento ---------- */

/* Anel da logo como medidor: um quadrante por pilar, na mesma ordem do laudo */
const ARCOS = ['M528 62 A439 439 0 0 1 938 472', 'M938 528 A439 439 0 0 1 528 938', 'M472 938 A439 439 0 0 1 62 528', 'M62 472 A439 439 0 0 1 472 62'];

function criarAnel(caixa) {
  const arco = (classe, i) => `<path class="${classe} q${i + 1}" d="${ARCOS[i]}" pathLength="100"${classe === 'valor-q' ? ' stroke-dasharray="0 100"' : ''}/>`;
  caixa.classList.add('anel');
  caixa.innerHTML = `
    <svg class="anel-svg" viewBox="0 0 1000 1000" aria-hidden="true" focusable="false">
      <circle class="circulo" cx="500" cy="500" r="345"/>
      <g>${ARCOS.map((_, i) => arco('trilho-q', i)).join('')}</g>
      <g class="valores">${ARCOS.map((_, i) => arco('valor-q', i)).join('')}</g>
      <path class="marcas" d="M500 30V92M500 908V970M30 500H92M908 500H970"/>
    </svg>
    ${PILARES.map((p, i) => `<p class="anel-q q${i + 1}" aria-hidden="true"><b>0%</b>${esc(p.eixo)}</p>`).join('')}
    <div class="anel-centro" aria-hidden="true"><p class="anel-num"><span>0</span><small>%</small></p><p class="anel-rotulo">Maturidade digital</p></div>`;
  const valores = [...caixa.querySelectorAll('.valor-q')];
  const notas = [...caixa.querySelectorAll('.anel-q b')];
  const numero = caixa.querySelector('.anel-num span');
  return {
    mostrar(r) {
      r.pilares.forEach((p, i) => {
        valores[i].style.strokeDasharray = `${p.nota} 100`;
        notas[i].textContent = `${p.nota}%`;
      });
      contar(numero, r.geral, { duracao: 1000 });
    }
  };
}

function exemploAleatorio(estado) {
  const d = gerarDemo(estado);
  return { d, r: calcular(d.respostas) };
}

/* Medidor ao vivo na abertura: troca de empresa fictícia a cada 5 segundos */
const heroiSorteio = { nomes: null, ultimoCenario: null };
let anelHeroi = null;
let heroiVisivel = true;

function trocarExemploDaAbertura() {
  const { d, r } = exemploAleatorio(heroiSorteio);
  anelHeroi.mostrar(r);
  $('vivo-empresa').textContent = d.empresa;
  $('vivo-estagio').textContent = r.estagio.nome;
}

function iniciarAbertura() {
  anelHeroi = criarAnel(document.querySelector('#vivo [data-anel]'));
  trocarExemploDaAbertura();
  new IntersectionObserver(([e]) => { heroiVisivel = e.isIntersecting; }).observe($('abertura'));
  /* Com movimento reduzido, o exemplo fica parado */
  if (!semMovimento) {
    setInterval(() => {
      if (heroiVisivel && !document.hidden && $('vitrine').hidden) trocarExemploDaAbertura();
    }, 5000);
  }
}

/* Faixa rolante: a lista aparece duas vezes para o laço não ter emenda */
function montarFaixa() {
  const estado = { nomes: new Set(), ultimoCenario: null };
  const itens = Array.from({ length: 14 }, () => {
    const { d, r } = exemploAleatorio(estado);
    const risco = r.riscos.length ? `<span class="faixa-risco">risco: ${esc(RISCOS_NOME[r.riscos[0].id])}</span>` : '';
    return `<span class="faixa-item"><b>${esc(d.empresa)}</b><span class="faixa-nota">${r.geral}%</span><span>${esc(r.estagio.nome)}</span>${risco}</span>`;
  }).join('');
  $('faixa').innerHTML = itens + itens;
}

/* Partículas de dados orbitando o medidor da abertura (desligadas com movimento reduzido) */
function iniciarParticulas() {
  const tela = $('particulas');
  const ctx = tela.getContext && tela.getContext('2d');
  if (semMovimento || !ctx) { tela.remove(); return null; }
  const abertura = $('abertura');
  let w = 0, h = 0, cx = 0, cy = 0, raio = 0, cor = '#39E3FF', quadro = 0;
  const pontos = Array.from({ length: 70 }, () => ({
    angulo: aleatorio() * Math.PI * 2,
    distancia: .55 + aleatorio() * 1.1,
    velocidade: (aleatorio() * .6 + .15) * (aleatorio() < .5 ? -1 : 1) / 1000,
    fase: aleatorio() * 6,
    tamanho: aleatorio() * 1.6 + .6
  }));

  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const caixa = abertura.getBoundingClientRect();
    const anel = document.querySelector('#vivo .anel').getBoundingClientRect();
    w = caixa.width; h = caixa.height;
    tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = anel.left - caixa.left + anel.width / 2;
    cy = anel.top - caixa.top + anel.height / 2;
    raio = anel.width / 2;
    cor = getComputedStyle(document.documentElement).getPropertyValue('--ciano').trim() || cor;
  }

  function desenhar(agora) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = cor;
    for (const p of pontos) {
      const a = p.angulo + agora * p.velocidade;
      const d = raio * p.distancia;
      ctx.globalAlpha = .14 + .34 * (.5 + .5 * Math.sin(agora / 900 + p.fase));
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .94, p.tamanho, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    quadro = requestAnimationFrame(desenhar);
  }

  medir();
  new ResizeObserver(medir).observe(abertura);
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(quadro);
    if (e.isIntersecting) quadro = requestAnimationFrame(desenhar);
  }).observe(abertura);
  return { medir };
}

/* Confete nas cores dos pilares quando o laudo chega a Líder Digital */
function comemorar() {
  if (semMovimento) return;
  const caixa = document.querySelector('.medidor').getBoundingClientRect();
  if (caixa.bottom < 0 || caixa.top > window.innerHeight) return;
  const cores = coresDoTema().pilares;
  const lote = document.createDocumentFragment();
  for (let i = 0; i < 48; i++) {
    const c = document.createElement('i');
    const angulo = aleatorio() * Math.PI * 2;
    const forca = 120 + aleatorio() * 280;
    c.className = 'confete';
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = `left:${caixa.left + caixa.width / 2}px;top:${caixa.top + caixa.height / 2}px;--c:${cores[i % 4]};`
      + `--dx:${Math.cos(angulo) * forca}px;--sobe:${Math.sin(angulo) * forca * .6 - 120}px;--cai:${Math.sin(angulo) * forca * .4 + 280}px;`
      + `--r:${(aleatorio() * 2 - 1) * 720}deg;--d:${aleatorio() * .15}s`;
    lote.appendChild(c);
  }
  document.body.appendChild(lote);
  setTimeout(() => document.querySelectorAll('.confete').forEach(c => c.remove()), 2400);
}

/* Modo evento: tela cheia, cursor escondido e vitrine depois de um tempo sem uso.
   ?evento liga o modo ao abrir a página; ?ocioso=30 muda o tempo de espera, em segundos. */
const parametros = new URLSearchParams(location.search);
const OCIOSO_MS = (Number(parametros.get('ocioso')) || 45) * 1000;
const CICLO_MS = 8000;
const vitrineSorteio = { nomes: null, ultimoCenario: null };
let modoEvento = false;
let anelVitrine = null;
let esperaOcioso = 0, esperaCursor = 0, esperaCiclo = 0, digitacao = 0;
let pontoInicial = null;
const vitrineAberta = () => !$('vitrine').hidden;

function entrarTelaCheia() {
  const raiz = document.documentElement;
  const pedir = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
  if (!pedir || document.fullscreenElement || document.webkitFullscreenElement) return;
  try {
    const promessa = pedir.call(raiz);
    if (promessa && promessa.catch) promessa.catch(() => {});
  } catch (e) { /* o navegador recusou a tela cheia: o modo evento segue sem ela */ }
}

function sairTelaCheia() {
  const sair = document.exitFullscreen || document.webkitExitFullscreen;
  if (!sair || !(document.fullscreenElement || document.webkitFullscreenElement)) return;
  try {
    const promessa = sair.call(document);
    if (promessa && promessa.catch) promessa.catch(() => {});
  } catch (e) { /* nada a fazer */ }
}

function ativarModoEvento(ligar, { telaCheia = true } = {}) {
  modoEvento = ligar;
  $('btn-evento').setAttribute('aria-pressed', String(ligar));
  if (ligar) {
    if (telaCheia) entrarTelaCheia();
    marcarAtividade();
    return;
  }
  clearTimeout(esperaOcioso);
  clearTimeout(esperaCursor);
  document.documentElement.classList.remove('cursor-oculto');
  if (vitrineAberta()) sairVitrine();
  sairTelaCheia();
}

function marcarAtividade() {
  if (!modoEvento) return;
  clearTimeout(esperaOcioso);
  esperaOcioso = setTimeout(entrarVitrine, OCIOSO_MS);
  document.documentElement.classList.remove('cursor-oculto');
  clearTimeout(esperaCursor);
  esperaCursor = setTimeout(() => document.documentElement.classList.add('cursor-oculto'), 3000);
}

function digitar(el, texto) {
  clearInterval(digitacao);
  if (semMovimento) { el.textContent = texto; return; }
  let n = 0;
  el.textContent = '';
  digitacao = setInterval(() => {
    el.textContent = texto.slice(0, ++n);
    if (n >= texto.length) clearInterval(digitacao);
  }, 32);
}

function cicloDaVitrine() {
  const { d, r } = exemploAleatorio(vitrineSorteio);
  digitar($('v-empresa'), d.empresa);
  $('v-identificacao').textContent = `${SETORES[d.setor].nome}, ${PORTES[d.porte].toLowerCase()} colaboradores`;
  $('v-historia').textContent = `Cenário ${d.cenario.nome}. ${d.cenario.historia}`;
  $('v-estagio').textContent = r.estagio.nome;
  $('v-risco').hidden = r.riscos.length === 0;
  $('v-risco').textContent = r.riscos.length ? `Risco crítico: ${juntar(r.riscos.map(q => RISCOS_NOME[q.id]))}.` : '';
  const primeira = r.acoes.find(a => a.nivel < 3);
  $('v-acao').innerHTML = primeira
    ? `<strong>Primeira ação:</strong> ${esc(primeira.q.rec[primeira.nivel].t)}`
    : '<strong>Sem pendências:</strong> manter as boas práticas de cada pilar.';
  anelVitrine.mostrar(r);
  const barra = $('v-progresso');
  barra.style.setProperty('--ciclo', `${CICLO_MS}ms`);
  barra.classList.remove('correndo');
  void barra.offsetWidth;
  barra.classList.add('correndo');
  esperaCiclo = setTimeout(cicloDaVitrine, CICLO_MS);
}

function entrarVitrine() {
  if (!modoEvento || vitrineAberta()) return;
  /* Privacidade: quem chega depois não vê as respostas de quem saiu */
  casoDemo = null;
  $('ficha').reset();
  $('ficha').hidden = false;
  irPara(0, { focar: false });
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (!anelVitrine) anelVitrine = criarAnel(document.querySelector('#vitrine [data-anel]'));
  pontoInicial = null;
  $('vitrine').hidden = false;
  document.documentElement.classList.add('cursor-oculto');
  cicloDaVitrine();
}

function sairVitrine() {
  clearTimeout(esperaCiclo);
  clearInterval(digitacao);
  $('vitrine').hidden = true;
  marcarAtividade();
  $('btn-comecar').focus({ preventScroll: true });
}

function iniciarModoEvento() {
  $('btn-evento').addEventListener('click', () => ativarModoEvento(!modoEvento));
  /* Na vitrine, o toque ou clique só fecha a vitrine: não chega aos botões de baixo */
  $('vitrine').addEventListener('click', sairVitrine);
  window.addEventListener('keydown', e => {
    if (vitrineAberta()) {
      e.preventDefault();
      e.stopImmediatePropagation();
      sairVitrine();
      return;
    }
    const digitandoTexto = ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) && e.target.type !== 'radio';
    if (!digitandoTexto && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'f' || e.key === 'F')) {
      ativarModoEvento(!modoEvento);
    }
  }, true);
  window.addEventListener('wheel', () => { if (vitrineAberta()) sairVitrine(); }, { passive: true });
  /* Alguns navegadores disparam pointermove quando o layout muda sob o cursor parado; só conta movimento real */
  window.addEventListener('pointermove', e => {
    if (!vitrineAberta()) { marcarAtividade(); return; }
    if (!pontoInicial) { pontoInicial = { x: e.clientX, y: e.clientY }; return; }
    if (Math.hypot(e.clientX - pontoInicial.x, e.clientY - pontoInicial.y) > 12) sairVitrine();
  }, { passive: true });
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(tipo => {
    window.addEventListener(tipo, () => { if (!vitrineAberta()) marcarAtividade(); }, { passive: true });
  });
  if (parametros.has('evento')) ativarModoEvento(true, { telaCheia: false });
}

/* Eventos */

montarFormulario();
irPara(0, { focar: false });
iniciarAbertura();
montarFaixa();
particulas = iniciarParticulas();
iniciarModoEvento();

let proximoPasso = 0;
function avancarEmSeguida() {
  clearTimeout(proximoPasso);
  proximoPasso = setTimeout(avancar, semMovimento ? 0 : 300);
}

/* Qualquer edição manual transforma o caso exemplo numa ficha da pessoa */
const editarFicha = () => { casoDemo = null; atualizar(); };
$('ficha').addEventListener('input', editarFicha);
$('ficha').addEventListener('change', editarFicha);
$('ficha').addEventListener('submit', e => e.preventDefault());
$('ficha').addEventListener('click', e => {
  const opcao = e.target.closest('.opcao');
  if (opcao && e.target.tagName !== 'INPUT') avancarEmSeguida();
  const atalho = e.target.closest('[data-ir]');
  if (atalho) irPara(Number(atalho.dataset.ir));
});
document.addEventListener('keydown', e => {
  const digitando = ['INPUT', 'SELECT'].includes(e.target.tagName) && e.target.type !== 'radio';
  if ($('ficha').hidden || passo === 0 || digitando || !/^[1-4]$/.test(e.key)) return;
  const q = PERGUNTAS[passo - 1];
  document.querySelector(`input[name="${q.id}"][value="${Number(e.key) - 1}"]`).checked = true;
  editarFicha();
  avancarEmSeguida();
});
$('btn-avancar').addEventListener('click', avancar);
$('btn-voltar').addEventListener('click', () => irPara(passo - 1));
$('btn-comecar').addEventListener('click', () => abrirFicha(0));
$('btn-demo').addEventListener('click', () => {
  aplicarFicha(gerarDemo());
  $('ficha').hidden = true;
  $('laudo').scrollIntoView();
});
$('btn-alterar').addEventListener('click', () => abrirFicha(1));
$('btn-limpar').addEventListener('click', () => {
  casoDemo = null;
  $('ficha').reset();
  abrirFicha(0);
});
$('btn-imprimir').addEventListener('click', () => window.print());
mostrarContador();

aplicarTema(temaAtual());
$('btn-tema').addEventListener('click', () => aplicarTema(temaAtual() === 'light' ? 'dark' : 'light', { salvar: true }));
/* Enquanto a pessoa não escolher um tema, o site acompanha o sistema */
const temaDoSistema = window.matchMedia('(prefers-color-scheme: light)');
const seguirSistema = e => { if (!lerTemaSalvo()) aplicarTema(e.matches ? 'light' : 'dark'); };
if (temaDoSistema.addEventListener) temaDoSistema.addEventListener('change', seguirSistema);
/* O laudo sai sempre claro na impressão: o medidor é redesenhado com as cores do tema claro */
let temaAntesDeImprimir = null;
window.addEventListener('beforeprint', () => {
  temaAntesDeImprimir = temaAtual();
  if (temaAntesDeImprimir !== 'light') aplicarTema('light');
});
window.addEventListener('afterprint', () => {
  if (temaAntesDeImprimir && temaAntesDeImprimir !== temaAtual()) aplicarTema(temaAntesDeImprimir);
  temaAntesDeImprimir = null;
});

/* Entrada da logo */
function tocarEntrada() {
  const raiz = document.documentElement;
  const intro = $('intro');
  if (semMovimento) {
    intro.remove();
    raiz.classList.remove('intro', 'marca-oculta');
    return;
  }

  let encerrada = false;
  let cronometro;
  const encerrar = () => {
    if (encerrada) return;
    encerrada = true;
    clearTimeout(cronometro);
    window.removeEventListener('keydown', encerrar);
    intro.classList.add('rodando');
    raiz.classList.remove('intro');

    const marca = $('intro-marca');
    const de = marca.getBoundingClientRect();
    const para = $('marca-cabecalho').getBoundingClientRect();
    const escala = para.width / de.width;
    intro.classList.add('voando');
    marca.style.transform = `translate(${para.left - de.left}px, ${para.top - de.top}px) scale(${escala})`;
    setTimeout(() => {
      raiz.classList.remove('marca-oculta');
      intro.remove();
    }, 800);
  };

  const imagens = [...intro.querySelectorAll('img')].map(img => img.decode().catch(() => {}));
  const limite = new Promise(pronto => setTimeout(pronto, 900));
  Promise.race([Promise.all(imagens), limite]).then(() => {
    if (encerrada) return;
    intro.classList.add('rodando');
    cronometro = setTimeout(encerrar, 2500);
  });
  intro.addEventListener('click', encerrar);
  window.addEventListener('keydown', encerrar);
}

tocarEntrada();

/* Os anéis giram com a rolagem, como um mostrador */
if (!semMovimento) {
  let quadro = 0;
  window.addEventListener('scroll', () => {
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(() => document.documentElement.style.setProperty('--giro', `${window.scrollY * .12}deg`));
  }, { passive: true });
}
