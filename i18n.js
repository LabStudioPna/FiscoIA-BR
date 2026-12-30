/* ==========================================================================
   FISCOIA BRASIL — MOTOR TRILÍNGUE (🇧🇷 PT-BR · 🇺🇸 EN-US · 🇪🇸 ES)
   Seletor compacto com bandeiras SVG (nítidas no Windows, Mac, Android e iOS)
   ========================================================================== */
(function () {
  if (window.FiscoI18n) return;

  const LANG_KEY = 'fiscoia_br_lang';
  const VALID_LANGS = ['pt', 'en', 'es'];

  // Crisp inline SVG flags (render with full colors even on Windows Chrome where emoji flags show as text)
  const FLAG_SVG = {
    pt: '<svg viewBox="0 0 24 16" width="18" height="12" aria-hidden="true" style="border-radius:2px;display:block;flex-shrink:0"><rect width="24" height="16" fill="#009B3A"/><polygon points="12,2 21.5,8 12,14 2.5,8" fill="#FFDF00"/><circle cx="12" cy="8" r="3.4" fill="#002776"/><path d="M9 7.3a4.6 4.6 0 0 1 6 1.2" fill="none" stroke="#FFFFFF" stroke-width="0.7"/></svg>',
    en: '<svg viewBox="0 0 24 16" width="18" height="12" aria-hidden="true" style="border-radius:2px;display:block;flex-shrink:0"><rect width="24" height="16" fill="#FFFFFF"/><g fill="#B22234"><rect y="0" width="24" height="1.23"/><rect y="2.46" width="24" height="1.23"/><rect y="4.92" width="24" height="1.23"/><rect y="7.38" width="24" height="1.23"/><rect y="9.84" width="24" height="1.23"/><rect y="12.3" width="24" height="1.23"/><rect y="14.77" width="24" height="1.23"/></g><rect width="10.2" height="8.6" fill="#3C3B6E"/><g fill="#FFFFFF"><circle cx="2" cy="2" r="0.55"/><circle cx="4.2" cy="2" r="0.55"/><circle cx="6.4" cy="2" r="0.55"/><circle cx="8.6" cy="2" r="0.55"/><circle cx="3.1" cy="3.6" r="0.55"/><circle cx="5.3" cy="3.6" r="0.55"/><circle cx="7.5" cy="3.6" r="0.55"/><circle cx="2" cy="5.2" r="0.55"/><circle cx="4.2" cy="5.2" r="0.55"/><circle cx="6.4" cy="5.2" r="0.55"/><circle cx="8.6" cy="5.2" r="0.55"/><circle cx="3.1" cy="6.8" r="0.55"/><circle cx="5.3" cy="6.8" r="0.55"/><circle cx="7.5" cy="6.8" r="0.55"/></g></svg>',
    es: '<svg viewBox="0 0 24 16" width="18" height="12" aria-hidden="true" style="border-radius:2px;display:block;flex-shrink:0"><rect width="24" height="16" fill="#AA151B"/><rect y="4" width="24" height="8" fill="#F1BF00"/><rect x="5.2" y="6.1" width="2.8" height="3.8" rx="0.6" fill="#AA151B"/></svg>'
  };

  const LANG_META = {
    pt: { code: 'PT', htmlLang: 'pt-BR', title: 'Português (Brasil)', aiDirective: 'Responda SEMPRE em português do Brasil claro, técnico e natural.' },
    en: { code: 'EN', htmlLang: 'en-US', title: 'English (USA)', aiDirective: 'ALWAYS reply in clear, professional American English while preserving exact Brazilian tax terminology (NF-e, SPED, Simples Nacional, Fator R, ICMS, DIFAL, IBS/CBS, Receita Federal) and BRL (R$) values.' },
    es: { code: 'ES', htmlLang: 'es-ES', title: 'Español', aiDirective: 'Responde SIEMPRE en español claro y profesional manteniendo la terminología tributaria oficial de Brasil (NF-e, SPED, Simples Nacional, Fator R, ICMS, DIFAL, IBS/CBS, Receita Federal) y valores en BRL (R$).' }
  };

  // Dictionary of UI keys across index.html, agente-contador.html, and guia-completa.html
  const DICT = {
    pt: {
      // Nav & Global
      nav_features: 'Ferramentas',
      nav_calc: 'Calculadora',
      nav_lgpd: 'LGPD',
      nav_pricing: 'Planos (R$)',
      nav_guide: 'Guia Completo',
      nav_install: '📲 Instalar App',
      nav_open_agent: 'Abrir Agente',
      // Landing Hero
      hero_badge: 'BRASIL',
      hero_chip_text: 'NF-e XML · SPED · Simples Nacional · Fator R · Reforma Tributária IBS/CBS',
      hero_h1: 'Feche o fiscal do seu escritório em <span class="grad-accent">minutos</span>, não em madrugadas.',
      hero_lead: 'Arraste até <strong>50 XMLs NF-e (custo 0 de IA), DANFEs PDF ou NFS-e</strong>, cruze com <strong>SPED / SIEG / Qive</strong>, simule <strong>Simples, Presumido, Real e IBS/CBS</strong> e exporte direto para <strong>Domínio, Questor, Alterdata, Fortes, Conta Azul e Omie</strong>.',
      hero_cta_primary: 'Testar 5 dias grátis',
      hero_cta_secondary: 'Calcular horas economizadas',
      hero_trust_1: '50 consultas grátis + XML ilimitado sem cartão',
      hero_trust_2: 'ICMS 27 UFs · PIS/COFINS · ISS · IBS/CBS 2026',
      hero_trust_3: 'LGPD zero-logs · Sem Certificado A1/A3',
      stage_sim_btn: '▶ Simular lote (32 notas)',
      stage_scan_label: 'Leitura em tempo real',
      stage_tab_lote: 'Lote NF-e (32)',
      stage_tab_sped: 'Cruzar SPED',
      stage_tab_sim: 'Simples / RT',
      // Calculator
      calc_eyebrow: 'Simulador ao vivo',
      calc_h2: 'Mova o controle e veja quantas horas seu escritório economiza por mês',
      calc_sub: 'Calculado sobre o volume real de notas fiscais (NF-e, NFS-e, CT-e) conferidas no fechamento fiscal mensal no Brasil.',
      calc_q: 'Quantas notas fiscais você confere por mês?',
      calc_q_sub: 'Escolha o porte do seu escritório ou ajuste o volume para estimar o ganho no fechamento do DAS, SPED e DCTFWeb.',
      calc_preset_1: 'Contador autônomo (120)',
      calc_preset_2: 'Escritório médio (450)',
      calc_preset_3: 'Escritório grande (1.000)',
      calc_label_notes: 'Notas fiscais mensais',
      calc_saved_lbl: 'Tempo que você recupera todo mês',
      calc_manual_lbl: 'Conferência manual',
      calc_fisco_lbl: 'Com lotes FiscoIA BR',
      // Features
      feat_eyebrow: 'Suíte Contábil Brasil',
      feat_h2: 'Tudo o que trava seu fechamento mensal, automatizado em um só lugar',
      feat_sub: 'Você não precisa abandonar Domínio, Questor, Alterdata, Fortes, Conta Azul ou Omie: o FiscoIA Brasil faz o trabalho pesado antes e entrega os arquivos prontos para importar.',
      f1_h3: 'Lote de até 50 notas: XML (0 cota IA), DANFE PDF e Fotos',
      f1_p: 'Arraste XMLs de NF-e/NFC-e/CT-e (extração 100% local instantânea sem gastar consulta IA) ou PDFs/fotos de NFS-e e recibos. Extrai CNPJ, Chave 44 dígitos, CFOP, NCM, CST/CSOSN, ICMS, ICMS-ST, IPI, PIS/COFINS, ISS, IRRF, PCC 4,65% e IBS/CBS.',
      f2_h3: 'Validador Chave 44d + QR SEFAZ + CNPJ',
      f2_p: 'Valida o dígito verificador (Módulo 11) da Chave de Acesso de 44 dígitos, lê QR Codes de NFC-e/NF-e localmente no navegador e consulta CNPJs na hora via BrasilAPI.',
      f3_h3: 'Pastas por Cliente (CNPJ) + Semáforo RBT12',
      f3_p: 'Cada nota analisada entra sem duplicidade na pasta mensal (YYYY-MM) e trimestral (Q1–Q4) do cliente, monitorando automaticamente o teto do MEI (R$ 81k), sublimite Simples (R$ 3,6M) e teto (R$ 4,8M) com ZIP.',
      f4_h3: 'Simulador Simples, Fator R, Presumido, Real & IBS/CBS',
      f4_p: 'Calcula na hora a Alíquota Efetiva dos Anexos I a V, testa o Fator R (28%) para economizar no Anexo III, compara com Lucro Presumido e Lucro Real e projeta a Reforma Tributária (LC 214/2025).',
      f5_h3: 'Cruzamento SPED / SIEG / Qive + Atalhos de Escritório',
      f5_p: 'Suba um arquivo .txt do SPED EFD-ICMS/IPI (Registro C100) ou CSV/Excel do SIEG/Qive (Arquivei) para cruzar contra seu lote sem gastar IA. Use atalhos de 1 clique para WhatsApp de guias e defesas RFB.',
      f6_h3: 'Tabela ICMS 27 Estados + Câmbio BRL + App PWA',
      f6_p: 'Alíquotas internas 2026 dos 26 Estados + DF (com FCP), matriz interestadual (4%/7%/12%), calculadora de DIFAL, retenções (IRRF, PCC 4,65%, INSS, ISS), conversão cambial BRL e App instalável em iOS, Android e PC.',
      // Steps
      pipe_eyebrow: 'Zero fricção',
      pipe_h2: 'Do zero à sua primeira apuração conferida em 2 minutos',
      pipe_sub: 'Funciona direto no navegador em PC, Mac, iPhone, iPad ou Android sem instalar programas pesados.',
      p1_h3: 'Entre com seu Google',
      p1_p: 'Um clique com sua conta Google ativa 5 dias grátis (50 consultas IA + XML ilimitado) e gera sua chave nominal. Sem cartão nem API key.',
      p2_h3: 'Suba XMLs, PDFs ou teste em 1 clique',
      p2_p: 'Arraste até 50 XMLs NF-e ou DANFEs PDF, importe um SPED C100/SIEG ou clique em "Testar com NF-e brasileira de exemplo".',
      p3_h3: 'Exporte para o seu sistema',
      p3_p: 'Baixe a pasta do mês em Excel (.xlsx) ou ZIP com arquivos prontos para Domínio, Questor, Alterdata, Fortes, Conta Azul, Omie e SPED.',
      // Privacy
      priv_eyebrow: 'Sigilo contábil e LGPD',
      priv_h2: 'As notas dos seus clientes nunca ficam gravadas nos nossos servidores',
      priv_sub: 'Arquitetura zero-logs pensada para proteger o sigilo profissional dos contadores (CRC) em conformidade com a LGPD (Lei nº 13.709/2018).',
      // Pricing
      price_eyebrow: 'Transparente · Pagamento em Reais (Pix / Cartão)',
      price_h2: 'Comece grátis. Assine só se realmente economizar suas horas.',
      price_sub: 'Sem fidelidade, sem multa e sem taxa de implantação. Muito mais acessível que automações empresariais de R$ 1.800+/mês.',
      plan1_name: 'Teste Grátis',
      plan1_price: '5 dias',
      plan1_cta: 'Ativar teste grátis',
      plan2_name: 'Plano Mensal Pro',
      plan2_cta: 'Testar 5 dias grátis',
      plan3_name: 'Plano Trimestral Escritório',
      plan3_tag: 'Economize R$ 144',
      plan3_cta: 'Começar 5 dias grátis →',
      // FAQ & Contact
      faq_eyebrow: 'Perguntas frequentes',
      faq_h2: 'Tudo esclarecido antes de começar',
      contact_eyebrow: 'Comece hoje',
      contact_h2: 'Teste com uma NF-e brasileira em menos de 1 minuto',
      contact_cta: 'Abrir FiscoIA Brasil grátis',
      contact_guide: 'Ver guia passo a passo',
      contact_form_h3: 'Fale conosco ou agende uma demo para seu escritório',
      contact_send: 'Enviar mensagem',
      mob_cta_btn: 'Testar →',
      // App (agente-contador.html)
      app_sub: 'Escritório Fiscal RFB · SPED · NF-e',
      app_status: 'Agente ativo',
      app_guide_btn: '📖 Guia',
      app_install_btn: '📲 Instalar App',
      app_plans_btn: '💳 Planos · R$ 197 · R$ 447',
      tab_chat: 'Chat Fiscal IA',
      tab_archivos: 'Notas e Lotes (XML)',
      tab_graficos: 'Gráficos',
      tab_vencimientos: 'Calendário & Simulador',
      tab_cotizaciones: 'Câmbio & ICMS 27 UFs',
      tab_clientes: 'Clientes (CNPJ)',
      tab_carpetas: 'Pastas CNPJ',
      onb_sub: 'Escritório fiscal com IA para contadores (CRC), escritórios contábeis e BPO · RFB · SPED · NF-e XML · Reforma Tributária',
      onb_step1: 'Passo 1 · Entre em 1 clique com sua conta Google (5 dias grátis sem cartão)',
      onb_step2: 'Passo 2 · Sua chave pessoal do FiscoIA (preenchida sozinha ao entrar com Google)',
      onb_enter: 'Validar chave e entrar →',
      chat_welcome_p: 'Olá! Sou seu assistente fiscal e contábil especializado na legislação brasileira. Posso ajudar seu escritório com:',
      chat_sample_btn: '✨ Testar com NF-e brasileira de exemplo (1 clique)',
      chat_qa_1: '💬 WhatsApp DAS / Guias',
      chat_qa_2: '🧾 Checklist Reforma IBS/CBS',
      chat_qa_3: '⚖️ Estratégia Fator R (28%)',
      chat_qa_4: '📝 Minuta Defesa RFB / SEFAZ',
      chat_folder_lbl: '📁 Somar à pasta:',
      chat_placeholder: 'Consulte sobre Simples Nacional, Lucro Presumido/Real, SPED, ICMS, IBS/CBS ou anexe XML / DANFE PDF...',
      drop_title: 'Arraste XMLs NF-e/CT-e, DANFEs PDF ou planilhas Excel/CSV aqui',
      drop_sub: 'XMLs são lidos 100% no navegador (custo 0 de IA) · PDFs/fotos até 10 MB por arquivo',
      batch_title: '📦 Processamento em Lote (até 50 XMLs NF-e/CT-e, DANFEs PDF ou fotos)',
      batch_btn_run: '▶ Processar lote',
      sped_title: '🔍 Cruzamento Automático SPED Fiscal (.txt Registro C100) / SIEG / Qive (Arquivei)',
      sim_title: '🧮 Simulador Tributário Brasil 2026 · Simples Nacional (Anexos I–V + Fator R) vs. Presumido vs. Real + Reforma IBS/CBS',
      // Guide (guia-completa.html)
      guide_eyebrow: '🇧🇷 Manual Oficial · FiscoIA Brasil (RFB · SPED · NF-e · Reforma Tributária)',
      guide_h1: 'Guia Completo e Roadmap para Dominar o FiscoIA Brasil do Zero',
      guide_p: 'Leia lotes de até 50 XMLs NF-e (custo zero de IA) e DANFEs PDF em R$, cruze SPED C100 / SIEG / Qive, simule Simples Nacional, Fator R e IBS/CBS e exporte direto para Domínio, Questor, Alterdata, Fortes, Conta Azul e Omie.',
      guide_cta1: '🚀 Abrir FiscoIA Brasil (5 dias grátis)',
      guide_cta2: '🗺️ Começar Roadmap de 5 dias',
      guide_cta3: '← Voltar ao início',
      guide_search_ph: 'Pesquisar no guia (ex.: XML, SPED C100, Fator R, IBS, CBS, Domínio, ICMS, LGPD...)'
    },
    en: {
      nav_features: 'Features',
      nav_calc: 'Calculator',
      nav_lgpd: 'LGPD Privacy',
      nav_pricing: 'Pricing (BRL)',
      nav_guide: 'Full Guide',
      nav_install: '📲 Install App',
      nav_open_agent: 'Open Agent',
      hero_badge: 'BRAZIL',
      hero_chip_text: 'NF-e XML · SPED · Simples Nacional · Fator R · Brazil Tax Reform IBS/CBS',
      hero_h1: 'Close your Brazilian accounting month in <span class="grad-accent">minutes</span>, not late nights.',
      hero_lead: 'Drop up to <strong>50 NF-e XMLs (0 AI quota), DANFE PDFs, or NFS-e</strong>, cross-check <strong>SPED / SIEG / Qive</strong>, simulate <strong>Simples, Presumido, Real &amp; IBS/CBS</strong>, and export straight to <strong>Domínio, Questor, Alterdata, Fortes, Conta Azul &amp; Omie</strong>.',
      hero_cta_primary: 'Start 5-day free trial',
      hero_cta_secondary: 'Calculate hours saved',
      hero_trust_1: '50 free AI queries + unlimited local XML · No card',
      hero_trust_2: 'ICMS 27 States · PIS/COFINS · ISS · IBS/CBS 2026',
      hero_trust_3: 'LGPD zero-logs · No A1/A3 Certificate needed',
      stage_sim_btn: '▶ Simulate batch (32 invoices)',
      stage_scan_label: 'Live extraction',
      stage_tab_lote: 'NF-e Batch (32)',
      stage_tab_sped: 'SPED Match',
      stage_tab_sim: 'Simples / IBS',
      calc_eyebrow: 'Live simulator',
      calc_h2: 'Move the slider to see how many hours your firm saves every month',
      calc_sub: 'Estimated from real monthly NF-e, NFS-e, and CT-e invoice closing volumes in Brazilian accounting firms.',
      calc_q: 'How many invoices do you process per month?',
      calc_q_sub: 'Pick a firm profile or adjust the slider to estimate time saved on DAS, SPED, and DCTFWeb closings.',
      calc_preset_1: 'Solo CPA (120)',
      calc_preset_2: 'Mid-size firm (450)',
      calc_preset_3: 'Large firm (1,000)',
      calc_label_notes: 'Monthly invoices',
      calc_saved_lbl: 'Time recovered every month',
      calc_manual_lbl: 'Manual bookkeeping',
      calc_fisco_lbl: 'With FiscoIA BR batches',
      feat_eyebrow: 'Brazil Tax & Accounting Suite',
      feat_h2: 'Everything slowing down your monthly closing, automated in one workspace',
      feat_sub: 'Keep using Domínio, Questor, Alterdata, Fortes, Conta Azul, or Omie: FiscoIA Brasil accelerates pre-processing and outputs ready-to-import files.',
      f1_h3: '50-Invoice Batch: Local XML (0 AI Quota), DANFE PDFs & Photos',
      f1_p: 'Drag NF-e/NFC-e/CT-e XMLs (parsed 100% locally in milliseconds at zero AI cost) or NFS-e PDFs/photos. Extracts CNPJ, 44-digit Access Key, CFOP, NCM, ICMS, ICMS-ST, IPI, PIS/COFINS, ISS, withholdings (IRRF/PCC 4.65%) and IBS/CBS.',
      f2_h3: '44-Digit Key Validator + SEFAZ QR + CNPJ Lookup',
      f2_p: 'Validates the Mod-11 check digit on 44-digit Access Keys, decodes SEFAZ QR codes locally in your browser, and auto-fills company CNPJ profiles via BrasilAPI.',
      f3_h3: 'Client CNPJ Folders + RBT12 Threshold Monitor',
      f3_p: 'Every invoice automatically files into monthly (YYYY-MM) and quarterly (Q1–Q4) CNPJ folders with deduplication, MEI (R$ 81k) / Simples Nacional (R$ 3.6M / R$ 4.8M) threshold alerts, and 1-click ZIP export.',
      f4_h3: 'Simples Nacional, Fator R, Presumido, Real & IBS/CBS Simulator',
      f4_p: 'Computes exact Simples Nacional effective rates (Annexes I–V), tests the 28% Fator R payroll rule to drop from Annex V to Annex III, compares Lucro Presumido vs. Lucro Real, and projects Brazil Tax Reform (LC 214/2025).',
      f5_h3: 'SPED C100 / SIEG / Qive Cross-Check + Firm Shortcuts',
      f5_p: 'Upload a SPED EFD-ICMS/IPI .txt file (C100 records) or SIEG/Qive CSV/Excel to reconcile against your batch at zero AI cost, plus 1-click WhatsApp tax alerts and RFB defense drafts.',
      f6_h3: '27-State ICMS Table + BRL FX Converter + Installable PWA',
      f6_p: 'Official 2026 internal ICMS rates across all 26 Brazilian States + DF (with FCP), interstate DIFAL calculator, withholding tables, BRL FX converter, Multi-PC JSON backup, and installable PWA for iOS, Android & PC.',
      pipe_eyebrow: 'Zero friction',
      pipe_h2: 'From zero to your first reconciled tax batch in 2 minutes',
      pipe_sub: 'Runs directly in any browser on PC, Mac, iPhone, iPad, or Android with no heavy software installs.',
      p1_h3: 'Sign in with Google',
      p1_p: 'One click activates 5 free days (50 AI queries + unlimited local XML parsing) and issues your personal key. No credit card or API key required.',
      p2_h3: 'Upload XMLs, PDFs, or 1-click demo',
      p2_p: 'Drop up to 50 NF-e XMLs or DANFE PDFs, import SPED C100/SIEG reports, or click "Test with sample Brazilian NF-e".',
      p3_h3: 'Export to your accounting ERP',
      p3_p: 'Download monthly Excel (.xlsx) or ZIP bundles formatted for Domínio, Questor, Alterdata, Fortes, Conta Azul, Omie, and SPED.',
      priv_eyebrow: 'Accountant confidentiality & LGPD',
      priv_h2: 'Your clients’ invoices are never stored on our servers',
      priv_sub: 'Zero-logs architecture built to protect CPA confidentiality under Brazil’s LGPD (Law No. 13,709/2018).',
      price_eyebrow: 'Transparent · Paid in BRL (Pix / Card)',
      price_h2: 'Start free. Subscribe only if it genuinely saves you hours.',
      price_sub: 'No lock-in contracts, no cancellation fees, and no setup fees.',
      plan1_name: 'Free Trial',
      plan1_price: '5 days',
      plan1_cta: 'Start free trial',
      plan2_name: 'Monthly Pro Plan',
      plan2_cta: 'Try 5 days free',
      plan3_name: 'Quarterly Firm Plan',
      plan3_tag: 'Save R$ 144',
      plan3_cta: 'Start 5 days free →',
      faq_eyebrow: 'Frequently asked questions',
      faq_h2: 'Everything crystal clear before you begin',
      contact_eyebrow: 'Get started today',
      contact_h2: 'Test with a Brazilian NF-e in under 1 minute',
      contact_cta: 'Open FiscoIA Brasil free',
      contact_guide: 'View step-by-step guide',
      contact_form_h3: 'Contact us or request a firm demo',
      contact_send: 'Send message',
      mob_cta_btn: 'Try free →',
      app_sub: 'Brazil Tax Workspace · RFB · SPED · NF-e',
      app_status: 'Agent online',
      app_guide_btn: '📖 Guide',
      app_install_btn: '📲 Install App',
      app_plans_btn: '💳 Plans · R$ 197 · R$ 447',
      tab_chat: 'AI Tax Chat',
      tab_archivos: 'Invoices & XML Batch',
      tab_graficos: 'Charts',
      tab_vencimientos: 'Calendar & Simulator',
      tab_cotizaciones: 'FX & ICMS 27 States',
      tab_clientes: 'Clients (CNPJ)',
      tab_carpetas: 'CNPJ Folders',
      onb_sub: 'AI Tax Workspace for Brazilian CPAs, accounting firms & BPOs · RFB · SPED · NF-e XML · Tax Reform',
      onb_step1: 'Step 1 · Sign in with Google in 1 click (5 free days, no credit card)',
      onb_step2: 'Step 2 · Your personal FiscoIA key (auto-filled after Google Sign-In)',
      onb_enter: 'Validate key & enter →',
      chat_welcome_p: 'Hello! I am your Brazilian tax & accounting AI assistant. I can help your firm with:',
      chat_sample_btn: '✨ Test with sample Brazilian NF-e (1 click)',
      chat_qa_1: '💬 Client DAS / Tax WhatsApp',
      chat_qa_2: '🧾 IBS/CBS Tax Reform Checklist',
      chat_qa_3: '⚖️ Fator R (28%) Strategy',
      chat_qa_4: '📝 RFB / SEFAZ Notice Draft',
      chat_folder_lbl: '📁 Add to folder:',
      chat_placeholder: 'Ask about Simples Nacional, Lucro Presumido/Real, SPED, ICMS, IBS/CBS or attach XML / DANFE PDF...',
      drop_title: 'Drag NF-e/CT-e XMLs, DANFE PDFs, or Excel/CSV spreadsheets here',
      drop_sub: 'XMLs are parsed 100% locally in browser (0 AI quota) · PDFs/photos up to 10 MB each',
      batch_title: '📦 Batch Processing (up to 50 NF-e/CT-e XMLs, DANFE PDFs or photos)',
      batch_btn_run: '▶ Run batch',
      sped_title: '🔍 Automatic SPED Fiscal (.txt Record C100) / SIEG / Qive Reconciliation',
      sim_title: '🧮 Brazil 2026 Tax Simulator · Simples Nacional (Annexes I–V + Fator R) vs. Presumido vs. Real + IBS/CBS Reform',
      guide_eyebrow: '🇧🇷 Official Manual · FiscoIA Brasil (RFB · SPED · NF-e · Tax Reform)',
      guide_h1: 'Complete Guide & 5-Day Roadmap to Master FiscoIA Brasil',
      guide_p: 'Process batches of up to 50 NF-e XMLs (0 AI quota) and DANFE PDFs in BRL, reconcile SPED C100 / SIEG / Qive, simulate Simples Nacional, Fator R & IBS/CBS, and export to Domínio, Questor, Alterdata, Fortes, Conta Azul & Omie.',
      guide_cta1: '🚀 Open FiscoIA Brasil (5 days free)',
      guide_cta2: '🗺️ Start 5-Day Roadmap',
      guide_cta3: '← Back to home',
      guide_search_ph: 'Search guide (e.g. XML, SPED C100, Fator R, IBS, CBS, Domínio, ICMS, LGPD...)'
    },
    es: {
      nav_features: 'Herramientas',
      nav_calc: 'Calculadora',
      nav_lgpd: 'LGPD',
      nav_pricing: 'Precios (R$)',
      nav_guide: 'Guía Completa',
      nav_install: '📲 Instalar App',
      nav_open_agent: 'Abrir Agente',
      hero_badge: 'BRASIL',
      hero_chip_text: 'NF-e XML · SPED · Simples Nacional · Fator R · Reforma Tributaria IBS/CBS',
      hero_h1: 'Cierra el mes fiscal de tu estudio en Brasil en <span class="grad-accent">minutos</span>, no en madrugadas.',
      hero_lead: 'Arrastra hasta <strong>50 XMLs NF-e (costo 0 de IA), DANFEs PDF o NFS-e</strong>, cruza con <strong>SPED / SIEG / Qive</strong>, simula <strong>Simples, Presumido, Real e IBS/CBS</strong> y exporta directo a <strong>Domínio, Questor, Alterdata, Fortes, Conta Azul y Omie</strong>.',
      hero_cta_primary: 'Probar 5 días gratis',
      hero_cta_secondary: 'Calcular horas ahorradas',
      hero_trust_1: '50 consultas gratis + XML ilimitado sin tarjeta',
      hero_trust_2: 'ICMS 27 Estados · PIS/COFINS · ISS · IBS/CBS 2026',
      hero_trust_3: 'LGPD cero-logs · Sin Certificado A1/A3',
      stage_sim_btn: '▶ Simular lote (32 notas)',
      stage_scan_label: 'Lectura en vivo',
      stage_tab_lote: 'Lote NF-e (32)',
      stage_tab_sped: 'Cruzar SPED',
      stage_tab_sim: 'Simples / RT',
      calc_eyebrow: 'Simulador en vivo',
      calc_h2: 'Mueve el control y calcula cuántas horas ahorra tu estudio cada mes',
      calc_sub: 'Calculado sobre el volumen real de notas fiscales (NF-e, NFS-e, CT-e) en cierres fiscales mensuales en Brasil.',
      calc_q: '¿Cuántas notas fiscales revisas por mes?',
      calc_q_sub: 'Elige el tamaño del estudio o ajusta el volumen para estimar el ahorro en DAS, SPED y DCTFWeb.',
      calc_preset_1: 'Contador autónomo (120)',
      calc_preset_2: 'Estudio medio (450)',
      calc_preset_3: 'Estudio grande (1.000)',
      calc_label_notes: 'Notas fiscales mensuales',
      calc_saved_lbl: 'Tiempo que recuperas cada mes',
      calc_manual_lbl: 'Revisión manual',
      calc_fisco_lbl: 'Con lotes FiscoIA BR',
      feat_eyebrow: 'Suite Contable Brasil',
      feat_h2: 'Todo lo que frena tu cierre mensual en Brasil, automatizado en un solo lugar',
      feat_sub: 'No necesitas dejar Domínio, Questor, Alterdata, Fortes, Conta Azul ni Omie: FiscoIA Brasil acelera el trabajo previo y entrega los archivos listos para importar.',
      f1_h3: 'Lote de hasta 50 notas: XML (0 cupo IA), DANFE PDF y Fotos',
      f1_p: 'Arrastra XMLs NF-e/NFC-e/CT-e (lectura 100% local instantánea sin gastar consultas IA) o PDFs/fotos de NFS-e y recibos. Extrae CNPJ, Chave 44 dígitos, CFOP, NCM, ICMS, ICMS-ST, IPI, PIS/COFINS, ISS, retenciones y IBS/CBS.',
      f2_h3: 'Validador Chave 44d + QR SEFAZ + Consulta CNPJ',
      f2_p: 'Valida el dígito verificador (Módulo 11) de la Chave de 44 dígitos, decodifica QR de SEFAZ en local y autocompleta empresas por CNPJ vía BrasilAPI.',
      f3_h3: 'Carpetas por Cliente (CNPJ) + Semáforo RBT12',
      f3_p: 'Cada nota se suma sin duplicados a la carpeta mensual (YYYY-MM) y trimestral (Q1–Q4) del cliente, monitoreando MEI (R$ 81k), sublimite Simples (R$ 3,6M) y tope (R$ 4,8M) con descarga ZIP.',
      f4_h3: 'Simulador Simples, Fator R, Presumido, Real e IBS/CBS',
      f4_p: 'Calcula al instante la Alícuota Efectiva (Anexos I a V), evalúa el Fator R (28%) para pasar de Anexo V a III, compara Lucro Presumido vs. Real y proyecta la Reforma Tributaria (LC 214/2025).',
      f5_h3: 'Cruce SPED / SIEG / Qive + Atajos de Estudio',
      f5_p: 'Sube un .txt del SPED EFD-ICMS/IPI (Registro C100) o CSV/Excel de SIEG/Qive para cruzar contra tu lote sin gastar IA. Usa atajos de 1 clic para WhatsApp de guías y defensas RFB.',
      f6_h3: 'Tabla ICMS 27 Estados + Cambio BRL + App PWA',
      f6_p: 'Alícuotas internas 2026 de los 26 Estados + DF (con FCP), matriz interestatal (4%/7%/12%), calculadora DIFAL, retenciones (IRRF, PCC 4,65%, INSS, ISS), conversor BRL y App instalable en iOS, Android y PC.',
      pipe_eyebrow: 'Cero fricción',
      pipe_h2: 'De cero a tu primera liquidación conciliada en 2 minutos',
      pipe_sub: 'Funciona directo en cualquier navegador en PC, Mac, iPhone, iPad o Android sin instalar software pesado.',
      p1_h3: 'Entra con tu Google',
      p1_p: 'Un clic activa 5 días gratis (50 consultas IA + XML ilimitado) y genera tu clave nominal. Sin tarjeta ni API key.',
      p2_h3: 'Sube XMLs, PDFs o prueba en 1 clic',
      p2_p: 'Arrastra hasta 50 XMLs NF-e o DANFEs PDF, importa SPED C100/SIEG o pulsa "Probar con NF-e brasileña de ejemplo".',
      p3_h3: 'Exporta a tu software contable',
      p3_p: 'Descarga la carpeta del mes en Excel (.xlsx) o ZIP con archivos listos para Domínio, Questor, Alterdata, Fortes, Conta Azul, Omie y SPED.',
      priv_eyebrow: 'Secreto profesional y LGPD',
      priv_h2: 'Las notas de tus clientes nunca quedan guardadas en nuestros servidores',
      priv_sub: 'Arquitectura cero-logs diseñada para proteger la confidencialidad contable bajo la LGPD de Brasil (Ley nº 13.709/2018).',
      price_eyebrow: 'Transparente · Pago en Reales (Pix / Tarjeta)',
      price_h2: 'Empieza gratis. Suscríbete solo si realmente te ahorra horas.',
      price_sub: 'Sin permanencia, sin multas ni costos de alta.',
      plan1_name: 'Prueba Gratis',
      plan1_price: '5 días',
      plan1_cta: 'Activar prueba gratis',
      plan2_name: 'Plan Mensual Pro',
      plan2_cta: 'Probar 5 días gratis',
      plan3_name: 'Plan Trimestral Estudio',
      plan3_tag: 'Ahorra R$ 144',
      plan3_cta: 'Empezar 5 días gratis →',
      faq_eyebrow: 'Preguntas frecuentes',
      faq_h2: 'Todo claro antes de empezar',
      contact_eyebrow: 'Empieza hoy',
      contact_h2: 'Pruébalo con una NF-e brasileña en menos de 1 minuto',
      contact_cta: 'Abrir FiscoIA Brasil gratis',
      contact_guide: 'Ver guía paso a paso',
      contact_form_h3: 'Consúltanos o solicita demo para tu estudio',
      contact_send: 'Enviar mensaje',
      mob_cta_btn: 'Probar →',
      app_sub: 'Escritorio Fiscal Brasil · RFB · SPED · NF-e',
      app_status: 'Agente activo',
      app_guide_btn: '📖 Guía',
      app_install_btn: '📲 Instalar App',
      app_plans_btn: '💳 Planes · R$ 197 · R$ 447',
      tab_chat: 'Chat Fiscal IA',
      tab_archivos: 'Notas y Lotes (XML)',
      tab_graficos: 'Gráficos',
      tab_vencimientos: 'Calendario y Simulador',
      tab_cotizaciones: 'Cambio e ICMS 27 UFs',
      tab_clientes: 'Clientes (CNPJ)',
      tab_carpetas: 'Carpetas CNPJ',
      onb_sub: 'Escritorio fiscal con IA para contadores y estudios en Brasil · RFB · SPED · NF-e XML · Reforma Tributaria',
      onb_step1: 'Paso 1 · Entra en 1 clic con tu cuenta de Google (5 días gratis sin tarjeta)',
      onb_step2: 'Paso 2 · Tu clave personal de FiscoIA (se completa sola al entrar con Google)',
      onb_enter: 'Validar clave y entrar →',
      chat_welcome_p: '¡Hola! Soy tu asistente fiscal y contable experto en normativa de Brasil. Puedo ayudar a tu estudio con:',
      chat_sample_btn: '✨ Probar con NF-e brasileña de ejemplo (1 clic)',
      chat_qa_1: '💬 WhatsApp DAS / Guías',
      chat_qa_2: '🧾 Checklist Reforma IBS/CBS',
      chat_qa_3: '⚖️ Estrategia Fator R (28%)',
      chat_qa_4: '📝 Borrador Defensa RFB / SEFAZ',
      chat_folder_lbl: '📁 Sumar a carpeta:',
      chat_placeholder: 'Consulta sobre Simples Nacional, Lucro Presumido/Real, SPED, ICMS, IBS/CBS o adjunta XML / DANFE PDF...',
      drop_title: 'Arrastra XMLs NF-e/CT-e, DANFEs PDF o planillas Excel/CSV aquí',
      drop_sub: 'Los XMLs se leen 100% en tu navegador (costo 0 de IA) · PDFs/fotos máx. 10 MB por archivo',
      batch_title: '📦 Carga por Lote (hasta 50 XMLs NF-e/CT-e, DANFEs PDF o fotos)',
      batch_btn_run: '▶ Procesar lote',
      sped_title: '🔍 Cruce Automático SPED Fiscal (.txt Registro C100) / SIEG / Qive (Arquivei)',
      sim_title: '🧮 Simulador Tributario Brasil 2026 · Simples Nacional (Anexos I–V + Fator R) vs. Presumido vs. Real + Reforma IBS/CBS',
      guide_eyebrow: '🇧🇷 Manual Oficial · FiscoIA Brasil (RFB · SPED · NF-e · Reforma Tributaria)',
      guide_h1: 'Guía Completa y Roadmap para Dominar FiscoIA Brasil desde Cero',
      guide_p: 'Procesa lotes de hasta 50 XMLs NF-e (costo 0 de IA) y DANFEs PDF en R$, cruza SPED C100 / SIEG / Qive, simula Simples Nacional, Fator R e IBS/CBS y exporta directo a Domínio, Questor, Alterdata, Fortes, Conta Azul y Omie.',
      guide_cta1: '🚀 Abrir FiscoIA Brasil (5 días gratis)',
      guide_cta2: '🗺️ Empezar Roadmap de 5 días',
      guide_cta3: '← Volver al inicio',
      guide_search_ph: 'Buscar en la guía (ej.: XML, SPED C100, Fator R, IBS, CBS, Domínio, ICMS, LGPD...)'
    }
  };

  function getLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (VALID_LANGS.includes(saved)) return saved;
    } catch (_) {}
    return 'pt';
  }

  function t(key) {
    const lang = getLang();
    return (DICT[lang] && DICT[lang][key]) || (DICT.pt && DICT.pt[key]) || key;
  }

  function injectStyles() {
    if (document.getElementById('fia-i18n-styles')) return;
    const s = document.createElement('style');
    s.id = 'fia-i18n-styles';
    s.textContent = `
      .fia-lang-bar{
        display:inline-flex;align-items:center;gap:3px;
        padding:3px;border-radius:999px;
        background:rgba(15,23,42,.55);border:1px solid rgba(148,163,184,.25);
        backdrop-filter:blur(8px);flex-shrink:0;
      }
      html:not([data-theme="dark"]) body.app-light .fia-lang-bar,
      .topbar .fia-lang-bar{
        background:rgba(15,23,42,.06);border-color:rgba(100,116,139,.28);
      }
      [data-theme="dark"] .topbar .fia-lang-bar,
      [data-theme="dark"] .fia-lang-bar{
        background:rgba(15,23,42,.65);border-color:rgba(148,163,184,.25);
      }
      .fia-lang-btn{
        display:inline-flex;align-items:center;gap:4px;
        border:none;background:transparent;color:inherit;
        padding:4px 7px;border-radius:999px;cursor:pointer;
        font-family:Inter,system-ui,sans-serif;font-size:11px;font-weight:700;
        opacity:.68;transition:all .16s ease;line-height:1;
      }
      .fia-lang-btn:hover{opacity:1;background:rgba(16,185,129,.14)}
      .fia-lang-btn.active{
        opacity:1;background:linear-gradient(135deg,#10B981,#059669);
        color:#03150E !important;box-shadow:0 2px 8px rgba(16,185,129,.35);
      }
      @media(max-width:520px){
        .fia-lang-btn span{display:none}
        .fia-lang-btn{padding:5px 6px}
      }
    `;
    document.head.appendChild(s);
  }

  function renderSwitchers() {
    const lang = getLang();
    document.querySelectorAll('[data-lang-switcher]').forEach((container) => {
      container.innerHTML = `<div class="fia-lang-bar" role="group" aria-label="Idioma / Language">${
        VALID_LANGS.map((l) => `
          <button type="button" class="fia-lang-btn ${l === lang ? 'active' : ''}" data-set-lang="${l}" title="${LANG_META[l].title}" aria-pressed="${l === lang}">
            ${FLAG_SVG[l]}<span>${LANG_META[l].code}</span>
          </button>`).join('')
      }</div>`;
      container.querySelectorAll('[data-set-lang]').forEach((btn) => {
        btn.addEventListener('click', () => setLang(btn.dataset.setLang));
      });
    });
  }

  function applyTranslations() {
    const lang = getLang();
    document.documentElement.lang = LANG_META[lang].htmlLang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      const val = t(k);
      if (val && val !== k) el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const k = el.getAttribute('data-i18n-html');
      const val = t(k);
      if (val && val !== k) el.innerHTML = val;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const k = el.getAttribute('data-i18n-placeholder');
      const val = t(k);
      if (val && val !== k) el.setAttribute('placeholder', val);
    });

    renderSwitchers();
  }

  function setLang(newLang) {
    const lang = VALID_LANGS.includes(newLang) ? newLang : 'pt';
    try { localStorage.setItem(LANG_KEY, lang); } catch (_) {}
    applyTranslations();
    window.dispatchEvent(new CustomEvent('fiscoia:langchange', { detail: { lang, meta: LANG_META[lang] } }));
  }

  window.FiscoI18n = {
    getLang,
    setLang,
    t,
    getMeta: () => LANG_META[getLang()],
    getAIDirective: () => LANG_META[getLang()].aiDirective,
    FLAG_SVG,
    apply: applyTranslations
  };

  function boot() {
    injectStyles();
    applyTranslations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
