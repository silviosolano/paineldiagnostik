// Baixa uma tabela em CSV ou Excel. O arquivo é montado no navegador; nada passa por outro site.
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
  return {csv, excel};
})();
