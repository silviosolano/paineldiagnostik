"""Inventa os dados do protótipo: convênios, pacientes, exames e valores são todos FICTÍCIOS."""
import datetime, random

import base

DIAS = 280
# preço médio, peso no volume, procedimentos do mais ao menos comum
EXAMES = {
    "Ressonância": (390, 45, ["RM JOELHO", "RM COLUNA LOMBAR", "RM CRÂNIO", "RM OMBRO", "RM PELVE", "RM TORNOZELO"]),
    "Tomografia": (330, 18, ["TC TÓRAX", "TC ABDOME TOTAL", "TC CRÂNIO", "TC SEIOS DA FACE", "TC COLUNA"]),
    "Ultrassom": (120, 20, ["USG ABDOME TOTAL", "USG TIREOIDE", "USG MAMAS", "USG OBSTÉTRICA", "USG PRÓSTATA", "USG OMBRO"]),
    "Raio-X": (45, 17, ["RX TÓRAX", "RX MÃO", "RX JOELHO", "RX COLUNA", "RX PÉ"]),
}
# peso, dias até o envio, chance de glosa
CONVENIOS = {"CONVÊNIO AURORA": (24, 24, .06), "SAÚDE HORIZONTE": (19, 30, .11), "PLANO VIDA PLENA": (15, 27, .05),
             "ASSISTÊNCIA IPÊ": (10, 41, .15), "COOPERATIVA ATLÂNTICA": (8, 22, .04), "SAÚDE CERRADO": (5, 26, .08),
             "PLANO JATOBÁ": (3, 33, .07), "PARTICULAR": (16, 0, 0)}
UNIDADES = {"Unidade Centro": 6, "Unidade Norte": 3, "Unidade Sul": 2}
NOMES = """ANA BRUNO CARLA DANIEL ELISA FABIO GABRIELA HELENA IGOR JULIA KARINA LUCAS MARIA NELSON OLIVIA PAULO RAFAEL
SOFIA TIAGO VERA WAGNER YARA ANDRE BEATRIZ CAIO DENISE EDUARDO FLAVIA GUSTAVO ISABEL JOAO LARISSA MARCOS NATALIA""".split()
MOTIVOS = ["GUIA SEM AUTORIZAÇÃO", "COBRANÇA EM DUPLICIDADE", "VALOR ACIMA DA TABELA", "PRAZO DE ENVIO VENCIDO",
           "FALTA ASSINATURA DO BENEFICIÁRIO", "CÓDIGO DE PROCEDIMENTO INVÁLIDO", "LAUDO NÃO ANEXADO"]


def gerar(hoje):
    s = random.Random(11)
    sortear = lambda pesos: s.choices(list(pesos), list(pesos.values()))[0]
    decai = lambda itens: s.choices(itens, [1 / (i + 1.5) for i in range(len(itens))])[0]
    producao, faturamento, paciente = [], [], 0
    for d in range(DIAS, -1, -1):
        data = hoje - datetime.timedelta(days=d)
        movimento = [62, 66, 60, 63, 58, 30, 8][data.weekday()] * s.uniform(.85, 1.15) * (1.15 - d / DIAS * .3)
        for _ in range(round(movimento / 1.5)):
            paciente += 1
            nome, unidade, conv = s.choice(NOMES), sortear(UNIDADES), sortear({k: v[0] for k, v in CONVENIOS.items()})
            for _ in range(s.choice([1, 1, 1, 2, 3])):
                exame = sortear({k: v[1] for k, v in EXAMES.items()})
                preco, _, procs = EXAMES[exame]
                proc, valor = decai(procs), round(preco * s.uniform(.7, 1.4), 2)
                producao.append((data, unidade, exame, proc, conv, "Particular" if conv == "PARTICULAR" else "Convênio",
                                 nome, paciente, valor))
                faturamento.append(cobrar(s, hoje, data, unidade, exame, proc, conv, nome, valor, decai))
    return producao, faturamento


def cobrar(s, hoje, data, unidade, exame, proc, conv, nome, valor, decai):
    _, prazo, chance = CONVENIOS[conv]
    envio = vencimento = motivo = None
    glosado = recuperado = perda = recebido = 0
    lote = data + datetime.timedelta(days=5) <= hoje and conv != "PARTICULAR"
    if conv == "PARTICULAR":
        recebido = valor
    elif lote and s.random() > .02:
        dia = data + datetime.timedelta(days=max(6, int(s.gauss(prazo, 7))))
        # os lotes saem quase todos nos dez primeiros dias úteis do mês
        dia = dia.replace(day=s.choice([2, 3, 3, 4, 4, 4, 7, 7, 8, 10, 14, 21]))
        if dia <= data:
            dia = data + datetime.timedelta(days=6)
        if dia <= hoje:
            envio, vencimento = dia, dia + datetime.timedelta(days=30)
    if envio and vencimento + datetime.timedelta(days=s.randint(-3, 12)) <= hoje:
        if s.random() < chance:
            motivo, glosado = decai(MOTIVOS), round(valor * s.choice([.3, .6, 1]), 2)
            if s.random() < .35:
                recuperado = glosado
            elif s.random() < .3:
                perda = glosado
        recebido = round(valor - glosado + recuperado, 2)
    return (data, envio, vencimento, unidade, exame, proc, conv, nome, motivo, int(lote), valor,
            glosado, recuperado, recebido, perda)


if __name__ == "__main__":
    e = base.ler_estado()
    if e.get("atualizado") and not e.get("demo"):
        raise SystemExit("O portal já tem dados reais; os exemplos não foram gravados.")
    print(base.gravar(*gerar(datetime.date.today()), demo=True), "linhas fictícias")
