// Baixa uma tabela em Excel, CSV ou PDF. O arquivo é montado no navegador; nada passa por outro site.
// colunas: [[título, tipo]], com tipo 'texto', 'data' (AAAA-MM-DD) ou 'valor'; linhas: listas na mesma ordem.
const exportar = (() => {
  const baixar = (partes, tipo, nome) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(partes, {type: tipo}));
    a.download = nome;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  };

  // No formato que o Excel em português abre direto: ponto e vírgula, vírgula decimal e marca de acentos no começo.
  function csv(nome, colunas, linhas) {
    const celula = (v, tipo) => {
      if (v == null || v === '') return '';
      if (tipo == 'valor') return v.toFixed(2).replace('.', ',');
      if (tipo == 'data') return v.split('-').reverse().join('/');
      if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; // senão o Excel leria o texto como fórmula
      return /[;"\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
    };
    const texto = [colunas.map(c => c[0]), ...linhas.map(l => l.map((v, i) => celula(v, colunas[i][1])))].map(l => l.join(';')).join('\r\n');
    baixar(['\ufeff', texto, '\r\n'], 'text/csv;charset=utf-8', nome + '.csv');
  }

  // Um arquivo .xlsx é um zip com alguns textos XML dentro.
  const TABELA = Uint32Array.from({length: 256}, (_, n) => {for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n});
  const crc = b => {let c = -1; for (const x of b) c = TABELA[(c ^ x) & 255] ^ c >>> 8; return ~c >>> 0};
  async function zip(arquivos) {
    const partes = [], indice = [];
    let pos = 0;
    for (const [nome, texto] of arquivos) {
      const n = new TextEncoder().encode(nome), b = new TextEncoder().encode(texto);
      const z = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
      const comum = [20, 0, 8, 0, 0x21, crc(b), z.length, b.length, n.length, 0], larg = [2, 2, 2, 2, 2, 4, 4, 4, 2, 2];
      const monta = (campos, larguras) => {
        const d = new DataView(new ArrayBuffer(larguras.reduce((a, x) => a + x)));
        let p = 0;
        campos.forEach((v, i) => {larguras[i] == 4 ? d.setUint32(p, v, true) : d.setUint16(p, v, true); p += larguras[i]});
        return new Uint8Array(d.buffer);
      };
      partes.push(monta([0x04034b50, ...comum], [4, ...larg]), n, z);
      indice.push(monta([0x02014b50, 20, ...comum, 0, 0, 0, 0, pos], [4, 2, ...larg, 2, 2, 2, 4, 4]), n);
      pos += 30 + n.length + z.length;
      if (nome == arquivos.at(-1)[0]) {
        const tam = indice.reduce((a, x) => a + x.length, 0);
        indice.push(monta([0x06054b50, 0, 0, arquivos.length, arquivos.length, tam, pos, 0], [4, 2, 2, 2, 2, 4, 4, 2]));
      }
    }
    return [...partes, ...indice];
  }
  async function excel(nome, colunas, linhas, aba) {
    const x = s => String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, '').replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'})[c]);
    const texto = (s, e = '') => `<c${e} t="inlineStr"><is><t xml:space="preserve">${x(s)}</t></is></c>`;
    const celula = (v, tipo) => v == null || v === '' ? '<c/>' : tipo == 'valor' ? `<c s="3"><v>${v}</v></c>` : tipo == 'data' ? `<c s="2"><v>${Date.parse(v) / 864e5 + 25569}</v></c>` : texto(v);
    const larguras = colunas.map(([t, tipo], i) => tipo == 'texto' ? Math.min(50, linhas.slice(0, 2000).reduce((m, l) => Math.max(m, (l[i] || '').length), t.length) + 3) : 16);
    const ultima = String.fromCharCode(64 + colunas.length) + (linhas.length + 1), cab = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/', T = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
    const partes = await zip([
      ['[Content_Types].xml', `${cab}<Types xmlns="${M}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${T}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/></Types>`],
      ['_rels/.rels', `${cab}<Relationships xmlns="${M}package/2006/relationships"><Relationship Id="rId1" Type="${M}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${cab}<workbook xmlns="${M}spreadsheetml/2006/main" xmlns:r="${M}officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets><sheet name="${x(aba)}" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'${x(aba)}'!$A$1:$${ultima.replace(/(\d+)/, '$$$1')}</definedName></definedNames></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${cab}<Relationships xmlns="${M}package/2006/relationships"><Relationship Id="rId1" Type="${M}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${M}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      // estilos: 0 comum, 1 título, 2 data, 3 valor em reais
      ['xl/styles.xml', `${cab}<styleSheet xmlns="${M}spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="&quot;R$&quot;\\ #,##0.00;\\-&quot;R$&quot;\\ #,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F4152"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" numFmtId="164" applyNumberFormat="1"/><xf xfId="0" numFmtId="165" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
      ['xl/worksheets/sheet1.xml', `${cab}<worksheet xmlns="${M}spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${larguras.map((l, i) => `<col min="${i + 1}" max="${i + 1}" width="${l}" customWidth="1"/>`).join('')}</cols><sheetData><row>${colunas.map(c => texto(c[0], ' s="1"')).join('')}</row>${linhas.map(l => `<row>${l.map((v, i) => celula(v, colunas[i][1])).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${ultima}"/></worksheet>`]]);
    baixar(partes, T + 'sheet', nome + '.xlsx');
  }
  // PDF em A4 deitado, com a letra do portal. O texto longo quebra de linha, para nada ficar cortado.
  const WIN = new Map([...'€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'].map((c, i) => [c, [128, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 142, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 158, 159][i]]));
  const codigos = t => {
    const r = [];
    for (const c of String(t).normalize('NFC')) {
      const n = c.codePointAt(0), b = c.normalize('NFD').charCodeAt(0);
      r.push(n > 31 && n < 127 || n > 159 && n < 256 ? n : WIN.get(c) ?? (n < 32 ? 32 : b > 31 && b < 127 ? b : 63));
    }
    return r;
  };
  let fontes;
  async function pdf(nome, colunas, linhas, titulo, {detalhes, rodape, total}) {
    fontes ||= await fetch('fontes/pdf.json').then(r => {if (!r.ok) throw Error('fonte'); return r.json()});
    const logo = new Image(); logo.src = 'logo.png'; await logo.decode();
    const L = 841.89, A = 595.28, M = 32, util = L - 2 * M, CORPO = 8, LINHA = 10.5, FOLGA = 5;
    const larg = (t, f, tam) => codigos(t).reduce((a, c) => a + fontes[f].larguras[c - 32], 0) * tam / 1000;
    const reais = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});
    const texto = (v, tipo) => v == null || v === '' ? '' : tipo == 'valor' ? reais.format(v) : tipo == 'data' ? v.split('-').reverse().join('/') : String(v);
    const medidas = new Map, medir = t => {let m = medidas.get(t); if (m == null) medidas.set(t, m = larg(t, 'comum', CORPO)); return m};
    const quebrar = (t, max, f, tam) => { // devolve as linhas do texto que cabem na largura
      const r = []; let atual = '';
      for (let p of String(t).split(/\s+/)) {
        const junto = atual ? atual + ' ' + p : p;
        if (larg(junto, f, tam) <= max) {atual = junto; continue}
        if (atual) r.push(atual);
        while (larg(p, f, tam) > max && p.length > 1) {let n = p.length - 1; while (n > 1 && larg(p.slice(0, n), f, tam) > max) n--; r.push(p.slice(0, n)); p = p.slice(n)}
        atual = p;
      }
      return [...r, atual];
    };
    // Largura das colunas: a do maior conteúdo; se a soma não couber, só as mais largas encolhem.
    const quer = colunas.map(([t, tipo], i) => Math.max(larg(t, 'forte', CORPO), tipo == 'valor' ? larg(reais.format(total), 'forte', CORPO) : 0, linhas.reduce((m, l) => Math.max(m, medir(texto(l[i], tipo))), 0)) + 2 * FOLGA + .5);
    let teto = Math.max(...quer);
    while (quer.reduce((a, x) => a + Math.min(x, teto), 0) > util) teto -= 2;
    const cols = quer.map(x => Math.min(x, teto)), sobra = (util - cols.reduce((a, x) => a + x, 0)) / cols.length, X = [M];
    cols.forEach((x, i) => {cols[i] = x + sobra; X.push(X[i] + x + sobra)});

    const n = v => +v.toFixed(2), esc = t => codigos(t).map(c => c == 40 || c == 41 || c == 92 ? '\\' + String.fromCharCode(c) : c > 126 ? '\\' + c.toString(8) : String.fromCharCode(c)).join('');
    const escrever = (t, x, y, tam, f = 'comum', cor = '.13 .16 .18') => `BT /${f == 'forte' ? 'F2' : 'F1'} ${tam} Tf ${cor} rg ${n(x)} ${n(A - y)} Td (${esc(t)}) Tj ET\n`;
    const bloco = (x, y, w, h, cor) => `${cor} rg ${n(x)} ${n(A - y - h)} ${n(w)} ${n(h)} re f\n`;
    const paginas = [], FIM = A - 40;
    let s = '', y = 0, listra = 0;
    const cabecalho = () => {
      s += bloco(M, y, util, 20, '.059 .255 .322');
      colunas.forEach(([t, tipo], i) => {s += escrever(t, tipo == 'valor' ? X[i + 1] - FOLGA - larg(t, 'forte', CORPO) : X[i] + FOLGA, y + 13, CORPO, 'forte', '1 1 1')});
      y += 20; listra = 0;
    };
    const virar = () => {paginas.push(s); s = ''; y = M; cabecalho()};
    const aLogo = 32, lLogo = aLogo * logo.naturalWidth / logo.naturalHeight;
    s += `q ${n(lLogo)} 0 0 ${aLogo} ${n(L - M - lLogo)} ${n(A - M - aLogo)} cm /Im Do Q\n` + escrever(titulo, M, M + 15, 17, 'forte');
    y = M + 31;
    for (const d of detalhes) for (const l of quebrar(d, util - lLogo - 24, 'comum', 9)) {s += escrever(l, M, y, 9, 'comum', '.35 .4 .43'); y += 12.5}
    y = Math.max(y, M + aLogo + 6) + 2;
    cabecalho();
    const guardadas = new Map;
    linhas.forEach(l => {
      let alt = 1;
      const cel = l.map((v, i) => {
        const t = texto(v, colunas[i][1]);
        if (medir(t) <= cols[i] - 2 * FOLGA) return [t];
        const k = i + '|' + t; let q = guardadas.get(k);
        if (!q) guardadas.set(k, q = quebrar(t, cols[i] - 2 * FOLGA, 'comum', CORPO));
        alt = Math.max(alt, q.length); return q;
      }), h = alt * LINHA + 5;
      if (y + h > FIM) virar();
      if (listra++ % 2) s += bloco(M, y, util, h, '.945 .965 .973');
      cel.forEach((q, i) => q.forEach((t, k) => {if (t) s += escrever(t, colunas[i][1] == 'valor' ? X[i + 1] - FOLGA - medir(t) : X[i] + FOLGA, y + 10.5 + k * LINHA, CORPO)}));
      y += h;
    });
    if (y + 20 > FIM) virar();
    const soma = reais.format(total);
    s += bloco(M, y, util, .8, '.059 .255 .322') + escrever(`Total (${linhas.length.toLocaleString('pt-BR')} linha${linhas.length == 1 ? '' : 's'})`, M + FOLGA, y + 14, CORPO, 'forte') + escrever(soma, L - M - FOLGA - larg(soma, 'forte', CORPO), y + 14, CORPO, 'forte');
    paginas.push(s);

    // a logo vai em JPEG sobre branco, que o PDF aceita sem conversão
    const tela = document.createElement('canvas'), g = tela.getContext('2d');
    tela.width = logo.naturalWidth; tela.height = logo.naturalHeight; g.fillStyle = '#fff'; g.fillRect(0, 0, tela.width, tela.height); g.drawImage(logo, 0, 0);
    const bin = b => Uint8Array.from(atob(b), c => c.charCodeAt(0)), jpeg = bin(tela.toDataURL('image/jpeg', .95).split(',')[1]);
    const enxuto = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
    const partes = [], onde = []; let pos = 0;
    const por = p => {const b = typeof p == 'string' ? Uint8Array.from(p, c => c.charCodeAt(0)) : p; partes.push(b); pos += b.length};
    const objeto = (i, dic, dados) => {onde[i] = pos; por(`${i} 0 obj\n`); if (dados) {por(`<<${dic}/Length ${dados.length}>>\nstream\n`); por(dados); por('\nendstream')} else por(`<<${dic}>>`); por('\nendobj\n')};
    const P0 = 11;
    por('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
    objeto(1, '/Type/Catalog/Pages 2 0 R/Lang(pt-BR)/ViewerPreferences<</DisplayDocTitle true>>');
    objeto(2, `/Type/Pages/Count ${paginas.length}/Kids[${paginas.map((_, i) => `${P0 + 2 * i} 0 R`).join(' ')}]`);
    objeto(3, `/Title(${esc(titulo)})/Producer(Painel de Resultados)`);
    objeto(4, `/Type/XObject/Subtype/Image/Width ${tela.width}/Height ${tela.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`, jpeg);
    for (const [i, f, nomeF] of [[5, fontes.comum, 'DIAGNA+InterTight-Regular'], [8, fontes.forte, 'DIAGNB+InterTight-SemiBold']]) {
      const ttf = bin(f.ttf);
      objeto(i, `/Type/Font/Subtype/TrueType/BaseFont/${nomeF}/Encoding/WinAnsiEncoding/FirstChar 32/LastChar 255/Widths[${f.larguras.join(' ')}]/FontDescriptor ${i + 1} 0 R`);
      objeto(i + 1, `/Type/FontDescriptor/FontName/${nomeF}/Flags 32/FontBBox[${f.caixa.join(' ')}]/ItalicAngle 0/Ascent ${f.sobe}/Descent ${f.desce}/CapHeight 730/StemV ${i == 5 ? 80 : 120}/FontFile2 ${i + 2} 0 R`);
      objeto(i + 2, `/Filter/FlateDecode/Length1 ${ttf.length}`, await enxuto(ttf));
    }
    for (let i = 0; i < paginas.length; i++) {
      const num = `Página ${(i + 1).toLocaleString('pt-BR')} de ${paginas.length.toLocaleString('pt-BR')}`, cinza = '.35 .4 .43';
      const pe = escrever(rodape, M, A - 22, 7.5, 'comum', cinza) + escrever(num, L - M - larg(num, 'comum', 7.5), A - 22, 7.5, 'comum', cinza);
      objeto(P0 + 2 * i, `/Type/Page/Parent 2 0 R/MediaBox[0 0 ${L} ${A}]/Resources<</Font<</F1 5 0 R/F2 8 0 R>>/XObject<</Im 4 0 R>>>>/Contents ${P0 + 2 * i + 1} 0 R`);
      objeto(P0 + 2 * i + 1, '/Filter/FlateDecode', await enxuto(paginas[i] + pe));
    }
    const xref = pos, q = P0 + 2 * paginas.length;
    por(`xref\n0 ${q}\n0000000000 65535 f \n${onde.slice(1).map(o => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${q}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${xref}\n%%EOF\n`);
    baixar(partes, 'application/pdf', nome + '.pdf');
  }
  return {csv, excel, pdf};
})();
