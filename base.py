"""Onde os dados do portal ficam neste computador e como são gravados."""
import configparser, datetime, gzip, json, os, pathlib, time

AQUI = pathlib.Path(__file__).resolve().parent
PASTA = AQUI / "dados"
# Colunas das consultas, na mesma ordem.
PRODUCAO = "data unidade exame procedimento convenio tipo paciente numero_paciente valor".split()
FATURAMENTO = """data envio vencimento unidade exame procedimento convenio paciente motivo faturado
produzido glosado recuperado recebido perda""".split()
NUMEROS = {"numero_paciente", "valor", "faturado", "produzido", "glosado", "recuperado", "recebido", "perda"}


def config():
    c = configparser.ConfigParser(interpolation=None)
    c.BOOLEAN_STATES = {"sim": True, "não": False, "nao": False}
    c.read_dict({"banco": {"dsn": ""}, "dados": {"desde": ""},
                 "servidor": {"endereco": "127.0.0.1", "porta": "8050", "https": "não"}, "links": {"animati": ""}})
    c.read(AQUI / "config.ini", encoding="utf-8-sig")
    return c


def agora():
    return datetime.datetime.now().astimezone().isoformat(timespec="seconds")


def compactar(colunas, linhas):
    """Guarda coluna por coluna. Nos textos e datas, cada valor aparece uma vez em "dic" e as linhas levam o número dele."""
    dic, col = {}, {}
    for nome, valores in zip(colunas, zip(*linhas), strict=True):
        if nome in NUMEROS:
            valores = [round(float(v or 0), 2) for v in valores]
            col[nome] = [int(v) if v.is_integer() else v for v in valores]
        else:
            valores = [v.isoformat()[:10] if isinstance(v, datetime.date) else v for v in valores]
            dic[nome] = sorted({v for v in valores if v is not None})
            posicao = {v: i for i, v in enumerate(dic[nome])}
            col[nome] = [posicao.get(v, -1) for v in valores]  # -1 = sem valor
    return {"n": len(linhas), "dic": dic, "col": col}


def ler_estado():
    try:
        return json.loads((PASTA / "estado.json").read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {}


def trocar(nome, conteudo):
    """Grava ao lado e troca de uma vez: o portal nunca lê um arquivo pela metade."""
    PASTA.mkdir(exist_ok=True)
    novo = PASTA / (nome + ".novo")
    novo.write_bytes(conteudo)
    for tentativa in range(20):
        try:
            return os.replace(novo, PASTA / nome)
        except PermissionError:  # no Windows, a troca espera quem estiver lendo o arquivo
            if tentativa == 19:
                raise
            time.sleep(.25)


def guardar_estado(**mudancas):
    trocar("estado.json", json.dumps(ler_estado() | mudancas, ensure_ascii=False).encode())


def montar(producao, faturamento, quando, demo=False):
    return {"atualizado": quando, "demo": demo, "producao": compactar(PRODUCAO, producao),
            "faturamento": compactar(FATURAMENTO, faturamento)}


def gravar(producao, faturamento, demo=False):
    """Recusa uma carga vazia ou muito menor que a anterior, sinal de leitura incompleta."""
    antes, total = ler_estado(), {"producao": len(producao), "faturamento": len(faturamento)}
    for nome, n in total.items():
        tinha = 0 if antes.get("demo") else antes.get(nome, 0)
        if not n or n < tinha * .7:
            raise ValueError(f"a consulta de {nome} trouxe {n} linhas e o portal tinha {tinha}; nada foi alterado")
    quando = agora()
    dados = json.dumps(montar(producao, faturamento, quando, demo), ensure_ascii=False, separators=(",", ":"))
    trocar("portal.json.gz", gzip.compress(dados.encode(), 6))
    guardar_estado(**total, atualizado=quando, demo=demo, falha=None)
    return total
