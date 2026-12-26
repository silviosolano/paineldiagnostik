"""Enche o portal com exames FICTÍCIOS, para ver as telas sem o banco. A próxima atualização real os substitui."""
import datetime, random

import base

MODALIDADES = {"RM": (620, .20, ["Crânio", "Coluna lombar", "Joelho", "Ombro"]),
               "TC": (380, .19, ["Tórax", "Abdome total", "Crânio", "Seios da face"]),
               "US": (135, .29, ["Abdome total", "Obstétrica", "Tireoide", "Mamas"]),
               "RX": (52, .20, ["Tórax PA e perfil", "Coluna lombar", "Mão e punho"]),
               "Mamografia": (118, .09, ["Digital bilateral"]), "Consulta": (160, .03, ["Consulta médica"])}
# peso, dias até enviar, dias até pagar, chance de glosa
CONVENIOS = {"Convênio Aurora": (.27, 24, 38, .07), "Saúde Horizonte": (.21, 30, 52, .13),
             "Plano Vida Plena": (.16, 27, 41, .06), "Assistência Ipê": (.12, 41, 74, .19),
             "Cooperativa Atlântica": (.10, 22, 33, .05), "Particular": (.14, 0, 0, 0)}
MOTIVOS = ["Guia sem autorização", "Código de procedimento inválido", "Cobrança em duplicidade",
           "Material não coberto", "Prazo de envio vencido", "Falta assinatura do beneficiário"]


def gerar(hoje, n=9000):
    s = random.Random(7)
    sortear = lambda d, i: s.choices(list(d), [v[i] for v in d.values()])[0]
    inicio = hoje - datetime.timedelta(days=720)
    for i in range(n):
        data = inicio + datetime.timedelta(days=int(720 * s.random() ** .85))
        mod, conv = sortear(MODALIDADES, 1), sortear(CONVENIOS, 0)
        preco, _, partes = MODALIDADES[mod]
        _, ate_envio, ate_pagar, chance = CONVENIOS[conv]
        particular = conv == "Particular"
        valor = round(preco * s.uniform(.75, 1.35) * (1.5 if particular else 1), 2)
        l = dict.fromkeys(base.COLUNAS)
        l.update(id_exame=100001 + i, accession_no=f"EX{100001 + i}", id_atendimento=50001 + i // 2, data_exame=data,
                 unidade=s.choices(["Unidade Centro", "Unidade Norte", "Unidade Sul"], [5, 3, 2])[0], convenio=conv,
                 plano=conv if particular else s.choice(["Básico", "Executivo"]),
                 tipo_atendimento="Particular" if particular else "Plano", modalidade=mod,
                 procedimento=f"{mod} {s.choice(partes)}" if mod != "Consulta" else partes[0], valor_produzido=valor,
                 status_faturamento="Não faturado", situacao_exame="Laudado", qtd_glosas=0, possui_pendencias=False)
        if particular:
            l.update(valor_recebido=valor, data_recebimento=data)
        elif s.random() < .025:
            l.update(possui_pendencias=True, ultimo_motivo_situacao="Aguardando guia")
        else:
            lote = data + datetime.timedelta(days=s.randint(3, 20))
            envio = lote + datetime.timedelta(days=max(1, int(s.gauss(ate_envio - 11, 6))))
            pago = envio + datetime.timedelta(days=max(8, int(s.gauss(ate_pagar, 12))))
            if lote <= hoje:
                l.update(status_faturamento="Faturado", valor_faturado=valor, data_geracao_lote=lote,
                         numero_lote=f"{lote:%y%m}{list(CONVENIOS).index(conv) + 1}", situacao_lote="Aberto")
            if envio <= hoje and s.random() > .012:
                l.update(data_envio_convenio=envio, situacao_lote="Enviado",
                         data_vencimento=envio + datetime.timedelta(days=30))
                if pago <= hoje:
                    glosa = round(valor * s.choice([.2, .5, 1]), 2) if s.random() < chance else 0
                    volta = glosa if s.random() < .45 else 0
                    l.update(valor_recebido=round(valor - glosa + volta, 2), valor_recuperado=volta, valor_glosado=glosa,
                             valor_perda=0 if volta or s.random() < .5 else glosa, qtd_glosas=int(glosa > 0),
                             data_recebimento=pago if glosa < valor or volta else None,
                             motivo_glosa=" | ".join(sorted(s.sample(MOTIVOS, s.choice([1, 1, 1, 2])))) if glosa else None)
        yield list(l.values())


if __name__ == "__main__":
    with base.abrir() as con:
        if base.ler(con, "demo") == "0":
            raise SystemExit("O portal já tem dados reais; os exemplos não foram gravados.")
    print(base.gravar(gerar(datetime.date.today()), demo=True), "exames fictícios gravados")
