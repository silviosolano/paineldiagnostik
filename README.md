# Painel de Resultados da Diagnostik

Painel web de produção e faturamento, com as mesmas páginas, cores e contas do Power BI.
**Todos os dados deste repositório são fictícios.** Protótipo: https://silviosolano.github.io/paineldiagnostik/

Este repositório é público: consultas ao banco, senhas e dados reais nunca entram aqui.

## Ver no computador

Com o Python 3.10 ou mais novo, na pasta do projeto, rode `python montar_prototipo.py` e abra `prototipo/index.html`.

| Arquivo | O que faz |
|---|---|
| `site/index.html` | menu, título, filtros e o espaço da página |
| `site/estilo.css` | cores, letras e disposição; as cores dos exames ficam no começo |
| `site/portal.js` | filtra, soma e desenha as páginas Produção e Faturamento |
| `templates/entrar.html` | tela de login, usada só na versão com servidor |
| `exemplo.py` | inventa os dados |
| `base.py` | junta os dados num formato compacto, para o navegador filtrar na hora |
| `montar_prototipo.py` | junta tudo numa versão que abre sem servidor |

A cada mudança no ramo `main`, `.github/workflows/publicar.yml` publica o protótipo no GitHub Pages.

## O que cada número significa

**Produção**, pela data do exame. "Mês Atual" vai do dia 1º até ontem.

- **Médias**: total dividido pelos dias que tiveram atendimento.
- **Previsões**: média diária do mês atual vezes os dias do mês.

**Faturamento**, pela data de envio ao convênio.

- **Valor Faturado**: exames que estão em um lote, mesmo que ainda não enviados.
- **Previsão de Faturamento**: o que vence no mês atual.
- **A Receber**: faturado no mês menos o que vence no mês, conta pedida pelo cliente. Pode ser negativa.
- **Por Motivo Glosa**: valor faturado dos exames que tiveram aquela glosa.
