"""Banco local do portal (SQLite): estrutura, gravação e o resumo que as páginas leem."""
import configparser, contextlib, datetime, gzip, json, pathlib, sqlite3

AQUI = pathlib.Path(__file__).resolve().parent
ARQ = AQUI / "dados" / "portal.db"
# Colunas do consulta.sql, na mesma ordem.
COLUNAS = """id_exame accession_no id_atendimento data_exame data_geracao_lote data_envio_convenio data_vencimento
data_recebimento unidade convenio plano tipo_atendimento modalidade procedimento valor_produzido valor_faturado
valor_glosado valor_glosado_material valor_recuperado valor_recebido valor_perda qtd_glosas motivo_glosa
status_faturamento numero_lote situacao_lote situacao_exame ultimo_motivo_situacao possui_pendencias""".split()
VALORES = {c for c in COLUNAS if c.startswith("valor_")}
SITUACOES = ["Sem lote", "Em lote, não enviado", "Enviado"]
SITUACAO_SQL = """CASE WHEN status_faturamento <> 'Faturado' THEN 0
                       WHEN data_envio_convenio IS NULL THEN 1 ELSE 2 END"""


def config():
    c = configparser.ConfigParser()
    c.read_dict({"banco": {"dsn": ""}, "dados": {"desde": ""},
                 "servidor": {"endereco": "127.0.0.1", "porta": "8050"}})
    c.read(AQUI / "config.ini", encoding="utf-8-sig")
    return c


@contextlib.contextmanager
def abrir():
    ARQ.parent.mkdir(exist_ok=True)
    con = sqlite3.connect(ARQ, timeout=30)
    try:
        con.execute("PRAGMA journal_mode=WAL")
        con.execute(f"CREATE TABLE IF NOT EXISTS exames ({', '.join(COLUNAS)}, PRIMARY KEY (id_exame))")
        con.execute("CREATE TABLE IF NOT EXISTS estado (chave PRIMARY KEY, valor)")
        yield con
    finally:
        con.close()


def ler(con, chave):
    r = con.execute("SELECT valor FROM estado WHERE chave = ?", (chave,)).fetchone()
    return r and r[0]


def guardar(con, chave, valor):
    con.execute("INSERT OR REPLACE INTO estado VALUES (?, ?)", (chave, valor))


def agora():
    return datetime.datetime.now().isoformat(timespec="minutes")


def normal(coluna, v):
    if v is None:
        return 0 if coluna in VALORES else None
    if coluna in VALORES:
        return round(float(v), 2)
    if coluna == "possui_pendencias":  # o driver ODBC pode mandar o booleano como texto
        return int(str(v).lower() in ("1", "t", "true"))
    if isinstance(v, datetime.date):
        return v.isoformat()[:10]
    return v if isinstance(v, (int, str)) else str(v)


def gravar(linhas, demo=False):
    """Troca todos os exames numa transação só: quem está no portal vê os dados antigos até terminar.
    Recusa uma carga vazia ou muito menor que a anterior, sinal de leitura incompleta."""
    linhas = [[normal(c, v) for c, v in zip(COLUNAS, l, strict=True)] for l in linhas]
    with abrir() as con, con:
        antes = 0 if ler(con, "demo") == "1" else con.execute("SELECT count(*) FROM exames").fetchone()[0]
        if not linhas or len(linhas) < antes * 0.7:
            raise ValueError(f"a consulta trouxe {len(linhas)} exames e o portal tinha {antes}; nada foi alterado")
        con.execute("DELETE FROM exames")
        con.executemany(f"INSERT INTO exames VALUES ({','.join('?' * len(COLUNAS))})", linhas)
        guardar(con, "atualizado", agora())
        guardar(con, "demo", "1" if demo else "0")
        guardar(con, "falha", None)
        guardar(con, "resumo", gzip.compress(json.dumps(resumo(con), ensure_ascii=False,
                                                         separators=(",", ":")).encode()))
    return len(linhas)


def resumo(con):
    """Totais por mês do exame, mês de envio, unidade, convênio, modalidade e situação.
    Vai inteiro para o navegador, que filtra na hora. Não leva nenhum exame individual."""
    dims = {}

    def lista(nome, sql):
        dims[nome] = [list(r) if len(r) > 1 else r[0] for r in con.execute(sql)]
        return {(r[0] if isinstance(r, list) else r): i for i, r in enumerate(dims[nome])}

    u = lista("unidades", "SELECT DISTINCT coalesce(unidade, 'Sem unidade') FROM exames ORDER BY 1")
    c = lista("convenios", "SELECT convenio, max(tipo_atendimento) FROM exames GROUP BY 1 ORDER BY 1")
    m = lista("modalidades", "SELECT DISTINCT modalidade FROM exames ORDER BY 1")
    chaves = "substr(data_exame, 1, 7), coalesce(unidade, 'Sem unidade'), convenio, modalidade"
    linhas = [[r[0], u[r[1]], c[r[2]], m[r[3]], *r[4:]] for r in con.execute(f"""
        SELECT {chaves}, {SITUACAO_SQL} AS situacao, coalesce(substr(data_envio_convenio, 1, 7), ''),
               count(*), round(sum(valor_produzido), 2), round(sum(valor_faturado), 2),
               round(sum(valor_glosado + valor_glosado_material), 2), round(sum(valor_recuperado), 2),
               round(sum(valor_recebido), 2), round(sum(valor_perda), 2),
               -- em aberto: o que já está em lote e ainda não foi recebido nem dado como perda
               round(sum(CASE WHEN status_faturamento = 'Faturado'
                              THEN max(valor_faturado - valor_recebido - valor_perda, 0) ELSE 0 END), 2),
               sum(valor_glosado + valor_glosado_material > 0),
               coalesce(sum(julianday(data_recebimento) - julianday(data_envio_convenio)), 0),
               count(julianday(data_recebimento) - julianday(data_envio_convenio))
          FROM exames WHERE data_exame IS NOT NULL GROUP BY 1, 2, 3, 4, 5, 6""")]
    motivos = {}
    for *k, texto, n, valor in con.execute(f"""
            SELECT {chaves}, coalesce(motivo_glosa, 'Sem motivo informado'), count(*),
                   sum(valor_glosado + valor_glosado_material)
              FROM exames WHERE data_exame IS NOT NULL AND valor_glosado + valor_glosado_material > 0
             GROUP BY 1, 2, 3, 4, 5"""):
        for motivo in texto.split(" | "):  # um exame com dois motivos conta nos dois
            s = motivos.setdefault((k[0], u[k[1]], c[k[2]], m[k[3]], motivo), [0, 0])
            s[0] += n
            s[1] += valor
    return {**dims, "linhas": linhas, "motivos": [[*k, n, round(v, 2)] for k, (n, v) in motivos.items()]}
