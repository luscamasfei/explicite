// Testes de ponta a ponta do Explicite. Rodam em Chromium, Firefox e WebKit (ver playwright.config.js).
const { test, expect } = require('@playwright/test');

/* Abre o site sem a animação de entrada e registra erros do navegador */
async function abrir(page, { movimento = false } = {}) {
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  page.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  if (!movimento) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  return erros;
}

const semRolagemLateral = page => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const corDoPrimeiroPilar = page => page.evaluate(() => grafico.data.datasets[0].backgroundColor[0]);

test.describe('motor de cálculo', () => {
  test('aplica notas, estágios e a trava de risco', async ({ page }) => {
    await abrir(page);
    const r = await page.evaluate(() => {
      const tudo = n => Object.fromEntries(PERGUNTAS.map(q => [q.id, n]));
      const semBackup = calcular({ ...tudo(3), backup: 0 });
      const zero = calcular(tudo(0));
      const max = calcular(tudo(3));
      return {
        semBackup: [semBackup.geral, semBackup.estagio.nome, semBackup.travado],
        zero: [zero.geral, zero.estagio.nome, zero.riscos.length],
        max: [max.geral, max.estagio.nome, max.riscos.length]
      };
    });
    expect(r.semBackup).toEqual([88, 'Em Transição', true]);
    expect(r.zero).toEqual([0, 'Iniciante', 3]);
    expect(r.max).toEqual([100, 'Líder Digital', 0]);
  });

  test('preenchimento manual com atalhos de teclado gera o laudo', async ({ page }) => {
    const erros = await abrir(page);
    await page.click('#btn-comecar');
    await page.fill('#empresa', 'Padaria Teste');
    await page.selectOption('#setor', 'varejo');
    await page.selectOption('#porte', '1');
    await page.selectOption('#software', 'pronto');
    await page.click('#btn-avancar');
    for (let i = 1; i <= 8; i++) {
      await expect(page.locator('#dica')).toHaveText(`${i} de 8`);
      await page.keyboard.press('4');
    }
    await expect(page.locator('#laudo')).toBeVisible();
    await expect(page.locator('#titulo-laudo')).toHaveText('Padaria Teste');
    await expect(page.locator('#l-estagio')).toHaveText('Líder Digital');
    await expect(page.locator('#l-caso')).toBeHidden();
    expect(erros).toEqual([]);
  });
});

test.describe('caso exemplo aleatório', () => {
  test('10 cliques geram 10 empresas fictícias diferentes, sem erros', async ({ page }) => {
    const erros = await abrir(page);
    const nomes = [];
    for (let i = 0; i < 10; i++) {
      await page.click('#btn-demo');
      await expect(page.locator('#laudo')).toBeVisible();
      nomes.push(await page.locator('#titulo-laudo').textContent());
      await expect(page.locator('#l-caso')).toContainText('Caso exemplo fictício · cenário');
    }
    expect(new Set(nomes).size).toBe(10);
    for (const nome of nomes) expect(nome).toMatch(/\(fictícia\)$/);
    expect(erros).toEqual([]);
  });

  test('a trava de risco aparece em alguns casos, não em todos', async ({ page }) => {
    await abrir(page);
    let comRisco = 0;
    const total = 40;
    for (let i = 0; i < total; i++) {
      await page.click('#btn-demo');
      if (await page.locator('#l-trava').isVisible()) comRisco++;
    }
    expect(comRisco).toBeGreaterThan(0);
    expect(comRisco).toBeLessThan(total);
  });

  test('o gerador respeita a escala, a coerência e a não repetição', async ({ page }) => {
    await abrir(page);
    const r = await page.evaluate(() => {
      const problemas = [];
      let anterior = null;
      for (let i = 0; i < 300; i++) {
        const d = gerarDemo();
        const valores = PERGUNTAS.map(q => d.respostas[q.id]);
        if (valores.some(v => !Number.isInteger(v) || v < 0 || v > 3)) problemas.push(`escala: ${d.empresa}`);
        if (d.respostas.usoia === 1 && d.respostas.lgpd === 0) problemas.push(`IA: ${d.empresa}`);
        if (!SETORES[d.setor] || !SOFTWARES[d.software] || PORTES[d.porte] === undefined) problemas.push(`cadastro: ${d.empresa}`);
        if (d.cenario.nome === anterior) problemas.push(`cenário repetido: ${d.cenario.nome}`);
        anterior = d.cenario.nome;
      }
      return { problemas, nomes: sorteio.nomes.size };
    });
    expect(r.problemas).toEqual([]);
    expect(r.nomes).toBe(300);
  });

  test('editar a ficha remove a indicação de caso exemplo', async ({ page }) => {
    await abrir(page);
    await page.click('#btn-demo');
    await expect(page.locator('#l-caso')).toBeVisible();
    await page.click('#btn-alterar');
    await page.keyboard.press('2');
    await expect(page.locator('#l-caso')).toBeHidden();
  });
});

