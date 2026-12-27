"""Monta em prototipo/ uma versão do portal que abre sem servidor (GitHub Pages, por exemplo), com dados FICTÍCIOS.
Os dados são gerados aqui: nada da pasta dados/ entra no protótipo."""
import datetime, json, shutil

import base, exemplo

DESTINO = base.AQUI / "prototipo"
MARCA = '<script src="portal.js"></script>'

shutil.rmtree(DESTINO, ignore_errors=True)
shutil.copytree(base.AQUI / "site", DESTINO)
dados = base.montar(*exemplo.gerar(datetime.date.today()), base.agora(), demo=True)
(DESTINO / "dados-ficticios.js").write_text(
    "window.PREVIA = " + json.dumps(dados, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
pagina = (DESTINO / "index.html").read_text(encoding="utf-8")
if MARCA not in pagina:
    raise SystemExit("index.html mudou: não achei onde incluir os dados fictícios")
(DESTINO / "index.html").write_text(
    pagina.replace(MARCA, '<script src="dados-ficticios.js"></script>\n' + MARCA), encoding="utf-8")
print("prototipo/ pronto")
