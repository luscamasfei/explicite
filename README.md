<p align="center"><img src="logo.png" alt="Explicite" width="440"></p>

# 🚀 Explicite — Consultoria em Transformação Digital

🌐 **Português** | [English](README.en.md)

🔗 **Acesse o Aplicativo Online (GitHub Pages):** [Clique aqui para abrir o App](https://luscamasfei.github.io/explicite/)

## 👥 Especialistas Responsáveis (Autores)
- **Lucas Maffei**
- **Vinicius De Marco Rodrigues**
- **Matheus Pereira**
- **Thales Monteiro**
- **Unidade Curricular:** Exploração Digital e Fundamentos Tecnológicos (Objetos de Conhecimento 05 e 06)

---

## 🎯 1. O Problema Empresarial e Objetivo do Aplicativo

Pequenas e médias empresas sabem que precisam modernizar a operação, mas não sabem por onde começar: mantêm um computador comum como servidor, controlam vendas em planilhas soltas, usam IA sem método e compartilham senhas. O Explicite é a **Opção B, Diagnóstico 360º de Maturidade Digital**. Com 8 perguntas, ele calcula o Índice de Maturidade Digital (0 a 100%), classifica a empresa em um de quatro estágios (Iniciante, Em Transição, Conectada ou Líder Digital) e emite um laudo com um plano de ação priorizado.

## 🏛 2. Os 4 Pilares de Boas Práticas Aplicados no Diagnóstico

- **☁ Infraestrutura e Migração para a Nuvem:** avalia onde os sistemas rodam e como é feito o backup. Indica SaaS, PaaS ou IaaS conforme o tipo de software da empresa (de mercado, sob medida ou legado) e recomenda backup 3-2-1, teste de restauração, redundância de link e FinOps.
- **🔄 Sistemas Empresariais (ERP/CRM) e Fluxo de Dados:** avalia a integração entre as áreas e o uso de indicadores. Orienta a saída das planilhas, a integração de CRM e ERP por API, a fonte única de dados e os dashboards gerenciais.
- **🤖 IA Generativa e Automação No-Code:** avalia o tratamento de tarefas repetitivas e o uso de IA pela equipe. Orienta o mapeamento de gargalos, os pilotos com ganho medido e a revisão humana (human-in-the-loop) contra alucinações.
- **🛡 Governança, Ética e Segurança Digital (LGPD):** avalia o controle de acesso e o tratamento de dados pessoais. Recomenda MFA, menor privilégio, política de uso de IA, anonimização e adequação à LGPD, com ajustes para setor e porte.

### Regras do motor de cálculo

| Regra | Como funciona |
| :--- | :--- |
| Pontuação | Cada resposta vale de 0 a 3 pontos. Pilar = soma das 2 perguntas ÷ 6. Índice geral = soma das 8 perguntas ÷ 24. |
| Estágios | Iniciante até 34%, Em Transição de 35% a 59%, Conectada de 60% a 84%, Líder Digital a partir de 85%. |
| Trava de risco | Sem backup, com senhas compartilhadas ou com dados pessoais em IA pública, o estágio fica limitado a Em Transição, seja qual for a nota. |
| Prioridade das ações | Peso = pontos que faltam na pergunta, em dobro nas perguntas críticas (backup, acesso e LGPD). Peso 4 ou mais: até 30 dias. Peso 2 ou 3: 30 a 90 dias. Peso 1: 90 a 180 dias. |
| Personalização | O texto muda conforme a resposta de cada pergunta, o setor, o número de colaboradores e o tipo de software. |

### Requisitos atendidos

| Requisito | Implementação |
| :--- | :--- |
| RF01 Identificação | Nome, setor, colaboradores e software principal. |
| RF02 Coleta por pilares | 8 perguntas, 2 por pilar, uma por tela, com atalhos de teclado. |
| RF03 Motor de score | Nota geral e sub-notas em JavaScript, sem recarregar a página. |
| RF04 Dashboard | Medidor circular dinâmico (Chart.js), com um quadrante e uma nota por pilar. |
| RF05 Laudo | Plano de boas práticas gerado a partir das respostas. |
| RF06 Demo e exportação | "Carregar caso exemplo" gera, a cada clique, uma empresa fictícia nova a partir de 9 cenários realistas, como "Legado em risco", "IA sem política" e "Depois do ransomware". Cada cenário tem uma tendência de nota por pilar, e as respostas variam em torno dela, sempre de 0 a 3. O nome não se repete na sessão, o cenário não se repete em seguida e o laudo informa o cenário e sua história. A trava de risco aparece só em alguns cenários. "Imprimir / salvar laudo em PDF" usa `window.print()`. |
| Tema claro e escuro | Botão de sol e lua no cabeçalho. Na primeira visita, segue a preferência do sistema (`prefers-color-scheme`), e o tema é aplicado antes da pintura, sem piscar. As cores dos dois temas têm contraste WCAG AA, o medidor é redesenhado na troca e a impressão sai sempre clara. |
| Abertura para convenção | Medidor ao vivo com empresas fictícias que mudam a cada 5 segundos, QR code para fazer o diagnóstico no celular, faixa rolante de diagnósticos, partículas em volta do medidor e um laudo com carimbo do estágio e confete para Líder Digital. A seção "Quem fez" apresenta a equipe. |
| Modo evento | Botão no cabeçalho ou tecla F: tela cheia, cursor escondido e, depois de 45 segundos sem uso, uma vitrine automática com casos fictícios. A vitrine apaga a ficha de quem saiu e fecha com qualquer toque ou tecla. Abrir com `?evento` liga o modo, e `?ocioso=30` muda o tempo de espera. |
| RNF01 Nuvem estática | Roda 100% no navegador a partir do `index.html`, com Tailwind e Chart.js por CDN e sem etapa de build. CSS e JavaScript ficam em arquivos próprios (ver Estrutura do Repositório). |
| RNF02 Responsivo | Layout testado em computador e celular, inclusive em 390 px de largura, nos dois temas. |
| RNF03 Privacy by Design | O nome da empresa nunca sai do navegador. Cada laudo gera um registro anônimo no Supabase (região São Paulo) só para contar o uso; setor, porte e respostas são gravados apenas com autorização (caixa no cadastro) e alimentam o comparativo do setor, exibido a partir de 5 diagnósticos. Casos exemplo e testes automatizados não gravam nada. O banco só aceita inserções (RLS) e ninguém de fora lê os registros. A preferência de tema fica no `localStorage`. O aviso está no rodapé. |
| RNF04 Documentação | Este arquivo. |

### Estrutura do Repositório

```text
├── index.html              Estrutura da página e script que aplica o tema
├── style.css               Identidade visual, temas, animações e impressão
├── app.js                  Perguntas, motor de cálculo, caso exemplo, laudo, gráfico e tema
├── tailwind.config.js      Cores e fontes do Tailwind
├── logo.png                Logo original
├── logo-anel.png           Camada do anel, usada nas animações
├── logo-e.png              Camada do E, usada nas animações
├── logo-nome.png           Nome em versão clara, para fundo escuro
├── logo-nome-escuro.png    Nome em versão escura, para fundo claro
├── favicon.png             Ícone da aba do navegador
├── qr-site.svg             QR code do site, gerado uma vez e salvo como arquivo
├── package.json            Dependência dos testes (o site não usa)
├── supabase/               schema.sql (tabela, RLS e funções) e consultas.sql (relatórios da equipe)
├── tests/                  Testes Playwright em Chromium, Firefox e WebKit
├── .github/workflows/      Workflow que roda os testes a cada push
├── README.md               Documentação em português
└── README.en.md            Documentação em inglês
```

## 🛠 3. IAs Generativas e Ferramentas Utilizadas

| Ferramenta / IA | Como foi utilizada no projeto |
| :--- | :--- |
| **Claude Code (Claude Opus 5.5)** | Leitura dos PDFs da aula, definição das perguntas, pesos e regras de negócio, redação das recomendações, geração do código HTML/JS, testes automatizados e rascunho deste README. |
| **TailwindCSS & Chart.js (CDN)** | Base de estilos e medidor dinâmico de maturidade. |
| **GitHub & GitHub Pages** | Versionamento de código e publicação em nuvem estática (PaaS/CDN). |
| **Playwright & GitHub Actions** | Testes de ponta a ponta em Chromium, Firefox e WebKit, executados a cada push. Para rodar localmente: `npm install`, `npm run test:instalar` e `npm test`. |

## 🧠 4. Diário de Construção: Como Construímos e Refinamos o App

1. **Concepção e Engenharia de Prompt:** em vez de digitar um prompt, enviamos à IA os dois PDFs da aula (apresentação e guia de requisitos), que incluem o Prompt Mestre. A IA escolheu a Opção B por ser a que o Prompt Mestre descreve e foi além dele em três pontos: a trava de risco, a indicação de SaaS, PaaS ou IaaS pelo tipo de software e as recomendações por setor e porte.
2. **Ajustes e Refinamentos Técnicos:** durante a construção, pedimos para renomear o aplicativo com o prompt `O nome do aplicativo tem que ser "Explicite"`. Com isso, mudaram o título, o logo, o carimbo do laudo e o prefixo do protocolo. Depois da primeira publicação, pedimos `Deixe o site o mais bonito possível utilizando CSS e JavaScript`. A IA criou um conceito visual ligado ao nome do app: tarjas que se abrem a cada resposta, marca-texto, carimbo com textura de tinta e contagem animada das notas, respeitando quem prefere menos movimento. Por fim, pedimos `Deixe o repositorio mais organizado separando o CSS em outro arquivo e o js em outro arquivo também`, o que tirou CSS e JavaScript do `index.html`. Depois, adicionamos a logo oficial, separada em camadas para a animação de entrada, e passamos a usar Conventional Commits. Por último, pedimos um visual mais moderno e minimalista: a ficha passou a mostrar uma pergunta por vez e o gráfico virou o anel da logo, com um quadrante por pilar. Os testes automatizados em Chromium, Firefox e WebKit conferiram os cálculos, a trava de risco, a atualização do laudo e o layout em computadores, celulares e tablets simulados.
3. **Junção com o Jumbitos:** o Explicite passou a ser o site principal do projeto e incorporou funcionalidades de outro app da equipe, o Jumbitos, com o pedido `Quero trazer algumas funcionalidades do Jumbitos para o Explicite, mantendo a identidade do Explicite`. O Jumbitos serviu só de referência: nenhum arquivo ou elemento visual dele foi copiado. O caso exemplo deixou de mostrar sempre a mesma empresa e o mesmo risco crítico. Agora, cada clique sorteia um de nove cenários realistas, com uma história curta e respostas que variam em torno da tendência de cada pilar, e a trava de risco aparece só quando o cenário justifica. O site também ganhou um tema claro, com alternância no cabeçalho, que segue a preferência do sistema na primeira visita. A impressão do laudo continua sempre clara. Por fim, os testes automatizados entraram no repositório (pasta `tests/`) e passaram a rodar no GitHub Actions a cada push.
4. **Versão para convenção:** para apresentar o site num estande, pedimos `Preciso que deixe a página do site principal mais chamativa`. A abertura passou a mostrar o produto funcionando, com um medidor ao vivo, um QR code e uma faixa rolante de diagnósticos fictícios. O modo evento transforma a tela numa vitrine automática quando ninguém está usando e apaga as respostas de quem saiu, mantendo o Privacy by Design.
5. **Principal Aprendizado:** Fiquei surpreso com a capacidade da IA de criar uma página inteira, com qualidade acima da média e em pouco tempo, a partir de instruções simples como "faça um site bonito, seja criativo e coloque no GitHub". Mas percebi que isso só funcionou porque a IA tinha acesso ao PDF do professor, com todos os requisitos bem definidos. Ou seja, mesmo desenvolvendo via Vibe Coding, o pensamento humano continua essencial: é ele que define o problema, organiza as regras e decide se o resultado faz sentido. A IA acelera muito o trabalho, mas a ideia e a direção ainda precisam vir de quem entende o que quer construir.
