{
const $ = i => document.getElementById(i);
// Todo texto que vem dos dados passa por aqui antes de entrar na página.
const e = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const nf = (n, c = 0) => n.toLocaleString('pt-BR', {minimumFractionDigits: c, maximumFractionDigits: c});
const rs = n => n.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
const rc = n => Math.abs(n) >= 1e6 ? `R$ ${nf(n / 1e6, 2)} mi` : Math.abs(n) >= 1e4 ? `R$ ${nf(n / 1e3)} mil` : `R$ ${nf(n)}`;
const pc = (a, b) => b ? nf(a / b * 100, 1) + '%' : '–';
const exs = n => `${nf(n)} ${n == 1 ? 'exame' : 'exames'}`;
const MES = 'jan fev mar abr mai jun jul ago set out nov dez'.split(' ');
const MESES = 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ');
const mc = m => `${MES[m.slice(5) - 1]}/${m.slice(2, 4)}`, ml = m => `${MESES[m.slice(5) - 1]} de ${m.slice(0, 4)}`;
const dt = d => d ? d.split('-').reverse().join('/') : '–';
const AZUL = 'var(--azul)', VERDE = 'var(--verde)', AMBAR = 'var(--ambar)';
const SIT = ['Sem lote', 'Em lote, não enviado', 'Enviado'], CORSIT = [AMBAR, AZUL, VERDE];
const SITEX = [['', 'Todas'], ['sem-lote', 'Sem lote'], ['nao-enviado', 'Em lote, não enviado'], ['enviado', 'Enviado'],
  ['sem-recebimento', 'Enviado, sem recebimento'], ['glosado', 'Com glosa'], ['pendencia', 'Com pendência']];
// posição de cada coluna nas linhas do resumo; ver resumo() em base.py
const COL = 'mes uni conv mod sit envio n prod fat glo rec receb perda aberto nglo dias ndias'.split(' ');
const SOMA = COL.slice(6);
const PAG = [['', 'Visão geral', geral], ['envio', 'Faturamento e envio', envio], ['glosas', 'Glosas', glosas],
  ['convenios', 'Convênios', convenios], ['exames', 'Exames', exames]];
let R, MM, S = {per: '12', uni: '', tipo: '', mod: '', conv: '', ord: 'prod', sit: '', q: '', p: 1}, vez = 0;

const periodo = () => {
  if (S.per == 'tudo') return MM;
  return S.per.length == 4 ? MM.filter(m => m.startsWith(S.per)) : MM.slice(-S.per);
};
const passa = (l, mm) => mm.has(l[0]) && (S.uni === '' || l[1] == S.uni) && (S.conv === '' || l[2] == S.conv) &&
  (S.mod === '' || l[3] == S.mod) && (!S.tipo || R.convenios[l[2]][1] == S.tipo);
const filtradas = () => {const mm = new Set(periodo()); return R.linhas.filter(l => passa(l, mm))};
const zero = () => Object.fromEntries(SOMA.map(c => [c, 0]));
const soma = L => L.reduce((t, l) => {SOMA.forEach((c, i) => t[c] += l[6 + i]); return t}, zero());
const grupo = (L, i) => {
  const g = new Map;
  L.forEach(l => {if (!g.has(l[i])) g.set(l[i], []); g.get(l[i]).push(l)});
  return [...g].map(([k, v]) => ({k, ...soma(v)}));
};

/* peças */
const nums = l => `<div class="nums">${l.map(([v, t, s]) => `<div><b>${v}</b><span>${t}</span><span class="mut">${s}</span></div>`).join('')}</div>`;
const tabela = (cab, l) => `<div class="rol"><table class="stack"><thead><tr>${cab.map((c, i) => `<th${i ? ' class="n"' : ''}>${c}</th>`).join('')}</tr></thead><tbody>${l.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="n"' : ''} data-l="${cab[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const dica = (t, l) => e(`<b>${e(t)}</b>` + l.map(([n, v, cor]) => `<div>${cor ? `<i style="background:${cor}"></i>` : ''}<span>${e(n)}</span><b>${v}</b></div>`).join(''));
const quadro = (t, s, c) => `<section class="quadro"><h2>${t}</h2>${s ? `<p class="mut">${s}</p>` : ''}${c}</section>`;
const VAZIO = '<p class="mut" style="margin-top:12px">Nada a mostrar com estes filtros.</p>';
function barras(l, cor, f, detalhe) { // l: [{nome, v, ...}]
  l = l.filter(x => x.v > 0).sort((a, b) => b.v - a.v);
  if (!l.length) return VAZIO;
  const m = l[0].v;
  return `<div class="barras">${l.slice(0, 10).map(x => `<div class="b" data-dica="${dica(x.nome, detalhe(x))}"><span>${e(x.nome)}</span><span class="t"><i style="width:${x.v / m * 100}%;background:${cor}"></i></span><span>${f(x.v)}</span></div>`).join('')}</div>` +
    (l.length > 10 ? `<p class="mut">Os 10 maiores, de ${l.length}.</p>` : '');
}
function colunas(meses, series, pilha) { // series: [[nome, cor, valores]]
  const tot = meses.map((_, i) => pilha ? series.reduce((a, s) => a + s[2][i], 0) : Math.max(...series.map(s => s[2][i])));
  const mx = Math.max(...tot, 1), p = 10 ** Math.floor(Math.log10(mx / 4)), passo = [1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10].find(k => k * p * 4 >= mx) * p, topo = passo * 4;
  const cada = Math.ceil(meses.length / (innerWidth < 600 ? 5 : 13));
  return `<div class="leg">${series.map(s => `<span><i style="background:${s[1]}"></i>${s[0]}</span>`).join('')}</div>
<div class="graf"><div class="eixo" aria-hidden="true">${[4, 3, 2, 1, 0].map(k => `<span>${rc(passo * k)}</span>`).join('')}</div>
<div class="area">${meses.map((m, i) => `<div class="col${pilha ? ' pilha' : ''}" tabindex="0" aria-label="${ml(m)}: ${series.map(s => `${s[0]} ${rs(s[2][i])}`).join('; ')}" data-dica="${dica(ml(m), series.map(s => [s[0], rs(s[2][i]), s[1]]))}">${(pilha ? [...series].reverse().filter(s => s[2][i] > 0) : series).map(s => `<i style="height:${Math.max(s[2][i], 0) / topo * 100}%;background:${s[1]}"></i>`).join('')}</div>`).join('')}</div>
<div class="meses" aria-hidden="true">${meses.map((m, i) => `<span>${(meses.length - 1 - i) % cada ? '' : mc(m)}</span>`).join('')}</div></div>
<details><summary>Ver em tabela</summary>${tabela(['Mês', ...series.map(s => s[0])], meses.map((m, i) => [ml(m), ...series.map(s => rs(s[2][i]))]).reverse())}</details>`;
}
const porMes = (L, c, meses, i = 0) => {const g = new Map(grupo(L, i).map(x => [x.k, x[c]])); return meses.map(m => g.get(m) || 0)};
const nomear = (g, d, c) => g.map(x => ({...x, nome: Array.isArray(R[d][x.k]) ? R[d][x.k][0] : R[d][x.k], v: x[c]}));

/* páginas */
function geral(L) {
  const t = soma(L), M = periodo(), d = x => [['Produzido', rs(x.prod)], ['Recebido', rs(x.receb)], ['Exames', nf(x.n)]];
  return `<h1>De cada R$ 100 produzidos, R$ ${nf(t.prod ? t.receb / t.prod * 100 : 0)} já foram recebidos</h1>
<p class="lead">${exs(t.n)} realizados ${textoPeriodo()}. Os meses mais recentes sempre parecem piores, porque os convênios ainda não pagaram. O recebido inclui atendimentos particulares, que podem não ter lote.</p>` +
  nums([[rc(t.prod), 'Produzido', exs(t.n)], [rc(t.fat), 'Faturado', `${pc(t.fat, t.prod)} do produzido`],
    [rc(t.receb), 'Recebido', `${pc(t.receb, t.prod)} do produzido`], [rc(t.glo), 'Glosado', `${pc(t.glo, t.fat)} do faturado`],
    [rc(t.aberto), 'Em aberto', 'faturado, sem recebimento nem perda']]) +
  quadro('Produzido e recebido, por mês do exame', '', colunas(M, [['Produzido', AZUL, porMes(L, 'prod', M)], ['Recebido', VERDE, porMes(L, 'receb', M)]])) +
  `<div class="duas">${quadro('Produzido por modalidade', '', barras(nomear(grupo(L, 3), 'modalidades', 'prod'), AZUL, rc, d))}
${quadro('Produzido por unidade', '', barras(nomear(grupo(L, 1), 'unidades', 'prod'), AZUL, rc, d))}</div>`;
}
function envio(L) {
  L = L.filter(l => R.convenios[l[2]][1] != 'Particular');
  const M = periodo(), s = [0, 1, 2].map(k => soma(L.filter(l => l[4] == k))), fora = L.filter(l => l[4] < 2), f = soma(fora), t = soma(L);
  const ev = [...new Set(L.map(l => l[5]).filter(Boolean))].sort();
  return `<h1>${t.n ? `${rc(f.prod)} ainda não foram enviados aos convênios` : 'Nenhum exame de plano com estes filtros'}</h1>
<p class="lead">São ${exs(f.n)} feitos ${textoPeriodo()}. Particulares ficam de fora desta página, porque não dependem de envio.</p>` +
  nums([[rc(s[0].prod), SIT[0], exs(s[0].n)], [rc(s[1].prod), SIT[1], exs(s[1].n)], [rc(s[2].prod), SIT[2], exs(s[2].n)],
    [pc(s[2].prod, t.prod), 'do valor já enviado', `de ${rc(t.prod)} produzidos`], [t.ndias ? `${nf(t.dias / t.ndias)} dias` : '–', 'do envio ao recebimento', 'média, até o último pagamento']]) +
  quadro('Situação do envio, por mês do exame', '', colunas(M, SIT.map((n, k) => [n, CORSIT[k], porMes(L.filter(l => l[4] == k), 'prod', M)]).reverse(), true)) +
  `<div class="duas">${quadro('Não enviado, por convênio', 'Sem lote ou em lote ainda não enviado', barras(nomear(grupo(fora, 2), 'convenios', 'prod'), AMBAR, rc, x => [['Valor', rs(x.prod)], ['Exames', nf(x.n)]]))}
${quadro('Enviado, por mês de envio', 'Os 8 meses mais recentes', ev.length ? tabela(['Mês de envio', 'Exames', 'Valor'], grupo(L.filter(l => l[4] == 2), 5).sort((a, b) => b.k.localeCompare(a.k)).slice(0, 8).map(x => [ml(x.k), nf(x.n), rs(x.prod)]).concat(f.n ? [['Não enviado', nf(f.n), rs(f.prod)]] : [])) : VAZIO)}</div>
<p style="margin-top:20px"><a href="#exames" data-sit="sem-lote">Ver os exames sem lote</a> ou <a href="#exames" data-sit="nao-enviado">os que estão em lote e não foram enviados</a></p>`;
}
function glosas(L) {
  const t = soma(L), M = periodo(), mm = new Set(M), g = new Map;
  R.motivos.filter(l => passa(l, mm)).forEach(l => {const x = g.get(l[4]) || {nome: l[4], v: 0, valor: 0}; x.v += l[5]; x.valor += l[6]; g.set(l[4], x)});
  const taxa = nomear(grupo(L, 2), 'convenios', 'glo').map(x => ({...x, v: x.fat ? x.glo / x.fat : 0}));
  return `<h1>${t.glo ? `Os convênios glosaram ${pc(t.glo, t.fat)} do valor faturado` : 'Nenhuma glosa com estes filtros'}</h1>
<p class="lead">Exames feitos ${textoPeriodo()}. O recuperado já está dentro do recebido, então os dois não devem ser somados.</p>` +
  nums([[rc(t.glo), 'Glosado', 'procedimento e material'], [nf(t.nglo), t.nglo == 1 ? 'Exame com glosa' : 'Exames com glosa', `${pc(t.nglo, t.n)} dos exames`],
    [rc(t.rec), 'Recuperado', `${pc(t.rec, t.glo)} do glosado`], [rc(t.perda), 'Perda', `${pc(t.perda, t.glo)} do glosado`],
    [rc(Math.max(t.glo - t.rec - t.perda, 0)), 'Glosa em discussão', 'nem recuperada, nem perdida']]) +
  quadro('Glosado e recuperado, por mês do exame', '', colunas(M, [['Glosado', AMBAR, porMes(L, 'glo', M)], ['Recuperado', VERDE, porMes(L, 'rec', M)]])) +
  `<div class="duas">${quadro('Motivos mais frequentes', 'Em número de exames; um exame com dois motivos conta nos dois', barras([...g.values()], AMBAR, nf, x => [['Exames', nf(x.v)], ['Glosado nesses exames', rs(x.valor)]]))}
${quadro('Taxa de glosa por convênio', 'Valor glosado sobre o faturado', barras(taxa, AMBAR, v => pc(v, 1), x => [['Glosado', rs(x.glo)], ['Faturado', rs(x.fat)], ['Exames com glosa', nf(x.nglo)]]))}</div>`;
}
function convenios(L) {
  const C = [['nome', 'Convênio', x => e(x.nome)], ['n', 'Exames', x => nf(x.n)], ['prod', 'Produzido', x => rs(x.prod)], ['fat', 'Faturado', x => rs(x.fat)],
    ['receb', 'Recebido', x => rs(x.receb)], ['aberto', 'Em aberto', x => rs(x.aberto)], ['taxa', 'Glosa', x => pc(x.glo, x.fat)], ['prazo', 'Prazo médio', x => x.ndias ? `${nf(x.prazo)} dias` : '–']];
  const l = nomear(grupo(L, 2), 'convenios', 'prod').map(x => ({...x, taxa: x.fat ? x.glo / x.fat : 0, prazo: x.ndias ? x.dias / x.ndias : 0}));
  const t = soma(L), um = [...l].sort((a, b) => b.prod - a.prod)[0];
  l.sort((a, b) => S.ord == 'nome' ? a.nome.localeCompare(b.nome, 'pt-BR') : b[S.ord] - a[S.ord]);
  if (!um) return `<h1>Nenhum convênio com estes filtros</h1>`;
  return `<h1>${e(um.nome)} responde por ${pc(um.prod, t.prod)} do valor produzido</h1>
<p class="lead">Exames feitos ${textoPeriodo()}. Toque no nome de uma coluna para ordenar. O prazo médio vai do envio ao último recebimento.</p>
<section class="quadro"><div class="rol" style="margin:0"><table class="stack"><thead><tr>${C.map(([k, n], i) => `<th${i ? ' class="n"' : ''}${S.ord == k ? ` aria-sort="${i ? 'descending' : 'ascending'}"` : ''}><button data-ord="${k}">${n}${S.ord == k ? (i ? ' ↓' : ' ↑') : ''}</button></th>`).join('')}</tr></thead>
<tbody>${l.map(x => `<tr>${C.map(([, n, f], i) => `<td${i ? ' class="n"' : ''} data-l="${n}">${f(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
}
const parametros = () => {
  const M = periodo(), p = {de: M[0], ate: M.at(-1), unidade: R.unidades[S.uni], convenio: R.convenios[S.conv]?.[0], modalidade: R.modalidades[S.mod], tipo: S.tipo, situacao: S.sit, q: S.q.trim()};
  return new URLSearchParams(Object.entries(p).filter(x => x[1]));
};
function exames() {
  setTimeout(listar);
  return `<h1>Exames</h1><p class="lead">Localize exames por situação, sem dados do paciente. Use o accession number para abrir o caso no sistema.</p>
<div class="row"><label class="cresce">Buscar<input id="q" type="search" autocomplete="off" placeholder="Accession, lote, código do exame ou procedimento" value="${e(S.q)}"></label>
<label>Situação<select id="sit">${SITEX.map(([k, n]) => `<option value="${k}"${S.sit == k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
${window.PREVIA ? '' : '<a class="botao fim" id="csv" download>Baixar para Excel</a>'}</div>
<section class="quadro" id="lista" aria-live="polite"><p>Carregando…</p></section>`;
}
async function listar() {
  const eu = ++vez, p = parametros();
  if ($('csv')) $('csv').href = `api/exames.csv?${p}`;
  p.set('pagina', S.p);
  let r;
  try {r = await (window.buscarExames || (async p => {const r = await fetch(`api/exames?${p}`); if (!r.ok) throw 0; return r.json()}))(p)}
  catch {r = null}
  if (eu != vez || !$('lista')) return; // chegou uma busca mais nova, ou a pessoa mudou de página
  if (!r) {$('lista').innerHTML = '<p>Não foi possível buscar os exames. Tente de novo em instantes.</p>'; return}
  const ps = Math.max(1, Math.ceil(r.total / 50)), cab = ['Data', 'Exame', 'Convênio', 'Lote e envio', 'Produzido', 'Glosado', 'Recebido'];
  $('lista').innerHTML = `<p><b>${exs(r.total)}</b>, somando ${rs(r.valor)}</p>` + (r.total ? `<div class="rol"><table class="stack"><thead><tr>${cab.map((c, i) => `<th${i > 3 ? ' class="n"' : ''}>${c}</th>`).join('')}</tr></thead><tbody>${r.exames.map(x => `<tr>${[
    dt(x.data_exame), `${e(x.procedimento)}<br><span class="mut">${e(x.accession_no || x.id_exame)}, ${e(x.unidade || 'Sem unidade')}</span>`, e(x.convenio),
    x.status_faturamento == 'Faturado' ? `Lote ${e(x.numero_lote)}<br><span class="mut">${x.data_envio_convenio ? 'enviado em ' + dt(x.data_envio_convenio) : 'não enviado'}</span>` : `Sem lote${x.ultimo_motivo_situacao ? `<br><span class="mut">${e(x.ultimo_motivo_situacao)}</span>` : ''}`,
    rs(x.valor_produzido), x.valor_glosado ? rs(x.valor_glosado) + (x.motivo_glosa ? `<br><span class="mut" style="white-space:normal">${e(x.motivo_glosa)}</span>` : '') : '–', x.valor_recebido ? rs(x.valor_recebido) : '–'
  ].map((c, i) => `<td class="${i > 3 ? 'n' : i ? '' : 'd'}" data-l="${cab[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<div class="row"><button data-p="-1"${S.p < 2 ? ' disabled' : ''}>Anterior</button><span>Página ${nf(S.p)} de ${nf(ps)}</span><button data-p="1"${S.p >= ps ? ' disabled' : ''}>Próxima</button></div>` : '');
}

/* estrutura */
const textoPeriodo = () => {const M = periodo(); return M.length == 1 ? `em ${ml(M[0])}` : `de ${ml(M[0])} a ${ml(M.at(-1))}`};
function filtros() {
  const anos = [...new Set(MM.map(m => m.slice(0, 4)))].reverse(), op = (l, v) => l.map(([k, n]) => `<option value="${k}"${String(v) === String(k) ? ' selected' : ''}>${e(n)}</option>`).join('');
  const sel = (id, n, l, on) => `<label>${n}<select id="f-${id}" data-f="${id}"${on ? ' class="on"' : ''}>${op(l, S[id])}</select></label>`;
  $('filtros').innerHTML = sel('per', 'Período do exame', [['3', 'Últimos 3 meses'], ['6', 'Últimos 6 meses'], ['12', 'Últimos 12 meses'], ['24', 'Últimos 24 meses'], ...anos.map(a => [a, a]), ['tudo', 'Todo o período']], S.per != '12') +
    sel('uni', 'Unidade', [['', 'Todas'], ...R.unidades.map((n, i) => [i, n])], S.uni !== '') + sel('mod', 'Modalidade', [['', 'Todas'], ...R.modalidades.map((n, i) => [i, n])], S.mod !== '') +
    sel('tipo', 'Atendimento', [['', 'Todos'], ['Plano', 'Plano'], ['Particular', 'Particular']], S.tipo) + sel('conv', 'Convênio', [['', 'Todos'], ...R.convenios.map((c, i) => [i, c[0]])], S.conv !== '') +
    `<button type="button" id="limpar">Limpar</button>`;
}
function mostrar() {
  const a = PAG.find(p => p[0] == location.hash.slice(1)) || PAG[0];
  $('menu').innerHTML = PAG.map(p => `<a href="#${p[0]}"${p == a ? ' aria-current="page"' : ''}>${p[1]}</a>`).join('');
  document.title = `${a[1]} | Portal Diagnostik`;
  $('dica').hidden = true;
  filtros();
  $('pagina').innerHTML = a[2](filtradas());
}
async function carregar() {
  let r, est;
  try {
    r = await fetch('api/resumo');
    const j = await r.json();
    if (!r.ok) throw j.erro;
    est = JSON.parse(r.headers.get('X-Portal')); R = j;
  } catch (x) {
    if (!R) $('pagina').innerHTML = `<p>${e(typeof x == 'string' ? x : 'Não foi possível carregar os dados. O servidor do portal está ligado?')}</p>`;
    else {$('falha').textContent = 'O portal não respondeu à última checagem. Os números abaixo podem estar atrasados.'; $('falha').hidden = false}
    return;
  }
  iniciar(R, est);
}
function iniciar(r, est) {
  // A posição de um nome nas listas pode mudar de uma atualização para outra: os filtros seguem o nome.
  const nomes = window.nomesFiltro?.() || {};
  R = r; MM = [...new Set(R.linhas.map(l => l[0]))].sort();
  for (const [k, d] of [['uni', 'unidades'], ['mod', 'modalidades'], ['conv', 'convenios']]) {
    const i = nomes[k] == null ? -1 : R[d].findIndex(x => (Array.isArray(x) ? x[0] : x) == nomes[k]);
    S[k] = i < 0 ? '' : i;
  }
  window.nomesFiltro = () => ({uni: R.unidades[S.uni], mod: R.modalidades[S.mod], conv: R.convenios[S.conv]?.[0]});
  const h = s => `${dt(s.slice(0, 10))} às ${s.slice(11, 16)}`;
  $('atualizado').textContent = `Dados de ${h(est.atualizado)}`;
  $('demo').hidden = est.demo != '1';
  $('falha').hidden = !est.falha;
  if (est.falha) $('falha').textContent = `A atualização de ${h(est.falha)} falhou. Os números são de ${h(est.atualizado)}.`;
  $('nota').textContent = 'Uso interno. Os períodos seguem a data do exame. Faturado é todo exame que está em um lote, mesmo antes do envio ao convênio.';
  mostrar();
}
$('filtros').onsubmit = x => x.preventDefault();
$('filtros').onchange = x => {const f = x.target.dataset.f; S[f] = x.target.value; S.p = 1; mostrar(); $('f-' + f).focus()};
$('filtros').onclick = x => {if (x.target.id == 'limpar') {Object.assign(S, {per: '12', uni: '', tipo: '', mod: '', conv: '', p: 1}); mostrar(); $('limpar').focus()}};
$('menu').onclick = $('pagina').onclick = x => {
  const a = x.target.closest('a[href^="#"]'), o = x.target.dataset.ord, p = x.target.dataset.p;
  if (a) {x.preventDefault(); S.p = 1; if (a.dataset.sit) S.sit = a.dataset.sit; if (location.hash.slice(1) == a.hash.slice(1)) mostrar(); else location.hash = a.hash}
  if (o) {S.ord = o; mostrar(); document.querySelector(`[data-ord=${o}]`).focus()}
  if (p) {S.p += +p; listar().then(() => $('lista').scrollIntoView())}
};
let espera;
$('pagina').oninput = x => {if (x.target.id == 'q') {S.q = x.target.value; S.p = 1; clearTimeout(espera); espera = setTimeout(listar, 300)}
  if (x.target.id == 'sit') {S.sit = x.target.value; S.p = 1; listar()}};
addEventListener('hashchange', () => {if (R) {mostrar(); scrollTo(0, 0)}});
const ver = x => {
  const a = x.target.closest?.('[data-dica]'), d = $('dica');
  if (!a) {d.hidden = true; return}
  d.innerHTML = a.dataset.dica; d.hidden = false;
  const c = a.getBoundingClientRect(), X = x.clientX || c.left + c.width / 2, Y = x.clientY || c.top + 20;
  d.style.left = Math.max(8, Math.min(X + 14, innerWidth - d.offsetWidth - 8)) + 'px';
  d.style.top = Math.max(8, Math.min(Y + 14, innerHeight - d.offsetHeight - 8)) + 'px';
};
document.addEventListener('pointermove', ver);
document.addEventListener('focusin', ver);
document.addEventListener('pointerdown', ver);
if (window.PREVIA) iniciar(PREVIA.resumo, PREVIA.estado);
else {
  carregar();
  // Os dados mudam a cada hora; quem deixa a aba aberta recebe os novos sem recarregar.
  setInterval(() => {if (!document.hidden && document.activeElement?.id != 'q') carregar()}, 10 * 60e3);
}
}
