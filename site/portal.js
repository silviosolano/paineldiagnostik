{
const $ = i => document.getElementById(i);
// Todo texto que vem dos dados passa por aqui antes de entrar na página.
const e = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const nf = (n, c = 0) => n.toLocaleString('pt-BR', {minimumFractionDigits: c, maximumFractionDigits: c});
const rs = (n, c = 0) => (n < 0 && Math.round(n) ? '-' : '') + 'R$ ' + nf(Math.abs(n), c);
const div = (a, b) => b ? a / b : 0, pc = (a, b, c = 0) => nf(div(a, b) * 100, c) + '%';
const MESES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ');
const mes = d => MESES[d.slice(5, 7) - 1], dt = d => d ? d.split('-').reverse().join('/') : '', dc = d => `${d.slice(8)}/${mes(d).slice(0, 3)}/${d.slice(2, 4)}`;
const dia = (d, n) => {const x = new Date(d + 'T12:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10)};
const longa = d => new Date(d + 'T12:00Z').toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
const local = u => u ? u.replace(/^Unidade /, '') : 'Não identificada';
// As cores dos exames são as mesmas do Power BI; o que não tem cor própria fica cinza.
const COR = {'Ressonância': 'var(--azul)', 'Tomografia': 'var(--verde)', 'Ultrassom': 'var(--amarelo)', 'Raio-X': 'var(--laranja)'}, cor = x => COR[x] || 'var(--outro)';
const ICONE = {
  producao: '<path d="M4 20V11M10 20V7M16 20v-6M21 20H2M4 6l6-3 6 5 5-4"/>', faturamento: '<ellipse cx="9" cy="6" rx="6" ry="2.6"/><path d="M3 6v5c0 1.4 2.7 2.6 6 2.6M3 11v5c0 1.4 2.7 2.6 6 2.6M15 6v3"/><ellipse cx="16" cy="13" rx="5" ry="2.4"/><path d="M11 13v5c0 1.3 2.2 2.4 5 2.4s5-1.1 5-2.4v-5"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
  calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', local: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  tipo: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.500A9 9 0 0 1 20.500 9H15z"/>', convenio: '<path d="M12 3l8 3v6c0 5-3.500 7.700-8 9-4.500-1.300-8-4-8-9V6z"/><path d="M12 8.500v6M9 11.500h6"/>',
  exame: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 6v12M8 8.500c2 1.300 6 1.300 8 0M8 12c2 1.300 6 1.300 8 0M9 15.500c1.500 1 4.500 1 6 0"/>', procedimento: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.500h6V4M9 10h6M9 14h6"/>',
  paciente: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.500 4-6.500 8-6.500s7.200 2 8 6.500"/>', pacientes: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.6-4 3-6 6.500-6s5.900 2 6.500 6M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .8 3.200 2.600 3.500 5.500"/>',
  dinheiro: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.800"/><path d="M5.500 9.500v5M18.500 9.500v5"/>', media: '<path d="M4 18a8.500 8.500 0 1 1 16 0M12 15l4-5"/><circle cx="12" cy="15.500" r="1.500"/>',
  previsao: '<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>', recebido: '<path d="M12 3v11M7.500 10l4.500 4.500L16.500 10M4 15v4.500h16V15"/>', glosa: '<circle cx="12" cy="12" r="9"/><path d="M5.800 5.800l12.400 12.400"/>',
  perda: '<path d="M3 7l6 6 4-4 8 9M15 18h6v-6"/>', recuperado: '<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5"/>', ticket: '<path d="M3 8V6h18v2.500a3.500 3.500 0 0 0 0 7V18H3v-2.500a3.500 3.500 0 0 0 0-7zM14 6v12"/>',
  sair: '<path d="M14 4H5v16h9M10 12h11M17 8l4 4-4 4"/>', lua: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>', sol: '<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>', relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.500l3.500 2"/>', tabela: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.500h18M3 14.800h18M9 4v16"/>', limpar: '<path d="M4 6.500h16M9.500 6.500V4h5v2.500M6 6.500l1 14h10l1-14M10 10.500v6M14 10.500v6"/>', status: '<circle cx="12" cy="12" r="9"/><path d="M8 12.300l2.800 2.800L16 9.500"/>'};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONE[n]}</svg>`;

let D, hoje, S, animati = '', usuario = ''; // dados, dia da última atualização, filtros de cada página endereço do Animati e quem entrou
const PAG = {producao: ['Produção', producao], faturamento: ['Faturamento', faturamento]};
const limpos = {
  producao: () => ({de: '', ate: '', unidade: [], tipo: [], convenio: [], exame: [], procedimento: [], paciente: '', ord: 'data', cresce: false, p: 1}),
  faturamento: () => ({envio: [], unidade: [], convenio: [], exame: [], procedimento: [], faturado: [], paciente: '', ord: 'envio', cresce: false, p: 1})};
S = {producao: limpos.producao(), faturamento: limpos.faturamento()};
const qual = () => location.hash == '#faturamento' ? 'faturamento' : 'producao';

/* período da Produção: vazio quer dizer o padrão, do dia 1º do mês até ontem */
const padrao = () => {const fim = dia(hoje, -1); return {de: fim.slice(0, 8) + '01', ate: fim}}; // no dia 1º, é o mês anterior inteiro
const periodo = F => ({de: F.de || padrao().de, ate: F.ate || padrao().ate});
const curta = d => `${d.slice(8)} ${mes(d).slice(0, 3)} ${d.slice(0, 4)}`, extenso = d => `${d.slice(8)} de ${mes(d)} de ${d.slice(0, 4)}`;
function lerData(t) { // "03092026", "030926" ou "03/09/2026" viram "2026-09-03"; data que não existe vira ''
  const n = t.replace(/\D/g, ''), a = n.length == 6 ? '20' + n.slice(4) : n.slice(4), d = `${a}-${n.slice(2, 4)}-${n.slice(0, 2)}`;
  if (n.length != 6 && n.length != 8 || a < '2000' || a > '2099') return '';
  const x = new Date(d + 'T12:00Z');
  return !isNaN(x) && x.toISOString().slice(0, 10) == d ? d : '';
}

/* contas */
function linhas(T, F, campos) { // números das linhas que passam nos filtros da página
  const testes = [];
  for (const c of campos) if (F[c].length) {const k = new Set(F[c].map(x => T.dic[c].indexOf(x))), v = T.col[c]; testes.push(i => k.has(v[i]))}
  const nomes = F.paciente.toUpperCase().split(/[,;]/).map(x => x.trim()).filter(x => x);
  if (nomes.length) {
    const ok = T.dic.paciente.map(x => nomes.some(q => x.startsWith(q))), v = T.col.paciente;
    testes.push(i => ok[v[i]]);
  }
  const r = [];
  for (let i = 0; i < T.n; i++) if (testes.every(t => t(i))) r.push(i);
  return r;
}
function agrupar(T, L, campo, valor) { // [{k: texto, v: soma, n: linhas}], do maior para o menor
  const v = T.col[campo], g = new Map;
  for (const i of L) {let x = g.get(v[i]); if (!x) g.set(v[i], x = {k: v[i] < 0 ? null : T.dic[campo][v[i]], v: 0, n: 0}); x.v += valor(i); x.n++}
  return [...g.values()].sort((a, b) => b.v - a.v);
}
const somar = (L, f) => L.reduce((a, i) => a + f(i), 0), distintos = (L, v) => new Set(L.map(i => v[i])).size;
const mesAtual = d => d && d.slice(0, 7) == hoje.slice(0, 7);
const diasDoMes = () => new Date(Date.UTC(+hoje.slice(0, 4), +hoje.slice(5, 7), 0)).getUTCDate();

/* peças */
const VAZIO = '<p class="vazio">Nada a mostrar com estes filtros.</p>';
const quadro = (g, icone, t, c, sub = '', tom = '') => `<section class="quadro ${g}"${tom && ` style="--tom:${tom}"`}><h2>${ic(icone)}${t}</h2>${sub}${c}</section>`;
// Um bloco de números: o primeiro grande, os outros em linhas embaixo.
const bloco = (icone, t, [principal, ...resto], c = '') => `<section class="bloco ${c}"><h2>${ic(icone)}${t}</h2><p class="num"><span>${principal[0]}</span><b>${principal[1]}</b></p><dl>${resto.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl></section>`;
const cartao = (icone, t, v, c = '') => `<div class="num ${c}">${ic(icone)}<span>${t}</span><b>${v}</b></div>`;
const dica = (t, l) => e(`<b>${e(t)}</b>` + l.map(([n, v, c]) => `<div>${c ? `<i style="background:${c}"></i>` : ''}<span>${e(n)}</span><b>${e(v)}</b></div>`).join(''));
// Um item de gráfico que, clicado, filtra a página, como no Power BI.
const item = (campo, x, conteudo, detalhe) => campo && x.k != null
  ? `<button class="f" data-campo="${campo}" data-valor="${e(x.k)}" aria-pressed="${S[qual()][campo].includes(x.k)}" data-dica="${detalhe}">${conteudo}</button>` : `<div data-dica="${detalhe}">${conteudo}</div>`;
function colunas(l, {campo, nome = x => x, cor: c = () => 'var(--azul)', total, valor = rs}) {
  if (!l.length) return VAZIO;
  const m = Math.max(...l.map(x => x.v), 1);
  return `<div class="cols">${l.map(x => item(campo, x, `<div class="cx"><em>${valor(x.v)}</em>${total ? `<small>${pc(x.v, total)}</small>` : ''}<i style="height:${Math.max(x.v, 0) / m * (total ? 62 : 74)}%;background:${c(x.k)}"></i></div><span>${e(nome(x.k))}</span>`, dica(nome(x.k), [['Valor', rs(x.v, 2)], ['Exames', nf(x.n)]]))).join('')}</div>`;
}
function barras(l, {campo, nome = x => x, cor: c = 'var(--azul)', total, texto, rot = '42%'}) {
  if (!l.length) return VAZIO;
  const m = Math.max(...l.map(x => x.v), 1);
  return `<div class="barras" style="--rot:${rot};--txt:${Math.max(...l.map(x => texto(x).replace(/<[^>]+>/g, '').length)) * .57 + .6}em">${l.map(x => item(campo, x, `<span class="r">${e(nome(x.k))}</span><span class="v"><i style="width:calc((100% - var(--txt)) * ${Math.max(x.v, 0) / m});background:${c}"></i><span>${texto(x)}</span></span>`, dica(nome(x.k), [[total.nome, total.f(x)], ['Exames', nf(x.n)]]))).join('')}</div>`;
}
const areas = {};
function area(id, l, alta = '') { // l: [{x: rótulo, v, dica}]
  areas[id] = l;
  return l.length ? `<div class="linha ${alta}" data-area="${id}"></div>` : VAZIO;
}
function desenhar() {
  for (const caixa of document.querySelectorAll('[data-area]')) {
    const l = areas[caixa.dataset.area], grade = caixa.dataset.area == 'dia', W = caixa.clientWidth, H = caixa.clientHeight, esq = grade ? 78 : 34, dir = grade ? 14 : 34, base = H - 24, topo = 24;
    const m = Math.max(...l.map(p => p.v), 1), p10 = 10 ** Math.floor(Math.log10(m)), passo = [.2, .25, .5, 1, 2, 2.5, 5].map(k => k * p10).find(k => m / k <= 3) || p10, teto = grade ? Math.max(m, Math.ceil(m / passo) * passo) : m;
    const X = i => l.length < 2 ? (esq + W - dir) / 2 : esq + i * (W - esq - dir) / (l.length - 1), Y = v => base - Math.max(v, 0) / teto * (base - topo);
    // curva suave que não passa dos pontos (cúbica monótona)
    const P = l.map((q, i) => [X(i), Y(q.v)]), d = P.slice(1).map((q, i) => (q[1] - P[i][1]) / (q[0] - P[i][0])), t = P.map((_, i) => !i ? d[0] || 0 : i == P.length - 1 ? d[i - 1] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    const curva = P.slice(1).map((q, i) => {const a = P[i], h = (q[0] - a[0]) / 3; return `C${a[0] + h},${a[1] + t[i] * h} ${q[0] - h},${q[1] - t[i + 1] * h} ${q[0]},${q[1]}`}).join('');
    const cada = Math.max(1, Math.ceil(l.length * (grade ? 26 : 78) / (W - esq - dir))), linha = `M${P[0]}${curva}`;
    let s = `<linearGradient id="g-${caixa.dataset.area}" x2="0" y2="1"><stop stop-color="var(--azul)" stop-opacity=".55"/><stop offset="1" stop-color="var(--azul)" stop-opacity=".04"/></linearGradient>`;
    if (grade) for (let v = 0; v <= teto * 1.001; v += passo) s += `<line x1="${esq - 6}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--linha)"/><text class="eixo" x="${esq - 12}" y="${Y(v) + 4}" text-anchor="end">${rs(v)}</text>`;
    s += `<path d="${linha}L${P.at(-1)[0]},${base}L${P[0][0]},${base}Z" fill="url(#g-${caixa.dataset.area})"/><path d="${linha}" fill="none" stroke="var(--acao)" stroke-width="2.5"/>`;
    l.forEach((q, i) => {
      const mostra = (l.length - 1 - i) % cada == 0, w = (W - esq - dir) / Math.max(l.length - 1, 1);
      s += `<circle cx="${P[i][0]}" cy="${P[i][1]}" r="4" fill="var(--card)" stroke="var(--acao)" stroke-width="2"/>`;
      if (mostra) s += (grade ? '' : `<text x="${P[i][0]}" y="${P[i][1] - 10}" text-anchor="middle">${rs(q.v)}</text>`) + `<text class="eixo" x="${P[i][0]}" y="${H - 6}" text-anchor="middle">${e(q.x)}</text>`;
      s += `<rect x="${P[i][0] - w / 2}" y="0" width="${w}" height="${base}" fill="transparent" tabindex="0" data-dica="${q.dica}"/>`;
    });
    caixa.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Gráfico de linha">${s}</svg>`;
  }
}
function rosca(l) {
  const t = l.reduce((a, x) => a + x.v, 0), C = {'Particular': 'var(--azul)', 'Convênio': 'var(--claro)'}, r = 45, volta = 2 * Math.PI * r;
  if (!t) return VAZIO;
  let ini = 0;
  return `<div class="rosca"><svg viewBox="0 0 130 130" aria-hidden="true">${l.map(x => {const f = x.v / t * volta, s = `<circle cx="65" cy="65" r="${r}" fill="none" stroke="${C[x.k]}" stroke-width="26" stroke-dasharray="${f} ${volta - f}" stroke-dashoffset="${-ini}" transform="rotate(-90 65 65)" data-dica="${dica(x.k, [['Valor', rs(x.v, 2)], ['Atendimentos', nf(x.n)]])}"/>`; ini += f; return s}).join('')}</svg>
<ul>${l.map(x => `<li><i style="background:${C[x.k]}"></i><b>${e(x.k)}</b><span>${rs(x.v)} (${pc(x.v, t)})</span></li>`).join('')}</ul></div>`;
}
let mostrada; // a tabela que está na tela, com todas as páginas dela
function tabela(T, L, cols, titulo) { // cols: [campo, rótulo, formato, é valor?]
  const F = S[qual()], c = T.col[F.ord], s = F.cresce ? 1 : -1, l = [...L].sort((a, b) => s * (c[a] - c[b]) || b - a), ps = Math.max(1, Math.ceil(l.length / 50)), v = cols.find(x => x[3]);
  F.p = Math.min(F.p, ps);
  // nos textos, a ordem do dicionário é a dos caracteres; a posição por idioma põe os acentos no lugar
  if (T.dic[F.ord]) {const o = T.dic[F.ord].map((x, i) => [x, i]).sort((a, b) => a[0].localeCompare(b[0], 'pt-BR')), pos = []; o.forEach((x, i) => pos[x[1]] = i); pos[-1] = -1; l.sort((a, b) => s * (pos[c[a]] - pos[c[b]]) || b - a)}
  mostrada = {T, l, cols, titulo};
  const baixar = l.length ? `<div class="campo baixar"><button type="button" class="abre" aria-expanded="false" title="Baixa todas as linhas dos filtros atuais">${ic('recebido')}Baixar</button>
<div class="lista" role="group" aria-label="Formato do arquivo" hidden>${[['excel', 'Excel'], ['csv', 'CSV'], ['pdf', 'PDF']].map(([k, n]) => `<button type="button" data-baixar="${k}">${n}</button>`).join('')}</div></div>` : '';
  return `<section class="quadro g12" id="tabela"><div class="cab"><h2>${ic('tabela')}${titulo}</h2>${baixar}</div>${l.length ? `<div class="rol"><table class="stack"><thead><tr>${cols.map(([k, n, , num]) => `<th${num ? ' class="n"' : ''}${F.ord == k ? ` aria-sort="${F.cresce ? 'ascending' : 'descending'}"` : ''}><button data-ord="${k}">${n}${F.ord == k ? (F.cresce ? ' ↑' : ' ↓') : ''}</button></th>`).join('')}</tr></thead>
<tbody>${l.slice((F.p - 1) * 50, F.p * 50).map(i => `<tr>${cols.map(([k, n, f, num]) => {const x = T.dic[k] ? T.dic[k][T.col[k][i]] : T.col[k][i]; return `<td class="${num ? 'n' : f == dt ? 'd' : ''}" data-l="${n}">${k == 'exame' ? `<i class="ponto" style="background:${cor(x)}"></i>` : ''}${e(f ? f(x, i) : x)}</td>`}).join('')}</tr>`).join('')}</tbody>
<tfoot><tr><td colspan="${cols.length - 1}">Total</td><td class="n">${rs(somar(l, i => v[4] ? v[4](i) : T.col[v[0]][i]), 2)}</td></tr></tfoot></table></div>
<div class="pag"><button data-p="-1"${F.p < 2 ? ' disabled' : ''}>Anterior</button><span>Página ${nf(F.p)} de ${nf(ps)}, ${nf(l.length)} linhas</span><button data-p="1"${F.p >= ps ? ' disabled' : ''}>Próxima</button></div>` : VAZIO}</section>`;
}

async function baixar(formato, botao) {
  const {T, l, cols, titulo} = mostrada, colunas = cols.map(([, n, f, num]) => [n, num ? 'valor' : f == dt ? 'data' : 'texto']);
  const linhas = l.map(i => cols.map(([k, , f, num, conta]) => {
    const x = T.dic[k] ? T.dic[k][T.col[k][i]] : T.col[k][i];
    return num ? (conta ? conta(i) : x) : f && f != dt ? f(x, i) : x;
  }));
  const nomeCampo = {unidade: 'Local', tipo: 'Tipo', faturado: 'Status', convenio: 'Convênio', exame: 'Exame', procedimento: 'Procedimento'}, F = S[qual()], v = colunas.findIndex(x => x[1] == 'valor');
  const usados = Object.entries(nomeCampo).filter(([k]) => F[k]?.length).map(([k, n]) => `${n}: ${F[k].map(nomes[k]).join(', ')}`);
  if (F.envio?.length) usados.unshift(`Mês de envio: ${F.envio.map(nomes.envio).join(', ')}`);
  if (F.paciente.trim()) usados.push(`Paciente: ${F.paciente.trim()}`);
  const hora = d => new Date(d).toLocaleString('pt-BR', {dateStyle: 'short', timeStyle: 'short'});
  const extra = {detalhes: [$('selecao').textContent, ...usados.length ? [`Filtros: ${usados.join('; ')}`] : []], rodape: `Dados atualizados em ${hora(D.atualizado)}${D.demo ? ' · Demonstração com dados fictícios' : ''}`, total: linhas.reduce((a, l) => a + l[v], 0)};
  const abre = botao.closest('.campo').querySelector('.abre'), antes = abre.innerHTML;
  fechar(); abre.focus({preventScroll: true}); abre.disabled = true; abre.textContent = 'Preparando…';
  await new Promise(ok => setTimeout(ok, 30)); // deixa a tela mostrar o aviso antes da conta pesada
  try {await exportar[formato](`diagnostik-${qual()}-${hoje}`, colunas, linhas, formato == 'pdf' ? `${PAG[qual()][0]}: ${titulo}` : titulo, extra); abre.innerHTML = antes}
  catch {abre.textContent = 'Não deu certo. Tente de novo'; setTimeout(() => {abre.innerHTML = antes}, 5000)}
  finally {abre.disabled = false}
}

/* páginas */
function producao(F) {
  const T = D.producao, {valor, data, numero_paciente: pac, exame} = T.col, dias = T.dic.data, v = i => valor[i];
  const base = linhas(T, F, ['unidade', 'tipo', 'convenio', 'exame', 'procedimento']);
  // As previsões usam o mês atual até ontem, porque o dia de hoje ainda está incompleto; no dia 1º, o próprio dia.
  const ini = hoje.slice(0, 8) + '01', fim = hoje == ini ? hoje : dia(hoje, -1);
  const {de, ate} = periodo(F);
  const entre = (a, b) => {const ok = dias.map(d => d >= a && d <= b); return base.filter(i => ok[data[i]])};
  const L = entre(de, ate), M = entre(ini, fim);
  const resumo = L => {
    const d = distintos(L, data), t = somar(L, v), part = somar(L.filter(i => T.dic.tipo[T.col.tipo[i]] == 'Particular'), v);
    return {n: L.length, d, t, part, conv: t - part, pac: distintos(L, pac)};
  };
  const r = resumo(L), m = resumo(M), prev = x => div(x, m.d) * diasDoMes(), nomeMes = mes(hoje);
  const exs = agrupar(T, L, 'exame', v), porDia = agrupar(T, L, 'data', v).sort((a, b) => a.k < b.k ? -1 : 1), exDia = new Map;
  for (const i of L) {const k = dias[data[i]]; if (!exDia.has(k)) exDia.set(k, []); exDia.get(k).push(i)}
  $('selecao').innerHTML = `Período: ${de.slice(0, 7) == ate.slice(0, 7) ? de.slice(8) : de.slice(0, 4) == ate.slice(0, 4) ? extenso(de).slice(0, -8) : extenso(de)} a ${extenso(ate)}${r.n ? '' : ', sem atendimentos'}`;
  return `<div class="topo">
${bloco('dinheiro', 'Valores', [['Valor Total', rs(r.t, 2)], ['Valor Convênio', rs(r.conv, 2)], ['Valor Particular', rs(r.part, 2)]])}
${bloco('media', 'Médias', [['Média Valor Total', rs(div(r.t, r.d), 2)], ['Média Valor Convênio', rs(div(r.conv, r.d), 2)], ['Média Valor Particular', rs(div(r.part, r.d), 2)]])}
${bloco('exame', 'Atendimentos', [['Nº de Atendimentos', nf(r.n)], ['Média de Atendimentos', nf(div(r.n, r.d))]])}
${bloco('pacientes', 'Pacientes', [['Nº de Pacientes', nf(r.pac)], ['Média de Pacientes', nf(div(r.pac, r.d))]])}
${bloco('previsao', `Previsões Mês Atual (${nomeMes})`, [['Valor Total', rs(prev(m.t), 2)], ['Convênio', rs(prev(m.conv), 2)], ['Particular', rs(prev(m.part), 2)], ['Nº de Atendimentos', nf(prev(m.n))], ['Nº de Pacientes', nf(prev(m.pac))]], 'previsto')}</div>
<div class="grade">${quadro('g12', 'calendario', 'Valor Total por Data', area('data', porDia.map(x => ({x: `${x.k.slice(8)} de ${mes(x.k).slice(0, 3)}`, v: x.v,
    dica: dica(longa(x.k), [['Total', `${rs(x.v, 2)} • ${nf(x.n)}`], ...agrupar(T, exDia.get(x.k), 'exame', v).map(y => [y.k, `${rs(y.v, 2)} • ${nf(y.n)}`, cor(y.k)])])}))))}
${quadro('g4', 'tipo', 'Valor Total por Tipo', rosca(agrupar(T, L, 'tipo', v).sort((a, b) => a.k < b.k ? 1 : -1)))}
${quadro('g4', 'local', 'Valor Total por Unidade', colunas(agrupar(T, L, 'unidade', v), {campo: 'unidade', nome: local}))}
${quadro('g4', 'exame', 'Valor Total por Exame', colunas(exs.filter(x => x.k != 'AN'), {campo: 'exame', cor, total: r.t}))}
${Object.keys(COR).map(x => {
    const l = L.filter(i => T.dic.exame[exame[i]] == x), lm = M.filter(i => T.dic.exame[exame[i]] == x);
    const tops = agrupar(T, l, 'procedimento', () => 1).slice(0, 5);
    return quadro('g3', 'exame', x, (l.length ? barras(tops, {campo: 'procedimento', cor: COR[x], rot: '50%', texto: y => `${nf(y.v)} (${pc(y.v, l.length)})`, total: {nome: 'Do total de ' + x, f: y => pc(y.v, l.length, 1)}}) : VAZIO) +
      `<p class="pe">Total: ${nf(l.length)} • Média: ${nf(div(l.length, distintos(l, data)))} • Previsão: ${nf(div(lm.length, distintos(lm, data)) * diasDoMes())}</p>`, `<p class="sub">Ticket Médio: ${rs(div(somar(l, v), l.length))}</p>`, COR[x]);
  }).join('')}
${tabela(T, L, [['data', 'Data', dt], ['unidade', 'Local', local], ['exame', 'Exame'], ['procedimento', 'Procedimento'], ['paciente', 'Paciente'], ['convenio', 'Convênio'], ['tipo', 'Tipo'], ['valor', 'Valor', x => rs(x, 2), true]], 'Atendimentos')}</div>`;
}
function faturamento(F) {
  const T = D.faturamento, c = T.col, base = linhas(T, F, ['unidade', 'convenio', 'exame', 'procedimento']).filter(i => !F.faturado.length || F.faturado.includes(String(c.faturado[i])));
  const env = i => T.dic.envio[c.envio[i]], fat = i => c.faturado[i] ? c.produzido[i] : 0;
  const L = F.envio.length ? base.filter(i => F.envio.includes(env(i)?.slice(0, 7) ?? 'nao')) : base;
  const s = k => somar(L, i => c[k][i]), t = somar(L, fat), qtd = L.filter(i => c.faturado[i]).length, glosado = s('glosado'), perda = s('perda');
  // Os quatro cartões do mês seguem as medidas do Power BI e não dependem do mês de envio escolhido.
  const ant = dia(hoje.slice(0, 8) + '01', -1).slice(0, 7), nome = mes(hoje);
  const fMes = somar(base.filter(i => mesAtual(env(i))), fat), vMes = somar(base.filter(i => mesAtual(T.dic.vencimento[c.vencimento[i]])), fat), pAnt = somar(base.filter(i => T.dic.data[c.data[i]]?.startsWith(ant)), i => c.produzido[i]);
  const porEnvio = agrupar(T, L, 'envio', fat).filter(x => x.k), meses = new Map;
  for (const x of porEnvio) {const k = x.k.slice(0, 7), m = meses.get(k) || {k, v: 0, n: 0}; m.v += x.v; m.n += x.n; meses.set(k, m)}
  const lm = [...meses.values()].sort((a, b) => a.k < b.k ? -1 : 1), lt = {nome: 'Valor faturado', f: x => rs(x.v, 2)}, ds = porEnvio.map(x => x.k).sort();
  const parte = x => `${rs(x.v)} <b>${pc(x.v, t)}</b>`, pos = l => l.filter(x => x.v);
  $('selecao').innerHTML = `${ds.length ? `Envio ao convênio: ${dc(ds[0])} - ${dc(ds.at(-1))}` : 'Exames ainda não enviados'}`;
  return `<div class="cartoes">${cartao('dinheiro', 'Valor Faturado', rs(t))}${cartao('recebido', 'Valor Recebido', rs(s('recebido')))}${cartao('glosa', 'Valor Glosado', `${rs(glosado)} <small>(${pc(glosado, t, 1)})</small>`)}${cartao('perda', 'Valor Perda', `${rs(perda)} <small>(${pc(perda, t, 1)})</small>`)}${cartao('recuperado', 'Valor Recuperado', rs(s('recuperado')))}${cartao('ticket', 'Ticket Médio', rs(div(t, qtd), 2))}</div>
<div class="cartoes q">${cartao('dinheiro', `Valor Faturado - Mês Atual (${nome})`, rs(fMes), 'previsto')}${cartao('previsao', `Previsão de Faturamento - Mês Atual (${nome})`, rs(vMes), 'previsto')}${cartao('relogio', `A Receber - Mês Atual (${nome})`, rs(fMes - vMes), 'previsto')}${cartao('producao', `Valor Produzido - Mês Anterior (${mes(ant + '-01')})`, rs(pAnt), 'previsto')}</div>
<div class="grade">${quadro('g8', 'calendario', 'Valor Faturado por mês/ano', `<div style="overflow-x:auto;flex:1;display:flex">${lm.length ? colunas(lm, {campo: 'envio', nome: k => `${mes(k)} ${k.slice(0, 4)}`}).replace('class="cols"', `class="cols mm" style="flex:1 0 ${lm.length * 70}px;gap:6px"`) : VAZIO}</div>`)}
${quadro('g4', 'calendario', `Valor Faturado por dia no mês atual (${nome})`, area('dia', porEnvio.filter(x => mesAtual(x.k)).sort((a, b) => a.k < b.k ? -1 : 1).map(x => ({x: String(+x.k.slice(8)), v: x.v, dica: dica(longa(x.k), [['Valor faturado', rs(x.v, 2)], ['Exames', nf(x.n)]])})), 'alta'))}
${quadro('g4', 'exame', 'Valor Faturado por Exame', colunas(pos(agrupar(T, L, 'exame', fat)), {campo: 'exame', cor, total: t}))}
${quadro('g4', 'local', 'Valor Faturado por Unidade', barras(pos(agrupar(T, L, 'unidade', fat)), {campo: 'unidade', nome: local, texto: parte, total: lt, rot: '27%'}))}
${quadro('g4', 'convenio', 'Valor Faturado por Convênio', barras(pos(agrupar(T, L, 'convenio', fat)), {campo: 'convenio', texto: parte, total: lt}))}
${quadro('g7', 'glosa', 'Valor Faturado por Motivo Glosa', barras(agrupar(T, L.filter(i => c.motivo[i] >= 0), 'motivo', fat), {texto: x => `${rs(x.v)} <b>${pc(x.v, t, 2)}</b>`, total: lt, rot: '46%'}))}
${quadro('g5', 'procedimento', 'Valor Faturado por Procedimento', barras(pos(agrupar(T, L, 'procedimento', fat)).slice(0, 100), {campo: 'procedimento', texto: x => `${rs(x.v)} (${pc(x.v, t)})`, total: lt}))}
${tabela(T, L, [['envio', 'Envio', dt], ['vencimento', 'Vencimento', dt], ['unidade', 'Local', local], ['paciente', 'Paciente'], ['convenio', 'Convênio'], ['exame', 'Exame'], ['procedimento', 'Procedimento'], ['produzido', 'Valor Faturado', (x, i) => rs(fat(i), 2), true, fat]], 'Exames')}</div>`;
}

/* filtros e estrutura */
const escolha = (F, k, nome) => !F[k].length ? 'Todos' : F[k].length == 1 ? nome(F[k][0]) : `${F[k].length} selecionados`;
const nomes = {}; // campo: função que dá o texto de cada opção
function varios(k, icone, n, l) { // filtro em que dá para marcar mais de uma opção; l: [[valor, texto]]
  const F = S[qual()], t = new Map(l);
  nomes[k] = v => t.get(v) ?? v;
  return `<div class="campo"><span class="rot" id="r-${k}">${ic(icone)}${n}</span><button type="button" class="abre${F[k].length ? ' on' : ''}" id="f-${k}" aria-expanded="false" aria-labelledby="r-${k} f-${k}">${e(escolha(F, k, nomes[k]))}</button>
<div class="lista" role="group" aria-labelledby="r-${k}" hidden>${l.length > 8 ? `<input class="busca" aria-label="Procurar em ${n}" placeholder="Procurar" autocomplete="off">` : ''}<div class="opcoes">${l.map(([v, x]) => `<label><input type="checkbox" data-f="${k}" value="${e(v)}"${F[k].includes(v) ? ' checked' : ''}><span>${e(x)}</span></label>`).join('')}</div><button type="button" class="zera" data-zera="${k}">Limpar seleção</button></div></div>`;
}
function fechar(menos) {
  for (const l of document.querySelectorAll('.lista:not([hidden])')) if (l != menos) {l.hidden = true; l.previousElementSibling.setAttribute('aria-expanded', 'false')}
}
function filtros(pag) {
  const T = D[pag], F = S[pag], ord = l => [...l].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const cx = (k, icone, n, c) => `<label for="f-${k}">${ic(icone)}${n}${c}</label>`;
  const lista = (k, icone, n, nome = x => x) => varios(k, icone, n, ord(T.dic[k]).map(x => [x, nome(x)]));
  const data = (k, n) => {
    const d = periodo(F)[k];
    return `<div class="campo"><label class="rot" for="f-${k}">${ic('calendario')}${n}</label><input class="dia${F[k] ? ' on' : ''}" id="f-${k}" data-dia="${k}" inputmode="numeric" autocomplete="off" placeholder="dd/mm/aaaa" title="Digite só os números, como 03092026" value="${curta(d)}"><button type="button" class="abrecal" data-cal="${k}" aria-label="Abrir calendário: ${n}">${ic('calendario')}</button><input type="date" class="nativo" data-nativo="${k}" value="${d}" tabindex="-1" aria-hidden="true"></div>`;
  };
  const pac = cx('paciente', 'paciente', 'Paciente', `<input id="f-paciente" data-f="paciente" autocomplete="off" placeholder="Ex.: Ana, Bruno" title="Primeiro nome. Para mais de um, separe com vírgula." value="${e(F.paciente)}"${F.paciente ? ' class="on"' : ''}>`);
  const meses = pag == 'faturamento' ? [...new Set(T.dic.envio.map(d => d.slice(0, 7)))].reverse() : [];
  $('filtros').innerHTML = (pag == 'producao'
    ? data('de', 'De') + data('ate', 'Até') + lista('unidade', 'local', 'Local', local) + lista('tipo', 'tipo', 'Tipo')
    : varios('envio', 'calendario', 'Mês de Envio', [['nao', 'Não enviado'], ...meses.map(m => [m, `${mes(m)} de ${m.slice(0, 4)}`])]) + lista('unidade', 'local', 'Local', local) + varios('faturado', 'status', 'Status', [['1', 'Faturado'], ['0', 'Não faturado']])) +
    lista('convenio', 'convenio', 'Convênio') + lista('exame', 'exame', 'Exame') + lista('procedimento', 'procedimento', 'Procedimento') + pac + `<button type="button" id="mais"></button><button type="button" id="limpar">${ic('limpar')}Limpar</button>`;
}
function maisFiltros() { // no celular, só os dois primeiros filtros ficam à vista; o botão conta os outros em uso
  const F = S[qual()], aberto = $('filtros').classList.contains('aberto'), escondidos = [...$('filtros').querySelectorAll('.abre, #f-paciente')].filter(b => ![...$('filtros').children].slice(0, 2).some(c => c.contains(b)));
  const n = escondidos.filter(b => F[b.id.slice(2)].length).length;
  $('mais').textContent = aberto ? 'Menos filtros' : `Mais filtros${n ? ` (${n})` : ''}`;
  $('mais').classList.toggle('on', !aberto && n > 0); $('mais').setAttribute('aria-expanded', aberto);
}
function conteudo() {
  $('dica').hidden = true; const p = qual(); $('pagina').innerHTML = PAG[p][1](S[p]); desenhar(); maisFiltros();
  const m = document.querySelector('.mm')?.parentNode; if (m) m.scrollLeft = m.scrollWidth; // se os meses não couberem, começa pelos mais recentes
}
function mostrar(foco) {
  const p = qual();
  $('menu').innerHTML = Object.entries(PAG).map(([k, x]) => `<a href="#${k}"${k == p ? ' aria-current="page"' : ''}>${ic(k)}${x[0]}</a>`).join('') + (/^https:/.test(animati) ? `<a class="fora" href="${e(animati)}" target="_blank" rel="noopener">${ic('link')}Animati</a>` : '') +
    (usuario ? `<form method="post" action="sair"><button class="fora" title="Você entrou como ${e(usuario)}">${ic('sair')}Sair</button></form>` : '');
  $('titulo').textContent = PAG[p][0];
  document.title = `${PAG[p][0]} | Painel de Resultados`;
  filtros(p); conteudo();
  if (foco) document.querySelector(foco)?.focus({preventScroll: true});
}
function relogio() {
  if (!D) return;
  const m = Math.max(0, Math.floor((Date.now() - new Date(D.atualizado)) / 6e4)), h = Math.floor(m / 60), d = Math.floor(h / 24), t = (n, s) => `Última atualização há ${n} ${s}${n > 1 ? 's' : ''}`;
  $('atualizado').innerHTML = ic('relogio') + (m < 1 ? 'Atualizado agora' : m < 60 ? t(m, 'minuto') : h < 24 ? t(h, 'hora') : t(d, 'dia'));
  $('atualizado').title = new Date(D.atualizado).toLocaleString('pt-BR');
}
function iniciar(d) {
  D = d; hoje = d.atualizado.slice(0, 10);
  // Um valor escolhido no filtro pode não existir mais depois de uma atualização.
  for (const p in PAG) for (const k in S[p]) if (Array.isArray(S[p][k]) && d[p].dic[k] && k != 'envio') S[p][k] = S[p][k].filter(x => d[p].dic[k].includes(x));
  $('demo').hidden = !d.demo; relogio(); mostrar();
}
async function carregar() {
  try {
    const re = await fetch('api/estado');
    if (re.status == 401) {location.href = 'entrar'; return}
    const est = await re.json();
    animati = est.animati || ''; usuario = est.usuario || '';
    $('falha').hidden = !est.falha;
    if (est.falha) $('falha').textContent = `A atualização de ${new Date(est.falha).toLocaleString('pt-BR', {dateStyle: 'short', timeStyle: 'short'})} falhou. Os números são da última que deu certo.`;
    if (D && est.atualizado == D.atualizado) return;
    const r = await fetch('api/dados'), j = await r.json();
    if (!r.ok) throw j.erro;
    iniciar(j);
  } catch (x) {
    const t = typeof x == 'string' ? x : 'Não foi possível carregar os dados. O servidor do portal está ligado?';
    if (D) {$('falha').textContent = 'O portal não respondeu à última checagem. Os números podem estar atrasados.'; $('falha').hidden = false} else $('pagina').innerHTML = `<p>${e(t)}</p>`;
  }
}
function tema(escuro) {
  document.documentElement.dataset.tema = escuro ? 'escuro' : '';
  $('tema').innerHTML = ic(escuro ? 'sol' : 'lua');
  $('tema').title = escuro ? 'Mudar para a versão clara' : 'Mudar para a versão escura';
  $('tema').setAttribute('aria-label', $('tema').title);
}
const escuro = () => document.documentElement.dataset.tema == 'escuro';
$('tema').onclick = () => {tema(!escuro()); try {localStorage.setItem('tema', escuro() ? 'escuro' : '')} catch {}};
tema(escuro());
function marcar(k, d) { // muda uma ponta do período; a outra acompanha se ficar invertido
  const F = S.producao, p = {...periodo(F), [k]: d}, pad = padrao();
  if (p.de > p.ate) p[k == 'de' ? 'ate' : 'de'] = d;
  if (p.de == periodo(F).de && p.ate == periodo(F).ate) return;
  const igual = p.de == pad.de && p.ate == pad.ate;
  F.de = igual ? '' : p.de; F.ate = igual ? '' : p.ate; F.p = 1;
  conteudo();
}
function mostrarDatas() {
  const p = periodo(S.producao);
  for (const c of document.querySelectorAll('.dia')) {
    const k = c.dataset.dia;
    c.classList.toggle('on', S.producao[k] != ''); c.classList.remove('erro');
    c.parentNode.querySelector('.nativo').value = p[k];
    if (c != document.activeElement) c.value = curta(p[k]);
  }
}
$('filtros').addEventListener('focusin', x => {if (x.target.dataset.dia) {x.target.value = dt(periodo(S.producao)[x.target.dataset.dia]); x.target.select()}});
$('filtros').addEventListener('focusout', x => {const k = x.target.dataset.dia; if (k) {const d = lerData(x.target.value); if (d) marcar(k, d); x.target.value = curta(periodo(S.producao)[k]); setTimeout(mostrarDatas)}});
$('filtros').addEventListener('keydown', x => {if (x.key == 'Enter' && x.target.dataset.dia) {x.preventDefault(); x.target.blur()}});
function digitar(c) { // põe as barras sozinho; com a data completa, aplica e segue para o próximo campo
  const n = c.value.replace(/\D/g, '').slice(0, 8);
  if (c.selectionStart == c.value.length) c.value = [n.slice(0, 2), n.slice(2, 4), n.slice(4)].filter(x => x).join('/');
  c.classList.toggle('erro', n.length == 8 && !lerData(n));
  if (n.length < 8 || !lerData(n)) return;
  if (c.dataset.dia == 'de') $('f-ate').focus(); else c.blur();
}
$('filtros').onsubmit = x => x.preventDefault();
$('filtros').onchange = x => {
  const f = x.target.dataset.f, F = S[qual()];
  if (x.target.dataset.nativo) {if (x.target.value) {marcar(x.target.dataset.nativo, x.target.value); mostrarDatas()} return}
  if (!f || f == 'paciente') return;
  F.p = 1;
  // a lista continua aberta, para marcar várias de uma vez
  F[f] = x.target.checked ? [...F[f], x.target.value] : F[f].filter(v => v != x.target.value);
  rotular(f); conteudo();
};
function rotular(f) {const F = S[qual()], b = $('f-' + f); b.textContent = escolha(F, f, nomes[f]); b.classList.toggle('on', F[f].length > 0)}
const simples = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let espera;
$('filtros').oninput = x => {
  if (x.target.dataset.dia) digitar(x.target);
  if (x.target.className == 'busca') {const q = simples(x.target.value); for (const l of x.target.nextElementSibling.children) l.hidden = !simples(l.textContent).includes(q)}
  if (x.target.id == 'f-paciente') {const F = S[qual()]; F.paciente = x.target.value; F.p = 1; clearTimeout(espera); espera = setTimeout(conteudo, 250)}};
function abrir(b) {
  const l = b.nextElementSibling;
  l.hidden = !l.hidden; b.setAttribute('aria-expanded', !l.hidden); l.classList.remove('dir');
  if (!l.hidden && l.getBoundingClientRect().right > document.documentElement.clientWidth - 8) l.classList.add('dir');
}
$('filtros').onclick = x => {
  const b = x.target.closest('button');
  if (!b) return;
  if (b.id == 'mais') {$('filtros').classList.toggle('aberto'); maisFiltros()}
  if (b.id == 'limpar') {const p = qual(); S[p] = limpos[p](); mostrar('#limpar')}
  if (b.dataset.cal) {const c = b.parentNode.querySelector('.nativo'); try {c.showPicker()} catch {c.previousElementSibling.previousElementSibling.focus()}}
  if (b.dataset.zera) {const k = b.dataset.zera, F = S[qual()]; F[k] = []; F.p = 1; for (const c of b.parentNode.querySelectorAll('[type=checkbox]')) c.checked = false; rotular(k); conteudo()}
  if (b.classList.contains('abre')) abrir(b);
};
document.addEventListener('pointerdown', x => fechar(x.target.closest?.('.campo')?.querySelector('.lista')));
document.addEventListener('focusin', x => fechar(x.target.closest?.('.campo')?.querySelector('.lista')));
document.addEventListener('keydown', x => {if (x.key == 'Escape') {const l = document.querySelector('.lista:not([hidden])'); if (l) {fechar(); l.previousElementSibling.focus()}}});
$('pagina').onclick = x => {
  const b = x.target.closest('button'), F = S[qual()];
  if (!b) return;
  if (b.dataset.campo) {const {campo, valor} = b.dataset; F[campo] = F[campo].includes(valor) ? F[campo].filter(v => v != valor) : [...F[campo], valor]; F.p = 1; mostrar(`[data-campo="${campo}"][data-valor="${CSS.escape(valor)}"]`)}
  if (b.dataset.ord) {F.cresce = F.ord == b.dataset.ord ? !F.cresce : false; F.ord = b.dataset.ord; F.p = 1; conteudo(); document.querySelector(`[data-ord=${F.ord}]`).focus({preventScroll: true})}
  if (b.classList.contains('abre')) abrir(b);
  if (b.dataset.baixar) baixar(b.dataset.baixar, b);
  if (b.dataset.p) {F.p += +b.dataset.p; conteudo(); $('tabela').scrollIntoView()}
};
addEventListener('hashchange', () => {if (D) {mostrar(); scrollTo(0, 0)}});
let largura = innerWidth;
addEventListener('resize', () => {if (innerWidth != largura) {largura = innerWidth; desenhar()}});
const ver = x => {
  const a = x.target.closest?.('[data-dica]'), d = $('dica');
  if (!a) {d.hidden = true; return}
  d.innerHTML = a.dataset.dica; d.hidden = false;
  const c = a.getBoundingClientRect(), X = x.clientX || c.left + c.width / 2, Y = x.clientY || c.top + 20;
  d.style.left = Math.max(8, Math.min(X + 14, innerWidth - d.offsetWidth - 8)) + 'px';
  d.style.top = Math.max(8, Math.min(Y + 14, innerHeight - d.offsetHeight - 8)) + 'px';
};
for (const t of ['pointermove', 'focusin', 'pointerdown']) document.addEventListener(t, ver);
setInterval(relogio, 6e4);
if (window.PREVIA) iniciar(PREVIA);
else {
  carregar();
  // Os dados mudam a cada hora; quem deixa a aba aberta recebe os novos sem recarregar.
  setInterval(() => {if (!document.hidden && !['f-paciente', 'f-de', 'f-ate'].includes(document.activeElement?.id) && !document.querySelector('.lista:not([hidden])')) carregar()}, 5 * 60e3);
}
}
