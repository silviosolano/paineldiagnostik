# Portal Diagnostik

Painel web de faturamento, feito para funcionar em paralelo ao Power BI e substituí-lo no futuro.
**Todos os dados deste repositório são fictícios.** Protótipo: https://silviosolano.github.io/paineldiagnostik/

## Etapa 1: protótipo

Precisa só do Python 3.10 ou mais novo. Na pasta do projeto:

```
python montar_prototipo.py
```

Isso cria a pasta `prototipo/`. Abra o `index.html` dela no navegador.

| Arquivo | O que faz | Equivale, no Dados da Mega, a |
|---|---|---|
| `site/index.html` | topo, menu, filtros e rodapé | `modelo.html` |
| `site/estilo.css` | cores, letras e disposição | `estilo.css` |
| `site/portal.js` | calcula os totais, desenha as cinco páginas e aplica os filtros | `portal.js` |
| `exemplo.py` | inventa os exames | `concursos.csv` |
| `base.py` | grava os exames num banco local e resume por mês, unidade, convênio e modalidade | não tem |
| `montar_prototipo.py` | junta tudo numa versão que abre sem servidor | `montar.py` |

Para experimentar: troque `--marca:#14558f` por outra cor em `site/estilo.css`, rode o comando de novo e recarregue a página.

A cada mudança no ramo `main`, `.github/workflows/publicar.yml` monta e publica o protótipo no GitHub Pages.

Este repositório é público: consultas ao banco, senhas e dados reais nunca entram aqui.

## Próximas etapas

2. Ligar ao banco, na máquina virtual, por VPN e ODBC
3. Atualizar sozinho a cada 1 hora
4. Login e endereço próprio

## O que cada número significa

- **Produzido**: valor de todos os exames realizados.
- **Faturado**: exame que está em um lote, mesmo que não enviado.
- **Glosado**: glosa do procedimento mais glosa do material.
- **Recuperado**: já está dentro do recebido.
- **Em aberto**: faturado menos recebido menos perda, exame a exame, sem valores negativos.
- **Período**: sempre pela data do exame.
