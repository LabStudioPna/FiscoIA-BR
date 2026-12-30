/* ==========================================================================
   FISCOIA BRASIL v1.0 — PASTAS MENSAIS (YYYY-MM) E TRIMESTRAIS (Q1–Q4) POR CNPJ
   Cada nota do Chat ou de Lotes (XML/PDF) entra automaticamente no cliente ativo.
   100% local no navegador (LGPD) + Semáforo RBT12 (MEI / Simples Nacional) +
   Exportação Excel / ZIP com pontes Domínio, Questor, Alterdata, Fortes,
   Conta Azul/Omie e pré-auditoria SPED Fiscal Registro C100 (.txt).
   ========================================================================== */
(function () {
  if (window.FiscoCarpetas) return;

  const ACTIVE_KEY = 'fiscoIA_BR_clienteActivoId';
  const CLIENTES_KEY = 'fiscoIA_BR_clientes';
  const HIST_KEY = 'fiscoIA_BR_analisisHistory';

  const TETO_MEI = 81000;
  const SUBLIMITE_SN = 3600000;
  const TETO_SN = 4800000;

  const MESES_BR = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  let carpetaAbiertaId = null;
  let modoVista = 'mes'; // 'mes' (YYYY-MM) | 'trimestre' (Q1-Q4)
  let periodoSeleccionado = null;
  let filtroTexto = '';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function safeFilename(s) {
    return String(s || 'Sem_Nome')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60) || 'Cliente';
  }

  function fmtBRL(n) {
    return 'R$ ' + Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function numBR(v) {
    return Number(v || 0).toFixed(2).replace('.', ',');
  }

  function parseNumero(v) {
    if (typeof v === 'number' && !isNaN(v)) return v;
    const s = String(v || '0').trim().replace(/[R$\s]/g, '');
    if (!s) return 0;
    if (s.includes(',') && s.includes('.')) {
      if (s.lastIndexOf(',') > s.lastIndexOf('.')) return Number(s.replace(/\./g, '').replace(',', '.').replace(/[^0-9.-]/g, '')) || 0;
      return Number(s.replace(/,/g, '').replace(/[^0-9.-]/g, '')) || 0;
    }
    if (s.includes(',')) return Number(s.replace(',', '.').replace(/[^0-9.-]/g, '')) || 0;
    return Number(s.replace(/[^0-9.-]/g, '')) || 0;
  }

  function detectarPeriodoYM(fechaStr, fallbackIso) {
    const s = String(fechaStr || '').trim();
    let m = s.match(/^(\d{4})[-/](\d{1,2})/);
    if (m) return `${m[1]}-${m[2].padStart(2, '0')}`;
    m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
    if (m) return `${m[3]}-${m[2].padStart(2, '0')}`;
    const d = fallbackIso ? new Date(fallbackIso) : new Date();
    if (!isNaN(d.getTime())) return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }

  function ymATrimestre(ym) {
    const m = String(ym || '').match(/^(\d{4})-(\d{2})$/);
    if (!m) return 'Sem trimestre';
    const q = Math.min(4, Math.max(1, Math.ceil(Number(m[2]) / 3)));
    return `${m[1]}-Q${q}`;
  }

  function labelPeriodo(per) {
    const mq = String(per || '').match(/^(\d{4})-Q([1-4])$/);
    if (mq) {
      const rangos = { '1': 'Jan–Mar', '2': 'Abr–Jun', '3': 'Jul–Set', '4': 'Out–Dez' };
      return `${mq[2]}º Trim ${mq[1]} (Q${mq[2]} · ${rangos[mq[2]]})`;
    }
    const mm = String(per || '').match(/^(\d{4})-(\d{2})$/);
    if (mm) {
      const idx = Math.max(0, Math.min(11, Number(mm[2]) - 1));
      return `${MESES_BR[idx]} ${mm[1]}`;
    }
    return per || 'Sem competência';
  }

  function getClientesMap() {
    try {
      const raw = JSON.parse(localStorage.getItem(CLIENTES_KEY) || '{}');
      if (Array.isArray(raw)) {
        const map = {};
        raw.forEach((c) => { if (c && c.id) map[c.id] = c; });
        return map;
      }
      return raw && typeof raw === 'object' ? raw : {};
    } catch (_) { return {}; }
  }

  function getClientesLista() {
    return Object.values(getClientesMap()).sort((a, b) =>
      String(a.nombre || '').localeCompare(String(b.nombre || ''), 'pt-BR')
    );
  }

  function getHistorial() {
    try {
      const arr = JSON.parse(localStorage.getItem(HIST_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  function saveHistorial(arr) {
    localStorage.setItem(HIST_KEY, JSON.stringify(arr));
  }

  function crearClienteRapido(nombre, cnpj, email) {
    const cleanName = String(nombre || '').trim();
    if (!cleanName) return null;
    const id = 'cli_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const cnpjLimpo = String(cnpj || '').trim();
    if (typeof window.guardarCliente === 'function') {
      window.guardarCliente(id, {
        nombre: cleanName,
        cnpj: cnpjLimpo,
        email: String(email || '').trim(),
        telefono: '',
        domicilio: '',
        uf: 'SP',
        regimen: 'Simples Nacional',
        notas: 'Pasta criada pela aba Pastas CNPJ'
      });
    } else {
      const map = getClientesMap();
      map[id] = {
        id,
        nombre: cleanName,
        cnpj: cnpjLimpo,
        email: String(email || '').trim(),
        uf: 'SP',
        regimen: 'Simples Nacional',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        totalAnalisis: 0,
        montoTotalProcesado: 0
      };
      localStorage.setItem(CLIENTES_KEY, JSON.stringify(map));
    }
    setClienteActivo(id);
    if (typeof window.mostrarPanelClientes === 'function') {
      try { window.mostrarPanelClientes(); } catch (_) {}
    }
    return id;
  }

  function getClienteActivoId() {
    const id = localStorage.getItem(ACTIVE_KEY) || '';
    const map = getClientesMap();
    return id && map[id] ? id : '';
  }

  function setClienteActivo(id) {
    const clean = String(id || '').trim();
    if (clean) localStorage.setItem(ACTIVE_KEY, clean);
    else localStorage.removeItem(ACTIVE_KEY);
    syncSelectoresCliente();
  }

  function syncSelectoresCliente() {
    const lista = getClientesLista();
    const activeId = getClienteActivoId();

    const chatSel = document.getElementById('chat-cliente-activo-select');
    if (chatSel) {
      chatSel.innerHTML =
        '<option value="">Sem pasta ativa (escolha um cliente para somar automático)</option>' +
        lista.map((c) => {
          const doc = c.cnpj || '';
          return `<option value="${esc(c.id)}" ${c.id === activeId ? 'selected' : ''}>📁 ${esc(c.nombre)}${doc ? ' (' + esc(doc) + ')' : ''}</option>`;
        }).join('');
    }
    const verBtn = document.getElementById('chat-ver-carpeta-btn');
    if (verBtn) verBtn.style.display = activeId ? 'inline-flex' : 'none';

    const batchSel = document.getElementById('batch-cliente-select');
    if (batchSel) {
      const currentVal = batchSel.value || activeId;
      batchSel.innerHTML =
        '<option value="">— Cliente opcional (soma à pasta mensal/trimestral) —</option>' +
        lista.map((c) => {
          const doc = c.cnpj || '';
          return `<option value="${esc(c.id)}" ${c.id === currentVal ? 'selected' : ''}>📁 ${esc(c.nombre)}${doc ? ' (' + esc(doc) + ')' : ''}</option>`;
        }).join('');
    }
  }

  function mostrarToastCarpeta(msg, clienteId, periodo) {
    let box = document.getElementById('fia-carpeta-toast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'fia-carpeta-toast';
      box.style.cssText =
        'position:fixed;left:50%;bottom:24px;transform:translateX(-50%) translateY(20px);z-index:9998;' +
        'background:rgba(10,24,22,.96);border:1px solid rgba(52,211,153,.45);color:#EAF0F8;' +
        'padding:11px 16px;border-radius:12px;font-family:Inter,system-ui,sans-serif;font-size:13px;' +
        'display:flex;align-items:center;gap:12px;box-shadow:0 16px 40px rgba(0,0,0,.55);' +
        'opacity:0;pointer-events:none;transition:opacity .25s ease,transform .25s ease;max-width:calc(100vw - 24px);';
      document.body.appendChild(box);
    }
    box.innerHTML =
      `<span>${esc(msg)}</span>` +
      (clienteId
        ? `<button type="button" id="fia-toast-open-btn" style="background:#10B981;color:#03150E;border:none;border-radius:7px;padding:5px 10px;font-weight:700;font-size:12px;cursor:pointer;white-space:nowrap;">Abrir pasta →</button>`
        : '');
    box.style.opacity = '1';
    box.style.pointerEvents = 'auto';
    box.style.transform = 'translateX(-50%) translateY(0)';
    const btn = box.querySelector('#fia-toast-open-btn');
    if (btn) {
      btn.onclick = () => {
        box.style.opacity = '0';
        box.style.pointerEvents = 'none';
        abrirCarpetaCliente(clienteId, periodo);
      };
    }
    clearTimeout(box._t);
    box._t = setTimeout(() => {
      box.style.opacity = '0';
      box.style.pointerEvents = 'none';
      box.style.transform = 'translateX(-50%) translateY(20px)';
    }, 5200);
  }

  function registrarNotaEnCarpeta(clienteId, item, opciones) {
    if (!clienteId || !item) return null;
    const map = getClientesMap();
    const cli = map[clienteId];
    if (!cli) return null;

    const hist = getHistorial();
    const fecha = item.fecha || new Date().toLocaleDateString('pt-BR');
    const ym = detectarPeriodoYM(fecha, new Date().toISOString());
    const trim = ymATrimestre(ym);
    const chave = String(item.chaveAcesso || '').replace(/\D/g, '');
    const cnpjNorm = String(item.cnpj || '').replace(/\D/g, '');
    const numNorm = String(item.numero || '').replace(/^0+/, '');
    const serieNorm = String(item.serie || '').trim();

    const dup = hist.find((h) => {
      if (h.clienteId !== clienteId) return false;
      const hChave = String(h.datos?.chaveAcesso || '').replace(/\D/g, '');
      if (chave.length === 44 && hChave === chave) return true;
      if (cnpjNorm && numNorm && String(h.datos?.cnpj || '').replace(/\D/g, '') === cnpjNorm &&
          String(h.datos?.numero || '').replace(/^0+/, '') === numNorm &&
          String(h.datos?.serie || '').trim() === serieNorm) return true;
      return false;
    });
    if (dup) {
      if (!opciones?.silencioso) mostrarToastCarpeta(`⚠️ Nota já registrada na pasta de ${cli.nombre} (${labelPeriodo(ym)}).`, clienteId, ym);
      return dup;
    }

    const reg = {
      id: 'reg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      clienteId,
      clienteNombre: cli.nombre,
      timestamp: new Date().toISOString(),
      fechaComprobante: fecha,
      periodo: ym,
      trimestre: trim,
      tipo: item.tipo || 'NF-e (55)',
      libro: item.libro || 'Entradas',
      archivo: item.archivo || 'Nota_Analisada',
      origem: item.origem || 'IA',
      datos: {
        fecha,
        tipo: item.tipo || 'NF-e (55)',
        serie: serieNorm,
        numero: String(item.numero || ''),
        chaveAcesso: chave,
        emisor: item.emisor || item.archivo || 'Emitente',
        cnpj: item.cnpj || '',
        uf: item.uf || '',
        cfop: item.cfop || '',
        base: parseNumero(item.base),
        icms: parseNumero(item.icms),
        icmsSt: parseNumero(item.icmsSt),
        ipi: parseNumero(item.ipi),
        pisCofins: parseNumero(item.pisCofins),
        iss: parseNumero(item.iss),
        retencoes: parseNumero(item.retencoes),
        ibsCbs: parseNumero(item.ibsCbs),
        total: parseNumero(item.total),
        concepto: item.concepto || ''
      }
    };

    hist.push(reg);
    saveHistorial(hist);

    // Recalcular totais do cliente
    const cliHist = hist.filter((h) => h.clienteId === clienteId);
    cli.totalAnalisis = cliHist.length;
    cli.montoTotalProcesado = cliHist.reduce((s, h) => s + parseNumero(h.datos?.total), 0);
    cli.updatedAt = new Date().toISOString();
    map[clienteId] = cli;
    localStorage.setItem(CLIENTES_KEY, JSON.stringify(map));

    if (!opciones?.silencioso) {
      mostrarToastCarpeta(`📁 Somada à pasta ${cli.nombre} (${labelPeriodo(ym)})`, clienteId, ym);
    }
    return reg;
  }

  function autoRegistrarDesdeChat(datos, fileName) {
    const cid = getClienteActivoId();
    if (!cid) return;
    registrarNotaEnCarpeta(cid, { ...datos, archivo: fileName || 'Chat_IA', origem: 'Chat IA' });
  }

  function autoRegistrarDesdeLote(row) {
    const batchSel = document.getElementById('batch-cliente-select');
    const cid = (batchSel && batchSel.value) || getClienteActivoId();
    if (!cid) return;
    registrarNotaEnCarpeta(cid, row, { silencioso: true });
  }

  function construirCsvPuente(registros, formato) {
    let headers, mapRow;
    if (formato === 'dominio') {
      headers = ['DATA_EMISSAO', 'ENTRADA_SAIDA', 'MODELO', 'SERIE', 'NUMERO', 'CHAVE_NFE', 'CNPJ_PARTICIPANTE', 'RAZAO_SOCIAL', 'UF', 'CFOP', 'VALOR_CONTABIL', 'BASE_ICMS', 'VALOR_ICMS', 'ICMS_ST', 'VALOR_IPI', 'PIS_COFINS', 'VALOR_ISS', 'RETENCOES', 'IBS_CBS_2026'];
      mapRow = (r) => {
        const d = r.datos || {};
        const es = (r.libro || 'Entradas').toLowerCase().includes('sa') ? 'S' : 'E';
        const mod = /65|nfc/i.test(r.tipo) ? '65' : /57|ct-?e/i.test(r.tipo) ? '57' : /nfs/i.test(r.tipo) ? 'NFS' : '55';
        return [d.fecha || r.fechaComprobante, es, mod, d.serie || '1', d.numero || '', d.chaveAcesso || '', d.cnpj || '', d.emisor || '', d.uf || '', d.cfop || '', numBR(d.total), numBR(d.base), numBR(d.icms), numBR(d.icmsSt), numBR(d.ipi), numBR(d.pisCofins), numBR(d.iss), numBR(d.retencoes), numBR(d.ibsCbs)];
      };
    } else if (formato === 'questor') {
      headers = ['COMPETENCIA', 'TIPO_MOV', 'DOC_TIPO', 'SERIE', 'NUMERO', 'DATA', 'CNPJ_CPF', 'NOME_FORNECEDOR', 'CFOP', 'VL_TOTAL', 'VL_ICMS', 'VL_IPI', 'VL_PIS_COFINS', 'VL_ISS', 'VL_RETENCOES', 'CHAVE_44'];
      mapRow = (r) => {
        const d = r.datos || {};
        return [r.periodo || '', r.libro || 'Entradas', r.tipo || 'NF-e', d.serie || '1', d.numero || '', d.fecha || r.fechaComprobante, d.cnpj || '', d.emisor || '', d.cfop || '', numBR(d.total), numBR(d.icms), numBR(d.ipi), numBR(d.pisCofins), numBR(d.iss), numBR(d.retencoes), d.chaveAcesso || ''];
      };
    } else if (formato === 'alterdata') {
      headers = ['DT_DOC', 'IND_OPER', 'COD_MOD', 'SER', 'NUM_DOC', 'CNPJ', 'PARTICIPANTE', 'CFOP', 'VL_DOC', 'VL_BC_ICMS', 'VL_ICMS', 'VL_ICMS_ST', 'VL_IPI', 'VL_ISS', 'CHV_NFE'];
      mapRow = (r) => {
        const d = r.datos || {};
        const ind = (r.libro || 'Entradas').toLowerCase().includes('sa') ? '1' : '0';
        return [d.fecha || r.fechaComprobante, ind, /57|ct/i.test(r.tipo) ? '57' : '55', d.serie || '1', d.numero || '', d.cnpj || '', d.emisor || '', d.cfop || '', numBR(d.total), numBR(d.base), numBR(d.icms), numBR(d.icmsSt), numBR(d.ipi), numBR(d.iss), d.chaveAcesso || ''];
      };
    } else if (formato === 'fortes') {
      headers = ['Data', 'Operacao', 'Especie', 'Serie', 'Numero', 'CNPJ', 'RazaoSocial', 'UF', 'CFOP', 'ValorTotal', 'ICMS', 'ICMS_ST', 'IPI', 'PIS_COFINS', 'ISS', 'Retencoes', 'ChaveAcesso'];
      mapRow = (r) => {
        const d = r.datos || {};
        return [d.fecha || r.fechaComprobante, r.libro || 'Entradas', r.tipo || 'NF-e', d.serie || '1', d.numero || '', d.cnpj || '', d.emisor || '', d.uf || '', d.cfop || '', numBR(d.total), numBR(d.icms), numBR(d.icmsSt), numBR(d.ipi), numBR(d.pisCofins), numBR(d.iss), numBR(d.retencoes), d.chaveAcesso || ''];
      };
    } else if (formato === 'contaazul') {
      headers = ['Data de Competência', 'Tipo (Receita/Despesa)', 'Descrição', 'Fornecedor / Cliente', 'CNPJ', 'Número NF', 'Valor Bruto (R$)', 'Impostos Destacados (R$)', 'Retenções (R$)', 'Valor Líquido (R$)'];
      mapRow = (r) => {
        const d = r.datos || {};
        const tipoFin = (r.libro || 'Entradas').toLowerCase().includes('sa') ? 'Receita' : 'Despesa';
        const imp = parseNumero(d.icms) + parseNumero(d.ipi) + parseNumero(d.pisCofins) + parseNumero(d.iss);
        const liq = Math.max(0, parseNumero(d.total) - parseNumero(d.retencoes));
        return [d.fecha || r.fechaComprobante, tipoFin, d.concepto || r.tipo || 'Nota Fiscal', d.emisor || '', d.cnpj || '', d.numero || '', numBR(d.total), numBR(imp), numBR(d.retencoes), numBR(liq)];
      };
    } else {
      // SPED Fiscal EFD-ICMS/IPI pré-auditoria Registro C100 (.txt pipe-delimited)
      const linhas = ['|0000|019|0|FISCOIA_BR_PRE_AUDITORIA_SPED_C100|'];
      registros.forEach((r) => {
        const d = r.datos || {};
        const indOper = (r.libro || 'Entradas').toLowerCase().includes('sa') ? '1' : '0';
        const indEmit = indOper === '1' ? '0' : '1';
        const codPart = String(d.cnpj || '').replace(/\D/g, '') || 'SEM_CNPJ';
        const codMod = /65|nfc/i.test(r.tipo) ? '65' : /57|ct/i.test(r.tipo) ? '57' : '55';
        const dtClean = String(d.fecha || r.fechaComprobante || '').replace(/\D/g, '').slice(0, 8);
        linhas.push(`|C100|${indOper}|${indEmit}|${codPart}|${codMod}|00|${d.serie || '1'}|${d.numero || '0'}|${d.chaveAcesso || ''}|${dtClean}|${dtClean}|${numBR(d.total)}|0|0,00|0,00|${numBR(d.base)}|9|0,00|0,00|0,00|${numBR(d.base)}|${numBR(d.icms)}|0,00|${numBR(d.icmsSt)}|${numBR(d.ipi)}|${numBR(d.pisCofins)}|0,00|0,00|0,00|`);
      });
      linhas.push(`|9999|${linhas.length + 1}|`);
      return linhas.join('\r\n');
    }

    const lines = [headers.join(';')].concat(registros.map((r) => mapRow(r).map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')));
    return '\uFEFF' + lines.join('\r\n');
  }

  function descargarExcelMes(clienteId, periodo) {
    if (typeof XLSX === 'undefined') { alert('Biblioteca Excel não carregada.'); return; }
    const cli = getClientesMap()[clienteId];
    if (!cli) return;
    const regs = getHistorial().filter((h) => h.clienteId === clienteId && (!periodo || h.periodo === periodo || h.trimestre === periodo));
    if (!regs.length) { alert('Nenhuma nota neste período para exportar.'); return; }

    const rows = regs.map((r) => {
      const d = r.datos || {};
      return {
        Competencia: r.periodo, Trimestre: r.trimestre, Data: d.fecha || r.fechaComprobante,
        Operacao: r.libro || 'Entradas', Tipo: r.tipo, Serie: d.serie || '', Numero: d.numero || '',
        Chave_44d: d.chaveAcesso || '', CNPJ: d.cnpj || '', Emitente: d.emisor || '', UF: d.uf || '', CFOP: d.cfop || '',
        Base_Calculo_BRL: parseNumero(d.base), ICMS_BRL: parseNumero(d.icms), ICMS_ST_BRL: parseNumero(d.icmsSt),
        IPI_BRL: parseNumero(d.ipi), PIS_COFINS_BRL: parseNumero(d.pisCofins), ISS_BRL: parseNumero(d.iss),
        Retencoes_BRL: parseNumero(d.retencoes), IBS_CBS_2026_BRL: parseNumero(d.ibsCbs), Total_BRL: parseNumero(d.total)
      };
    });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Notas_Fiscais_BR');
    XLSX.writeFile(wb, `FiscoIA_BR_${safeFilename(cli.nombre)}_${periodo || 'Completo'}.xlsx`);
  }

  async function descargarZipCliente(clienteId, periodo) {
    if (typeof JSZip === 'undefined') { alert('Biblioteca ZIP não disponível.'); return; }
    const cli = getClientesMap()[clienteId];
    if (!cli) return;
    const regs = getHistorial().filter((h) => h.clienteId === clienteId && (!periodo || h.periodo === periodo || h.trimestre === periodo));
    if (!regs.length) { alert('Nenhuma nota neste período.'); return; }

    const zip = new JSZip();
    const base = safeFilename(cli.nombre) + '_' + (periodo || 'Completo');
    zip.file(`${base}_Dominio.csv`, construirCsvPuente(regs, 'dominio'));
    zip.file(`${base}_Questor.csv`, construirCsvPuente(regs, 'questor'));
    zip.file(`${base}_Alterdata.csv`, construirCsvPuente(regs, 'alterdata'));
    zip.file(`${base}_Fortes_Contmatic.csv`, construirCsvPuente(regs, 'fortes'));
    zip.file(`${base}_ContaAzul_Omie.csv`, construirCsvPuente(regs, 'contaazul'));
    zip.file(`${base}_SPED_C100_PreAuditoria.txt`, construirCsvPuente(regs, 'sped'));

    if (typeof XLSX !== 'undefined') {
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(regs.map((r) => ({
        Competencia: r.periodo, Data: r.datos?.fecha || r.fechaComprobante, Operacao: r.libro, Tipo: r.tipo,
        Numero: r.datos?.numero || '', CNPJ: r.datos?.cnpj || '', Emitente: r.datos?.emisor || '', CFOP: r.datos?.cfop || '',
        ICMS: parseNumero(r.datos?.icms), IPI: parseNumero(r.datos?.ipi), PIS_COFINS: parseNumero(r.datos?.pisCofins),
        ISS: parseNumero(r.datos?.iss), Retencoes: parseNumero(r.datos?.retencoes), IBS_CBS: parseNumero(r.datos?.ibsCbs),
        Total_BRL: parseNumero(r.datos?.total), Chave_44d: r.datos?.chaveAcesso || ''
      }))), 'Notas_BR');
      zip.file(`${base}.xlsx`, XLSX.write(wb, { type: 'array', bookType: 'xlsx' }));
    }

    const tot = regs.reduce((s, r) => s + parseNumero(r.datos?.total), 0);
    const icms = regs.reduce((s, r) => s + parseNumero(r.datos?.icms), 0);
    const iss = regs.reduce((s, r) => s + parseNumero(r.datos?.iss), 0);
    const ibs = regs.reduce((s, r) => s + parseNumero(r.datos?.ibsCbs), 0);
    zip.file(`RESUMO_FISCAL_${base}.txt`, [
      `FISCOIA BRASIL — RESUMO DA PASTA FISCAL`,
      `Cliente: ${cli.nombre} | CNPJ: ${cli.cnpj || 'Não informado'} | Regime: ${cli.regimen || 'Simples Nacional'}`,
      `Competência: ${periodo || 'Todas'} | Quantidade de notas: ${regs.length}`,
      `Volume Total: ${fmtBRL(tot)} | ICMS: ${fmtBRL(icms)} | ISS: ${fmtBRL(iss)} | IBS/CBS 2026: ${fmtBRL(ibs)}`,
      `Gerado localmente (LGPD zero-logs) em ${new Date().toLocaleString('pt-BR')}`
    ].join('\r\n'));

    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `FiscoIA_BR_${base}.zip`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function descargarZipEscritorio() {
    if (typeof JSZip === 'undefined') { alert('Biblioteca ZIP não disponível.'); return; }
    const hist = getHistorial();
    if (!hist.length) { alert('Ainda não há notas registradas nas pastas.'); return; }
    const map = getClientesMap();
    const zip = new JSZip();
    const porCliente = {};
    hist.forEach((h) => {
      if (!porCliente[h.clienteId]) porCliente[h.clienteId] = [];
      porCliente[h.clienteId].push(h);
    });
    Object.entries(porCliente).forEach(([cid, regs]) => {
      const cli = map[cid] || { nombre: cid };
      const folder = zip.folder(safeFilename(cli.nombre));
      folder.file('Dominio.csv', construirCsvPuente(regs, 'dominio'));
      folder.file('Questor.csv', construirCsvPuente(regs, 'questor'));
      folder.file('ContaAzul_Omie.csv', construirCsvPuente(regs, 'contaazul'));
      folder.file('SPED_C100.txt', construirCsvPuente(regs, 'sped'));
    });
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `FiscoIA_BR_Escritorio_Completo_${new Date().toISOString().slice(0, 10)}.zip`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function eliminarRegistro(regId) {
    if (!confirm('Remover esta nota da pasta local?')) return;
    const hist = getHistorial().filter((h) => h.id !== regId);
    saveHistorial(hist);
    render();
  }

  function abrirCarpetaCliente(clienteId, periodo) {
    carpetaAbiertaId = clienteId;
    periodoSeleccionado = periodo || null;
    if (typeof window.switchTab === 'function') window.switchTab('carpetas');
    render();
  }

  function evaluarSemaforoRBT12(cli, regs) {
    const vol = regs.reduce((s, r) => s + parseNumero(r.datos?.total), 0);
    const reg = String(cli.regimen || '').toLowerCase();
    let teto = TETO_SN, label = 'Teto Simples Nacional (R$ 4,8M)';
    if (reg.includes('mei')) { teto = TETO_MEI; label = 'Teto MEI (R$ 81.000)'; }
    else if (reg.includes('simples')) { teto = SUBLIMITE_SN; label = 'Sublimite ICMS/ISS Simples (R$ 3,6M)'; }
    const pct = Math.min(100, Math.round((vol / teto) * 100));
    const cor = pct >= 85 ? 'var(--red)' : pct >= 70 ? '#D97706' : 'var(--green)';
    return { vol, teto, label, pct, cor };
  }

  function render() {
    const root = document.getElementById('panel-carpetas');
    if (!root) return;
    syncSelectoresCliente();

    const lista = getClientesLista();
    const hist = getHistorial();

    if (carpetaAbiertaId) {
      const cli = getClientesMap()[carpetaAbiertaId];
      if (!cli) { carpetaAbiertaId = null; render(); return; }
      const cliRegs = hist.filter((h) => h.clienteId === carpetaAbiertaId);
      const periodos = Array.from(new Set(cliRegs.map((r) => modoVista === 'trimestre' ? r.trimestre : r.periodo))).sort().reverse();
      if (periodoSeleccionado && !periodos.includes(periodoSeleccionado)) periodoSeleccionado = periodos[0] || null;
      const visibles = periodoSeleccionado
        ? cliRegs.filter((r) => (modoVista === 'trimestre' ? r.trimestre : r.periodo) === periodoSeleccionado)
        : cliRegs;

      const sumTot = visibles.reduce((s, r) => s + parseNumero(r.datos?.total), 0);
      const sumIcms = visibles.reduce((s, r) => s + parseNumero(r.datos?.icms), 0);
      const sumIss = visibles.reduce((s, r) => s + parseNumero(r.datos?.iss), 0);
      const sumRet = visibles.reduce((s, r) => s + parseNumero(r.datos?.retencoes), 0);
      const sem = evaluarSemaforoRBT12(cli, cliRegs);

      root.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div>
            <button type="button" onclick="window.FiscoCarpetas.volver()" style="background:var(--surface2);border:1px solid var(--border);color:var(--text);border-radius:7px;padding:5px 10px;font-size:12px;cursor:pointer;margin-bottom:8px;">← Todas as pastas</button>
            <div class="section-title">📁 ${esc(cli.nombre)}</div>
            <div style="font-size:12px;color:var(--text-dim);">CNPJ: ${esc(cli.cnpj || 'Não informado')} · Regime: ${esc(cli.regimen || 'Simples Nacional')} · ${cliRegs.length} nota(s)</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" onclick="window.FiscoCarpetas.setModo('mes')" style="background:${modoVista === 'mes' ? 'var(--green)' : 'var(--surface2)'};color:${modoVista === 'mes' ? '#03150E' : 'var(--text)'};border:1px solid var(--border);border-radius:8px;padding:7px 11px;font-size:12px;font-weight:700;cursor:pointer;">Mensal (YYYY-MM)</button>
            <button type="button" onclick="window.FiscoCarpetas.setModo('trimestre')" style="background:${modoVista === 'trimestre' ? 'var(--green)' : 'var(--surface2)'};color:${modoVista === 'trimestre' ? '#03150E' : 'var(--text)'};border:1px solid var(--border);border-radius:8px;padding:7px 11px;font-size:12px;font-weight:700;cursor:pointer;">Trimestral (Q1–Q4)</button>
            <button type="button" onclick="window.FiscoCarpetas.descargarExcelMes('${esc(cli.id)}','${esc(periodoSeleccionado || '')}')" style="background:#10B981;color:#fff;border:none;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;">📊 Excel</button>
            <button type="button" onclick="window.FiscoCarpetas.descargarZipCliente('${esc(cli.id)}','${esc(periodoSeleccionado || '')}')" style="background:#2563EB;color:#fff;border:none;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer;">📦 ZIP + Pontes ERP</button>
          </div>
        </div>

        <div style="background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:12px 14px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px;">
            <strong>🚦 Semáforo RBT12 · ${esc(sem.label)}</strong>
            <span style="font-weight:700;color:${sem.cor};">${fmtBRL(sem.vol)} (${sem.pct}%)</span>
          </div>
          <div style="height:8px;background:var(--surface);border-radius:999px;overflow:hidden;"><div style="height:100%;width:${sem.pct}%;background:${sem.cor};"></div></div>
        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" onclick="window.FiscoCarpetas.setPeriodo('')" style="padding:6px 11px;border-radius:999px;font-size:12px;cursor:pointer;border:1px solid var(--border);background:${!periodoSeleccionado ? 'var(--navy)' : 'var(--surface)'};color:${!periodoSeleccionado ? '#fff' : 'var(--text)'};">Todos (${cliRegs.length})</button>
          ${periodos.map((p) => `<button type="button" onclick="window.FiscoCarpetas.setPeriodo('${esc(p)}')" style="padding:6px 11px;border-radius:999px;font-size:12px;cursor:pointer;border:1px solid var(--border);background:${periodoSeleccionado === p ? 'var(--navy)' : 'var(--surface)'};color:${periodoSeleccionado === p ? '#fff' : 'var(--text)'};">${esc(labelPeriodo(p))}</button>`).join('')}
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
          <div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px;"><div style="font-size:11px;color:var(--text-dim);">Volume Total</div><div style="font-size:18px;font-weight:800;color:var(--text);">${fmtBRL(sumTot)}</div></div>
          <div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px;"><div style="font-size:11px;color:var(--text-dim);">ICMS Destacado</div><div style="font-size:18px;font-weight:800;color:var(--green);">${fmtBRL(sumIcms)}</div></div>
          <div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px;"><div style="font-size:11px;color:var(--text-dim);">ISS</div><div style="font-size:18px;font-weight:800;color:#2563EB;">${fmtBRL(sumIss)}</div></div>
          <div style="background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px;"><div style="font-size:11px;color:var(--text-dim);">Retenções (IRRF/PCC/INSS)</div><div style="font-size:18px;font-weight:800;color:#D97706;">${fmtBRL(sumRet)}</div></div>
        </div>

        <div style="overflow-x:auto;border:1px solid var(--border);border-radius:10px;background:var(--surface);">
          <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
            <thead><tr style="background:var(--surface2);color:var(--text-dim);text-align:left;">
              <th style="padding:8px 10px;">Data</th><th style="padding:8px 10px;">Doc / CFOP</th><th style="padding:8px 10px;">Emitente &amp; CNPJ</th><th style="padding:8px 10px;">ICMS / ISS</th><th style="padding:8px 10px;">Total R$</th><th style="padding:8px 10px;"></th>
            </tr></thead>
            <tbody>
              ${visibles.length ? visibles.slice().reverse().map((r) => `
                <tr style="border-top:1px solid var(--border);">
                  <td style="padding:8px 10px;">${esc(r.datos?.fecha || r.fechaComprobante)}<br><small style="color:var(--text-dim);">${esc(r.periodo)}</small></td>
                  <td style="padding:8px 10px;"><strong>${esc(r.tipo)}</strong> ${esc(r.datos?.numero || '')}<br><small style="color:var(--text-dim);">CFOP ${esc(r.datos?.cfop || '-')} · ${esc(r.origem || 'IA')}</small></td>
                  <td style="padding:8px 10px;">${esc(r.datos?.emisor || r.archivo)}<br><small style="color:var(--text-dim);font-family:var(--mono);">${esc(r.datos?.cnpj || '')}</small></td>
                  <td style="padding:8px 10px;font-family:var(--mono);">${fmtBRL(parseNumero(r.datos?.icms) + parseNumero(r.datos?.iss))}</td>
                  <td style="padding:8px 10px;font-family:var(--mono);font-weight:700;">${fmtBRL(r.datos?.total)}</td>
                  <td style="padding:8px 10px;"><button type="button" onclick="window.FiscoCarpetas.eliminarRegistro('${esc(r.id)}')" style="background:none;border:none;color:var(--red);cursor:pointer;">🗑️</button></td>
                </tr>`).join('') : '<tr><td colspan="6" style="padding:20px;text-align:center;color:var(--text-dim);">Nenhuma nota nesta competência.</td></tr>'}
            </tbody>
          </table>
        </div>`;
      return;
    }

    const filtrados = lista.filter((c) => !filtroTexto || `${c.nombre} ${c.cnpj || ''} ${c.regimen || ''}`.toLowerCase().includes(filtroTexto));

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
        <div>
          <div class="section-title">📁 Pastas Mensais (YYYY-MM) e Trimestrais (Q1–Q4) por CNPJ</div>
          <div style="font-size:12px;color:var(--text-dim);margin-top:4px;">100% local no navegador (LGPD) · Semáforo RBT12 automático · Exportação ZIP para Domínio, Questor, Alterdata, Fortes, Conta Azul/Omie e SPED C100.</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" onclick="window.FiscoCarpetas.novaPastaPrompt()" style="background:var(--green);color:#03150E;border:none;border-radius:8px;padding:9px 14px;font-size:12.5px;font-weight:700;cursor:pointer;">+ Nova Pasta CNPJ</button>
          <button type="button" onclick="window.FiscoCarpetas.descargarZipEscritorio()" style="background:var(--navy);color:#fff;border:none;border-radius:8px;padding:9px 14px;font-size:12.5px;font-weight:700;cursor:pointer;">📦 ZIP Escritório Inteiro</button>
        </div>
      </div>

      <input type="search" value="${esc(filtroTexto)}" placeholder="Filtrar pasta por Razão Social, CNPJ ou regime tributário..." oninput="window.FiscoCarpetas.setFiltro(this.value)" style="width:100%;background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:10px 14px;font-size:13.5px;color:var(--text);">

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px;">
        ${filtrados.length ? filtrados.map((c) => {
          const regs = hist.filter((h) => h.clienteId === c.id);
          const sem = evaluarSemaforoRBT12(c, regs);
          return `
            <div onclick="window.FiscoCarpetas.abrirCarpetaCliente('${esc(c.id)}', null)" style="background:var(--surface);border:1.5px solid var(--border);border-radius:14px;padding:16px;cursor:pointer;display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                <div>
                  <div style="font-weight:700;font-size:15px;color:var(--text);">📁 ${esc(c.nombre)}</div>
                  <div style="font-size:11.5px;color:var(--text-dim);font-family:var(--mono);">${esc(c.cnpj || 'Sem CNPJ')} · ${esc(c.uf || 'BR')}</div>
                </div>
                <span style="font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;background:rgba(16,185,129,.12);color:var(--green);">${regs.length} notas</span>
              </div>
              <div style="font-size:12px;color:var(--text-dim);">${esc(c.regimen || 'Simples Nacional')}</div>
              <div style="font-weight:800;font-size:16px;color:var(--text);">${fmtBRL(sem.vol)}</div>
              <div style="height:6px;background:var(--surface2);border-radius:999px;overflow:hidden;"><div style="height:100%;width:${sem.pct}%;background:${sem.cor};"></div></div>
              <div style="font-size:11px;color:var(--text-dim);">RBT12: ${sem.pct}% de ${fmtBRL(sem.teto)}</div>
            </div>`;
        }).join('') : `<div style="grid-column:1/-1;padding:34px;text-align:center;color:var(--text-dim);background:var(--surface);border:1px dashed var(--border);border-radius:12px;">📭 Nenhuma pasta de cliente criada ainda.<br><button type="button" onclick="window.FiscoCarpetas.novaPastaPrompt()" style="margin-top:10px;background:var(--green);color:#03150E;border:none;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;">+ Criar primeira pasta CNPJ</button></div>`}
      </div>`;
  }

  function novaPastaPrompt() {
    const nombre = prompt('Razão Social ou Nome do Cliente (Ex.: Distribuidora Paulista Ltda):');
    if (!nombre || !nombre.trim()) return;
    const cnpj = prompt('CNPJ do cliente (Ex.: 12.345.678/0001-95):') || '';
    const email = prompt('E-mail do cliente (opcional):') || '';
    crearClienteRapido(nombre, cnpj, email);
    render();
  }

  function wireChatBar() {
    const sel = document.getElementById('chat-cliente-activo-select');
    if (sel && !sel._wired) {
      sel._wired = true;
      sel.addEventListener('change', () => setClienteActivo(sel.value));
    }
    const addBtn = document.getElementById('chat-nueva-carpeta-btn');
    if (addBtn && !addBtn._wired) {
      addBtn._wired = true;
      addBtn.addEventListener('click', novaPastaPrompt);
    }
    const verBtn = document.getElementById('chat-ver-carpeta-btn');
    if (verBtn && !verBtn._wired) {
      verBtn._wired = true;
      verBtn.addEventListener('click', () => {
        const cid = getClienteActivoId();
        if (cid) abrirCarpetaCliente(cid, null);
      });
    }
  }

  window.FiscoCarpetas = {
    render,
    syncSelectoresCliente,
    autoRegistrarDesdeChat,
    autoRegistrarDesdeLote,
    registrarNotaEnCarpeta,
    abrirCarpetaCliente,
    descargarExcelMes,
    descargarZipCliente,
    descargarZipEscritorio,
    eliminarRegistro,
    novaPastaPrompt,
    volver: () => { carpetaAbiertaId = null; periodoSeleccionado = null; render(); },
    setModo: (m) => { modoVista = m; periodoSeleccionado = null; render(); },
    setPeriodo: (p) => { periodoSeleccionado = p || null; render(); },
    setFiltro: (v) => { filtroTexto = String(v || '').toLowerCase(); render(); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { wireChatBar(); syncSelectoresCliente(); });
  } else {
    wireChatBar();
    syncSelectoresCliente();
  }
})();