test.describe('tema claro e escuro', () => {
  test.describe('primeira visita com sistema claro', () => {
    test.use({ colorScheme: 'light' });
    test('segue prefers-color-scheme', async ({ page }) => {
      await abrir(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      await expect(page.locator('#marca-cabecalho .so-claro')).toBeVisible();
      await expect(page.locator('#marca-cabecalho .so-escuro')).toBeHidden();
    });
  });

  test.describe('primeira visita com sistema escuro', () => {
    test.use({ colorScheme: 'dark' });

    test('segue prefers-color-scheme', async ({ page }) => {
      await abrir(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(6, 22, 25)');
    });

    test('alterna no formulário e no laudo e mantém a escolha ao recarregar', async ({ page }) => {
      const erros = await abrir(page);
      const botao = page.locator('#btn-tema');
      await expect(botao).toHaveAttribute('aria-label', /escuro ativo/);

      await botao.click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      await expect(botao).toHaveAttribute('aria-label', /claro ativo/);
      expect(await page.evaluate(() => localStorage.getItem('explicite-tema'))).toBe('light');

      await page.click('#btn-comecar');
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(244, 248, 249)');

      await page.click('#btn-demo');
      expect(await corDoPrimeiroPilar(page)).toBe('#0A85A8');
      await botao.click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      expect(await corDoPrimeiroPilar(page)).toBe('#39E3FF');
      await botao.click();

      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      expect(erros).toEqual([]);
    });

    test('a impressão sai sempre no tema claro', async ({ page }) => {
      await abrir(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await page.click('#btn-demo');

      await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
      expect(await corDoPrimeiroPilar(page)).toBe('#0A85A8');
      await page.emulateMedia({ media: 'print' });
      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      await expect(page.locator('#titulo-laudo')).toHaveCSS('color', 'rgb(11, 33, 38)');
      await expect(page.locator('#l-caso')).toBeVisible();
      await expect(page.locator('#ficha')).toBeHidden();

      await page.emulateMedia({ media: 'screen' });
      await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      expect(await corDoPrimeiroPilar(page)).toBe('#39E3FF');
    });
  });
});

test.describe('abertura para a convenção', () => {
  test('mostra medidor ao vivo, QR code, faixa rolante e a equipe', async ({ page }) => {
    const erros = await abrir(page);
    await expect(page.locator('#vivo .anel-num span')).toHaveText(/^\d{1,3}$/);
    await expect(page.locator('#vivo-empresa')).toHaveText(/\(fictícia\)$/);
    expect(await page.locator('.abertura .qr img').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(page.locator('#faixa .faixa-item')).toHaveCount(28);
    await expect(page.locator('#equipe li')).toHaveCount(4);
    await expect(page.locator('#equipe')).toContainText('Vinicius De Marco Rodrigues');
    expect(erros).toEqual([]);
  });

  test('o laudo de Líder Digital solta confete', async ({ page }) => {
    await abrir(page, { movimento: true });
    await expect(page.locator('#intro')).toHaveCount(0, { timeout: 10000 });
    await page.evaluate(() => {
      aplicarFicha({ empresa: 'Teste', setor: 'varejo', porte: 1, software: 'pronto', respostas: Object.fromEntries(PERGUNTAS.map(q => [q.id, 3])) });
      document.getElementById('ficha').hidden = true;
      document.getElementById('laudo').scrollIntoView({ behavior: 'instant' });
    });
    await expect(page.locator('#l-estagio')).toHaveText('Líder Digital');
    await expect(page.locator('.confete').first()).toBeAttached({ timeout: 4000 });
  });
});

test.describe('modo evento', () => {
  test('entra na vitrine sem uso, limpa a ficha e sai com uma tecla', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?evento&ocioso=2');
    await expect(page.locator('#btn-evento')).toHaveAttribute('aria-pressed', 'true');
    await page.fill('#empresa', 'Visitante anterior');
    await expect(page.locator('#vitrine')).toBeVisible({ timeout: 6000 });
    await expect(page.locator('#v-empresa')).toHaveText(/\(fictícia\)$/);
    expect(await page.inputValue('#empresa')).toBe('');

    await page.keyboard.press('Space');
    await expect(page.locator('#vitrine')).toBeHidden();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('o clique na vitrine só fecha a vitrine', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?evento&ocioso=1');
    await expect(page.locator('#vitrine')).toBeVisible({ timeout: 5000 });
    await page.dispatchEvent('#vitrine', 'click');
    await expect(page.locator('#vitrine')).toBeHidden();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('a tecla F liga e desliga o modo evento', async ({ page }) => {
    await abrir(page);
    const botao = page.locator('#btn-evento');
    await expect(botao).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('f');
    await expect(botao).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('f');
    await expect(botao).toHaveAttribute('aria-pressed', 'false');
  });
});

test.describe('layout e movimento', () => {
  test('no celular (390 px) não há rolagem horizontal nos dois temas', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await abrir(page);
    for (const tema of ['dark', 'light']) {
      if (await page.getAttribute('html', 'data-theme') !== tema) await page.click('#btn-tema');
      await page.evaluate(() => window.scrollTo(0, 0));
      expect(await semRolagemLateral(page), `abertura (${tema})`).toBe(true);
      await page.click('#btn-comecar');
      expect(await semRolagemLateral(page), `ficha (${tema})`).toBe(true);
      await page.click('#btn-demo');
      await expect(page.locator('#laudo')).toBeVisible();
      expect(await semRolagemLateral(page), `laudo (${tema})`).toBe(true);
    }
  });

  test('respeita prefers-reduced-motion', async ({ page }) => {
    await abrir(page);
    await expect(page.locator('#intro')).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveClass(/intro/);
    await page.click('#btn-comecar');
    await expect(page.locator('.passo.entrando')).toHaveCSS('animation-name', 'none');
    await expect(page.locator('#particulas')).toHaveCount(0);
    await expect(page.locator('.faixa-trilho')).toHaveCSS('animation-name', 'none');
    await expect(page.locator('.botao-chamativo')).toBeVisible();
    await page.click('#btn-demo');
    expect(await page.evaluate(() => grafico.options.animation.duration)).toBe(0);
  });

  test('com movimento, a entrada da logo toca e termina', async ({ page }) => {
    const erros = await abrir(page, { movimento: true });
    await expect(page.locator('#intro')).toHaveCount(1);
    await expect(page.locator('#intro')).toHaveCount(0, { timeout: 10000 });
    await expect(page.locator('html')).not.toHaveClass(/intro/);
    await expect(page.locator('#btn-comecar')).toBeVisible();
    expect(erros).toEqual([]);
  });
});

test.describe('estatísticas anônimas (Supabase simulado)', () => {
  /* Sobe o site apontando para um Supabase falso e guarda o que seria gravado */
  async function abrirComBanco(page) {
    const gravados = [];
    await page.addInitScript(() => {
      window.EXPLICITE_TESTA_SUPABASE = { url: 'https://teste.supabase.co', chave: 'sb_publishable_teste' };
    });
    await page.route('https://teste.supabase.co/**', async route => {
      const req = route.request();
      const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'content-type': 'application/json' };
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      if (req.url().endsWith('/rest/v1/diagnosticos')) { gravados.push(JSON.parse(req.postData())); return route.fulfill({ status: 201, headers: cors, body: '' }); }
      if (req.url().endsWith('/rpc/total_diagnosticos')) return route.fulfill({ status: 200, headers: cors, body: '42' });
      if (req.url().endsWith('/rpc/comparativo_setor')) {
        return route.fulfill({ status: 200, headers: cors, body: JSON.stringify([{ total: 12, media_geral: 55, media_infra: 60, media_sistemas: 50, media_ia: 40, media_gov: 70 }]) });
      }
      return route.fulfill({ status: 404, headers: cors, body: '{}' });
    });
    const erros = await abrir(page);
    return { gravados, erros };
  }

  async function responderTudo(page, tecla, { compartilhar = true } = {}) {
    await page.click('#btn-comecar');
    await page.fill('#empresa', 'Padaria Secreta');
    await page.selectOption('#setor', 'varejo');
    await page.selectOption('#porte', '1');
    await page.selectOption('#software', 'pronto');
    if (!compartilhar) await page.uncheck('#compartilhar');
    await page.click('#btn-avancar');
    for (let i = 1; i <= 8; i++) {
      await expect(page.locator('#dica')).toHaveText(`${i} de 8`);
      await page.keyboard.press(tecla);
    }
    await expect(page.locator('#laudo')).toBeVisible();
  }

  test('grava um registro anônimo, mostra contador e comparativo do setor', async ({ page }) => {
    const { gravados, erros } = await abrirComBanco(page);
    await expect(page.locator('#contador')).toHaveText('42 diagnósticos feitos com o Explicite');
    await responderTudo(page, '2');
    await expect(page.locator('#l-comparativo')).toContainText('12 empresas');
    expect(gravados).toHaveLength(1);
    expect(gravados[0]).toMatchObject({ origem: 'site', compartilhado: true, setor: 'varejo', porte: 1, nota_geral: 33, r_lgpd: 1 });
    expect(JSON.stringify(gravados[0])).not.toContain('Padaria');
    expect(erros).toEqual([]);
  });

  test('sem autorização, só conta o uso', async ({ page }) => {
    const { gravados } = await abrirComBanco(page);
    await responderTudo(page, '3', { compartilhar: false });
    await expect.poll(() => gravados.length).toBe(1);
    expect(gravados[0]).toEqual({ origem: 'site', versao: '2026.11', compartilhado: false });
  });

  test('caso exemplo não grava nada', async ({ page }) => {
    const { gravados } = await abrirComBanco(page);
    await page.click('#btn-demo');
    await expect(page.locator('#laudo')).toBeVisible();
    await page.waitForTimeout(500);
    expect(gravados).toHaveLength(0);
    await expect(page.locator('#l-comparativo')).toBeHidden();
  });
});
