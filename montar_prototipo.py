"""Monta em prototipo/ uma versão do portal que abre sem servidor (GitHub Pages, por exemplo), com exames FICTÍCIOS.
Os dados são gerados aqui, num banco temporário: nada do banco real do portal entra no protótipo."""
import datetime, json, pathlib, shutil, tempfile

import base, exemplo

DESTINO = base.AQUI / "prototipo"
CAMPOS = """id_exame accession_no data_exame unidade convenio modalidade procedimento valor_produzido valor_glosado
valor_recebido numero_lote data_envio_convenio status_faturamento motivo_glosa ultimo_motivo_situacao
possui_pendencias tipo_atendimento""".split()
BUSCA = """
// Faz no navegador a mesma busca que servidor.py faz no banco.
window.buscarExames = async p => {
  const g = k => p.get(k), q = (g('q') || '').toLowerCase(), pag = +g('pagina');
  const sit = {'sem-lote': x => x.status_faturamento != 'Faturado', 'nao-enviado': x => x.status_faturamento == 'Faturado' && !x.data_envio_convenio,
    enviado: x => x.data_envio_convenio, 'sem-recebimento': x => x.data_envio_convenio && !x.valor_recebido, glosado: x => x.valor_glosado > 0, pendencia: x => x.possui_pendencias}[g('situacao')];
  const l = PREVIA.exames.map(r => Object.fromEntries(PREVIA.campos.map((c, i) => [c, r[i]]))).filter(x => {
    const m = x.data_exame.slice(0, 7);
    return m >= g('de') && m <= g('ate') && (!g('unidade') || x.unidade == g('unidade')) && (!g('convenio') || x.convenio == g('convenio')) &&
      (!g('modalidade') || x.modalidade == g('modalidade')) && (!g('tipo') || x.tipo_atendimento == g('tipo')) && (!sit || sit(x)) &&
      (!q || [x.id_exame, x.accession_no, x.numero_lote].some(v => String(v).toLowerCase() == q) || x.procedimento.toLowerCase().includes(q))});
  return {total: l.length, valor: l.reduce((a, x) => a + x.valor_produzido, 0), exames: l.slice((pag - 1) * 50, pag * 50)};
};
"""

with tempfile.TemporaryDirectory() as tmp:
    base.ARQ = pathlib.Path(tmp) / "dados" / "demo.db"
    base.gravar(exemplo.gerar(datetime.date.today()), demo=True)
    with base.abrir() as con:
        exames = con.execute(f"SELECT {', '.join(CAMPOS)} FROM exames ORDER BY data_exame DESC, id_exame DESC").fetchall()
        previa = {"resumo": base.resumo(con), "campos": CAMPOS, "exames": exames,
                  "estado": {"atualizado": base.ler(con, "atualizado"), "falha": None, "demo": "1"}}

shutil.rmtree(DESTINO, ignore_errors=True)
shutil.copytree(base.AQUI / "site", DESTINO)
(DESTINO / "dados-ficticios.js").write_text(
    "window.PREVIA = " + json.dumps(previa, ensure_ascii=False, separators=(",", ":")) + ";\n" + BUSCA, encoding="utf-8")
pagina = (DESTINO / "index.html").read_text(encoding="utf-8")
marca = '<script src="portal.js"></script>'
if marca not in pagina:
    raise SystemExit("index.html mudou: não achei onde incluir os dados fictícios")
(DESTINO / "index.html").write_text(pagina.replace(marca, '<script src="dados-ficticios.js"></script>\n' + marca), encoding="utf-8")
print("prototipo/ pronto")
