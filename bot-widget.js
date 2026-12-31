/* ==========================================================================
   FISCOIA BRASIL v1.1 — PWA INSTALLER (iOS/iPadOS/Android/PC) + BOT 24/7 TRILÍNGUE
   Conecta com Workflow Brasil: POST /webhook/fiscoia-br-soporte-bot
   ========================================================================== */
(function () {
  if (window.__fiscoWidgetLoaded) return;
  window.__fiscoWidgetLoaded = true;

  const BOT_ENDPOINT = 'https://vps-6064485-x.dattaweb.com/webhook/fiscoia-br-soporte-bot';
  const WA_LINK = 'https://wa.me/5493435344597?text=Ol%C3%A1%2C%20preciso%20de%20ajuda%20com%20o%20FiscoIA%20Brasil';
  const isAgente = /agente-contador/i.test(window.location.pathname) || !!document.getElementById('chat-messages');
  const contexto = isAgente ? 'agente' : 'landing';

  const getLang = () => (window.FiscoI18n && window.FiscoI18n.getLang()) || localStorage.getItem('fiscoia_br_lang') || 'pt';

  // Register Service Worker immediately (works even if load already fired!)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    const regSW = () => navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    if (document.readyState === 'complete') regSW();
    else window.addEventListener('load', regSW, { once: true });
  }

  let deferredPrompt = window.__fiscoDeferredPrompt || null;
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  // Detect iPhone, iPod, iPad AND modern iPadOS (which reports MacIntel + touch points)
  const isIOS = (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) && !window.MSStream;
  const isAndroid = /Android/i.test(navigator.userAgent);
  const isMacSafari = /Macintosh/.test(navigator.userAgent) && /Safari/.test(navigator.userAgent) && !/Chrome|Edg/.test(navigator.userAgent) && !isIOS;

  function updateInstallButtons() {
    document.querySelectorAll('[data-pwa-install]').forEach((el) => {
      if (isStandalone) {
        el.style.display = 'none';
      } else {
        el.style.display = 'inline-flex';
      }
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    window.__fiscoDeferredPrompt = e;
    updateInstallButtons();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    window.__fiscoDeferredPrompt = null;
    document.querySelectorAll('[data-pwa-install]').forEach((el) => { el.style.display = 'none'; });
  });

  updateInstallButtons();

  const PWA_COPY = {
    pt: {
      kicker: 'APP INSTALÁVEL (PWA) · iOS, iPAD, ANDROID E PC',
      title: 'Instale o FiscoIA Brasil no seu dispositivo',
      installed: '✓ Você já está usando o FiscoIA Brasil instalado como App.',
      iosIntro: 'No iPhone ou iPad (Safari), instale em 10 segundos sem precisar da App Store:',
      iosSteps: [
        '<strong>1.</strong> Toque no botão <strong>Compartilhar</strong> (quadrado com seta para cima) na barra do Safari.',
        '<strong>2.</strong> Role o menu e toque em <strong>"Adicionar à Tela de Início"</strong>.',
        '<strong>3.</strong> Toque em <strong>"Adicionar"</strong> no canto superior direito. Pronto! O ícone do FiscoIA Brasil aparecerá na sua tela.'
      ],
      androidIntro: 'No Android (Chrome / Edge / Samsung Internet), instale como app nativo em segundos:',
      androidSteps: [
        '<strong>1.</strong> Toque no menu <strong>⋮</strong> no canto superior direito do navegador.',
        '<strong>2.</strong> Toque em <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.',
        '<strong>3.</strong> Confirme em <strong>"Instalar"</strong> — abre em tela cheia sem barra do navegador.'
      ],
      macIntro: 'No Mac (Safari), adicione o FiscoIA Brasil direto ao Dock:',
      macSteps: [
        '<strong>1.</strong> No menu superior do Safari, clique em <strong>Arquivo</strong> (ou no botão Compartilhar).',
        '<strong>2.</strong> Selecione <strong>"Adicionar ao Dock..."</strong> e clique em <strong>Adicionar</strong>.'
      ],
      pcIntro: 'No PC ou Mac (Chrome / Edge), instale em 1 clique na área de trabalho:',
      pcSteps: [
        '<strong>1.</strong> Clique no ícone <strong>Instalar (⊕ / computador com seta)</strong> no lado direito da barra de endereço.',
        '<strong>2.</strong> Ou abra o menu <strong>⋮ → Salvar e compartilhar → Instalar FiscoIA Brasil</strong>.',
        '<strong>3.</strong> Clique em <strong>"Instalar"</strong> para abrir como aplicativo independente.'
      ]
    },
    en: {
      kicker: 'INSTALLABLE APP (PWA) · iOS, iPAD, ANDROID & PC',
      title: 'Install FiscoIA Brasil on your device',
      installed: '✓ You are already running FiscoIA Brasil as an installed App.',
      iosIntro: 'On iPhone or iPad (Safari), install in 10 seconds with no App Store needed:',
      iosSteps: [
        '<strong>1.</strong> Tap the <strong>Share</strong> icon (square with upward arrow) in Safari.',
        '<strong>2.</strong> Scroll down and tap <strong>"Add to Home Screen"</strong>.',
        '<strong>3.</strong> Tap <strong>"Add"</strong> in the top-right corner. Done! FiscoIA Brasil is now on your home screen.'
      ],
      androidIntro: 'On Android (Chrome / Edge), install as a native-feel app in seconds:',
      androidSteps: [
        '<strong>1.</strong> Tap the <strong>⋮</strong> menu in the top-right corner of Chrome.',
        '<strong>2.</strong> Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.',
        '<strong>3.</strong> Confirm <strong>"Install"</strong> — launches full-screen like a native app.'
      ],
      macIntro: 'On macOS Safari, add FiscoIA Brasil directly to your Dock:',
      macSteps: [
        '<strong>1.</strong> Click <strong>File</strong> in Safari’s top menu (or the Share button).',
        '<strong>2.</strong> Choose <strong>"Add to Dock..."</strong> and click <strong>Add</strong>.'
      ],
      pcIntro: 'On Windows, macOS, or Linux (Chrome / Edge), install in 1 click:',
      pcSteps: [
        '<strong>1.</strong> Click the <strong>Install icon</strong> on the right side of the address bar.',
        '<strong>2.</strong> Or open <strong>⋮ → Save and share → Install FiscoIA Brasil</strong>.',
        '<strong>3.</strong> Click <strong>"Install"</strong> to launch it as a standalone desktop app.'
      ]
    },
    es: {
      kicker: 'APP INSTALABLE (PWA) · iOS, iPAD, ANDROID Y PC',
      title: 'Instala FiscoIA Brasil en tu dispositivo',
      installed: '✓ Ya estás usando FiscoIA Brasil instalada como App.',
      iosIntro: 'En iPhone o iPad (Safari), instálala en 10 segundos sin App Store:',
      iosSteps: [
        '<strong>1.</strong> Toca el botón <strong>Compartir</strong> (cuadrado con flecha hacia arriba) en Safari.',
        '<strong>2.</strong> Desliza y toca <strong>"Añadir a pantalla de inicio"</strong>.',
        '<strong>3.</strong> Toca <strong>"Añadir"</strong> arriba a la derecha. ¡Listo! Ya tienes el ícono de FiscoIA Brasil.'
      ],
      androidIntro: 'En Android (Chrome / Edge), instálala como app nativa en segundos:',
      androidSteps: [
        '<strong>1.</strong> Toca el menú <strong>⋮</strong> arriba a la derecha del navegador.',
        '<strong>2.</strong> Toca <strong>"Instalar aplicación"</strong> o <strong>"Añadir a pantalla de inicio"</strong>.',
        '<strong>3.</strong> Confirma <strong>"Instalar"</strong> — se abre a pantalla completa sin barra del navegador.'
      ],
      macIntro: 'En Mac (Safari), agrega FiscoIA Brasil directamente al Dock:',
      macSteps: [
        '<strong>1.</strong> En la barra de Safari haz clic en <strong>Archivo</strong> (o botón Compartir).',
        '<strong>2.</strong> Elige <strong>"Añadir al Dock..."</strong> y haz clic en <strong>Añadir</strong>.'
      ],
      pcIntro: 'En PC o Mac (Chrome / Edge), instálala en 1 clic:',
      pcSteps: [
        '<strong>1.</strong> Haz clic en el ícono de <strong>Instalar</strong> a la derecha de la barra de direcciones.',
        '<strong>2.</strong> O abre el menú <strong>⋮ → Guardar y compartir → Instalar FiscoIA Brasil</strong>.',
        '<strong>3.</strong> Confirma <strong>"Instalar"</strong> para abrirla como app independiente.'
      ]
    }
  };

  function openInstallGuide() {
    const lang = getLang();
    const copy = PWA_COPY[lang] || PWA_COPY.pt;
    let modal = document.getElementById('fia-pwa-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'fia-pwa-modal';
      modal.innerHTML = `
        <div class="fia-modal-backdrop"></div>
        <div class="fia-modal-card" role="dialog" aria-modal="true" aria-label="Instalar FiscoIA Brasil">
          <div class="fia-modal-head">
            <div>
              <span class="fia-modal-kicker" id="fia-pwa-kicker"></span>
              <h3 id="fia-pwa-title"></h3>
            </div>
            <button type="button" class="fia-close-btn" id="fia-pwa-close" aria-label="Close">✕</button>
          </div>
          <div class="fia-modal-body" id="fia-pwa-body"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.querySelector('.fia-modal-backdrop').addEventListener('click', () => modal.classList.remove('open'));
      modal.querySelector('#fia-pwa-close').addEventListener('click', () => modal.classList.remove('open'));
    }

    modal.querySelector('#fia-pwa-kicker').textContent = copy.kicker;
    modal.querySelector('#fia-pwa-title').textContent = copy.title;
    const body = modal.querySelector('#fia-pwa-body');

    if (isStandalone) {
      body.innerHTML = `<p style="color:#34D399;font-weight:600">${copy.installed}</p>`;
    } else if (isIOS) {
      body.innerHTML = `<p class="fia-modal-intro">${copy.iosIntro}</p><ol class="fia-steps">${copy.iosSteps.map((s) => `<li>${s}</li>`).join('')}</ol>`;
    } else if (isAndroid) {
      body.innerHTML = `<p class="fia-modal-intro">${copy.androidIntro}</p><ol class="fia-steps">${copy.androidSteps.map((s) => `<li>${s}</li>`).join('')}</ol>`;
    } else if (isMacSafari) {
      body.innerHTML = `<p class="fia-modal-intro">${copy.macIntro}</p><ol class="fia-steps">${copy.macSteps.map((s) => `<li>${s}</li>`).join('')}</ol>`;
    } else {
      body.innerHTML = `<p class="fia-modal-intro">${copy.pcIntro}</p><ol class="fia-steps">${copy.pcSteps.map((s) => `<li>${s}</li>`).join('')}</ol>`;
    }
    modal.classList.add('open');
  }

  window.FiscoPWA = {
    install: async function () {
      const promptEv = deferredPrompt || window.__fiscoDeferredPrompt;
      if (promptEv) {
        try {
          promptEv.prompt();
          const choice = await promptEv.userChoice;
          deferredPrompt = null;
          window.__fiscoDeferredPrompt = null;
          if (choice && choice.outcome === 'accepted') return;
        } catch (_) {}
      }
      openInstallGuide();
    },
    isStandalone: () => isStandalone
  };

  const style = document.createElement('style');
  style.textContent = `
    #preTrialChatbot{display:none!important;visibility:hidden!important;pointer-events:none!important}
    #fia-bot-launcher{
      position:fixed;right:20px;bottom:22px;z-index:10050;
      display:inline-flex;align-items:center;gap:9px;
      padding:11px 16px;border-radius:999px;cursor:pointer;
      background:linear-gradient(135deg,#10B981,#059669);
      color:#03150E;font-family:Inter,system-ui,sans-serif;font-size:13.5px;font-weight:700;
      border:1px solid rgba(255,255,255,.28);
      box-shadow:0 14px 34px rgba(16,185,129,.38),0 4px 12px rgba(0,0,0,.4);
      transition:transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s ease;
    }
    #fia-bot-launcher:hover{transform:translateY(-2px) scale(1.02);box-shadow:0 18px 40px rgba(16,185,129,.48),0 6px 16px rgba(0,0,0,.45)}
    #fia-bot-launcher .fia-dot{width:8px;height:8px;border-radius:50%;background:#03150E;box-shadow:0 0 0 3px rgba(3,21,14,.22)}
    #fia-bot-panel{
      position:fixed;right:20px;bottom:80px;z-index:10060;
      width:376px;max-width:calc(100vw - 24px);height:520px;max-height:calc(100dvh - 110px);
      background:rgba(10,16,29,.97);border:1px solid rgba(52,211,153,.32);border-radius:20px;
      box-shadow:0 28px 70px rgba(0,0,0,.68);display:flex;flex-direction:column;overflow:hidden;
      font-family:Inter,system-ui,sans-serif;color:#EAF0F8;
      opacity:0;visibility:hidden;transform:translateY(16px) scale(.97);
      transition:opacity .22s ease,transform .24s cubic-bezier(.2,.8,.2,1),visibility .22s;
    }
    #fia-bot-panel.open{opacity:1;visibility:visible;transform:translateY(0) scale(1)}
    .fia-bot-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;background:linear-gradient(135deg,#0D192E,#0B2420);border-bottom:1px solid rgba(148,163,184,.16)}
    .fia-bot-title{display:flex;align-items:center;gap:10px}
    .fia-bot-av{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:linear-gradient(135deg,#10B981,#2563EB);color:#fff;font-weight:800;font-size:13px}
    .fia-bot-title strong{display:block;font-size:13.5px;color:#fff;line-height:1.2}
    .fia-bot-title small{display:block;font-size:11px;color:#34D399}
    .fia-close-btn{width:30px;height:30px;border-radius:8px;border:1px solid rgba(148,163,184,.18);background:rgba(255,255,255,.05);color:#CBD5E1;cursor:pointer;font-size:14px;display:grid;place-items:center}
    .fia-close-btn:hover{background:rgba(255,255,255,.12);color:#fff}
    .fia-bot-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
    .fia-msg{max-width:88%;padding:10px 13px;border-radius:14px;font-size:13px;line-height:1.55;white-space:pre-wrap;word-wrap:break-word}
    .fia-msg.bot{align-self:flex-start;background:#131E33;border:1px solid rgba(148,163,184,.15);color:#E2E8F0;border-bottom-left-radius:4px}
    .fia-msg.user{align-self:flex-end;background:linear-gradient(135deg,#10B981,#059669);color:#03150E;font-weight:600;border-bottom-right-radius:4px}
    .fia-msg.typing{color:#94A3B8;font-style:italic}
    .fia-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px}
    .fia-chip{background:rgba(255,255,255,.04);border:1px solid rgba(148,163,184,.2);color:#CBD5E1;font-size:11.5px;font-weight:500;padding:6px 10px;border-radius:999px;cursor:pointer;transition:all .18s ease;text-align:left}
    .fia-chip:hover{background:rgba(16,185,129,.16);border-color:rgba(52,211,153,.45);color:#fff}
    .fia-bot-form{display:flex;gap:8px;padding:11px 12px;border-top:1px solid rgba(148,163,184,.14);background:rgba(7,12,23,.9)}
    .fia-bot-form input{flex:1;min-width:0;background:#111B2E;border:1px solid rgba(148,163,184,.22);border-radius:10px;padding:10px 12px;color:#fff;font-size:13px;outline:none}
    .fia-bot-form input:focus{border-color:#10B981}
    .fia-bot-form button{background:#10B981;color:#03150E;border:none;border-radius:10px;padding:0 14px;font-weight:700;font-size:13px;cursor:pointer;flex-shrink:0}
    .fia-bot-form button:disabled{opacity:.55;cursor:not-allowed}
    .fia-bot-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 14px;background:#070C17;border-top:1px solid rgba(148,163,184,.1);font-size:11px;color:#64748B}
    .fia-bot-foot a,.fia-bot-foot button{color:#34D399;text-decoration:none;font-weight:600;background:none;border:none;cursor:pointer;font-size:11px}
    #fia-pwa-modal{position:fixed;inset:0;z-index:10080;display:grid;place-items:center;padding:16px;opacity:0;visibility:hidden;transition:opacity .2s ease,visibility .2s}
    #fia-pwa-modal.open{opacity:1;visibility:visible}
    .fia-modal-backdrop{position:absolute;inset:0;background:rgba(4,8,16,.76);}
    .fia-modal-card{position:relative;z-index:1;width:100%;max-width:440px;background:#0E1728;border:1px solid rgba(52,211,153,.35);border-radius:20px;padding:22px;color:#EAF0F8;font-family:Inter,system-ui,sans-serif;box-shadow:0 28px 70px rgba(0,0,0,.65)}
    .fia-modal-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px}
    .fia-modal-kicker{display:block;font-size:10.5px;font-weight:700;color:#34D399;letter-spacing:.1em;margin-bottom:4px}
    .fia-modal-head h3{font-size:18px;color:#fff;margin:0;line-height:1.25}
    .fia-modal-intro{font-size:13.5px;color:#94A3B8;margin-bottom:14px;line-height:1.55}
    .fia-steps{list-style:none;display:flex;flex-direction:column;gap:10px;padding:0;margin:0}
    .fia-steps li{background:rgba(7,12,23,.75);border:1px solid rgba(148,163,184,.14);border-radius:11px;padding:11px 13px;font-size:13px;color:#DCE6F4;line-height:1.5}
    @media(max-width:820px){
      #fia-bot-launcher{right:14px;bottom:86px;padding:10px 14px;font-size:12.5px}
      #fia-bot-panel{right:12px;left:12px;width:auto;bottom:138px;height:66dvh;max-height:480px}
    }
  `;
  document.head.appendChild(style);

  const BOT_COPY = {
    pt: {
      launcher: isAgente ? 'Soluções 24/7' : 'Assistente 24/7',
      headTitle: isAgente ? 'Soluções RFB / SPED 24/7' : 'Assistente FiscoIA Brasil',
      headSub: '● Online agora · Resposta na hora',
      placeholder: 'Digite sua dúvida fiscal ou técnica...',
      send: 'Enviar',
      installBtn: 'Instalar como App',
      humanBtn: 'Suporte humano →',
      typing: 'Escrevendo resposta...',
      welcome: isAgente
        ? 'Olá! Sou o Bot de Soluções Fiscais 24/7 do FiscoIA Brasil.\nEscolha uma dúvida rápida abaixo ou escreva sobre RFB, SPED, Simples Nacional, Reforma Tributária ou uso da plataforma.'
        : 'Olá! Sou o Assistente 24/7 do FiscoIA Brasil.\nPergunte sobre planos em reais (Pix/Cartão), teste grátis de 5 dias, leitura grátis de XML NF-e, LGPD ou integração com Domínio, Questor, Alterdata, Fortes, Conta Azul e Omie.',
      chips: isAgente
        ? ['Como funciona o Fator R (28%)?', 'O que muda na Reforma Tributária 2026?', 'XML NF-e gasta cota de IA?', 'Como instalar o FiscoIA como App?']
        : ['Quanto custa em reais e aceita Pix?', 'Como testar 5 dias grátis?', 'Funciona com Domínio, Questor e Conta Azul?', 'Como instalar como App no celular/PC?']
    },
    en: {
      launcher: isAgente ? '24/7 Solutions' : '24/7 Assistant',
      headTitle: isAgente ? 'Brazil Tax / SPED 24/7' : 'FiscoIA Brasil Assistant',
      headSub: '● Online now · Instant answer',
      placeholder: 'Type your Brazil tax or product question...',
      send: 'Send',
      installBtn: 'Install as App',
      humanBtn: 'Human support →',
      typing: 'Writing answer...',
      welcome: isAgente
        ? 'Hello! I am FiscoIA Brasil’s 24/7 Tax Solutions Bot.\nPick a quick topic below or ask about RFB, SPED, Simples Nacional, Fator R, IBS/CBS Tax Reform, or ERP exports.'
        : 'Hello! I am FiscoIA Brasil’s 24/7 Assistant.\nAsk me about BRL plans (Pix/Card), 5-day free trial, zero-quota local NF-e XML parsing, LGPD privacy, or Domínio/Questor/Alterdata/Conta Azul exports.',
      chips: isAgente
        ? ['How does Fator R (28%) work?', 'What changes in 2026 Tax Reform (IBS/CBS)?', 'Does NF-e XML use AI quota?', 'How do I install FiscoIA as an App?']
        : ['What are the plans in BRL?', 'How do I start the 5-day free trial?', 'Does it export to Domínio, Questor & Conta Azul?', 'How do I install the App on iOS/Android/PC?']
    },
    es: {
      launcher: isAgente ? 'Soluciones 24/7' : 'Asistente 24/7',
      headTitle: isAgente ? 'Soluciones RFB / SPED 24/7' : 'Asistente FiscoIA Brasil',
      headSub: '● En línea ahora · Respuesta al instante',
      placeholder: 'Escribe tu duda fiscal de Brasil o técnica...',
      send: 'Enviar',
      installBtn: 'Instalar como App',
      humanBtn: 'Soporte humano →',
      typing: 'Escribiendo respuesta...',
      welcome: isAgente
        ? '¡Hola! Soy el Bot de Soluciones Fiscales 24/7 de FiscoIA Brasil.\nElige una consulta abajo o pregunta sobre RFB, SPED, Simples Nacional, Fator R, Reforma Tributaria IBS/CBS o exportadores.'
        : '¡Hola! Soy el Asistente 24/7 de FiscoIA Brasil.\nPregúntame sobre planes en reales (Pix/Tarjeta), prueba gratis de 5 días, lectura local gratis de XML NF-e, LGPD o integración con Domínio, Questor, Alterdata y Conta Azul.',
      chips: isAgente
        ? ['¿Cómo funciona el Fator R (28%)?', '¿Qué cambia en la Reforma Tributaria 2026?', '¿Los XML NF-e gastan cupo IA?', '¿Cómo instalo FiscoIA como App?']
        : ['¿Cuánto cuesta en reales (BRL)?', '¿Cómo pruebo 5 días gratis?', '¿Exporta a Domínio, Questor y Conta Azul?', '¿Cómo instalo la App en iOS/Android/PC?']
    }
  };

  const launcher = document.createElement('button');
  launcher.id = 'fia-bot-launcher';
  launcher.type = 'button';

  const panel = document.createElement('div');
  panel.id = 'fia-bot-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Bot 24/7 FiscoIA Brasil');
  panel.innerHTML = `
    <div class="fia-bot-head">
      <div class="fia-bot-title">
        <div class="fia-bot-av">BR</div>
        <div>
          <strong id="fia-head-title"></strong>
          <small id="fia-head-sub"></small>
        </div>
      </div>
      <button type="button" class="fia-close-btn" id="fia-bot-close" aria-label="Close">✕</button>
    </div>
    <div class="fia-bot-msgs" id="fia-bot-msgs"></div>
    <div class="fia-chips" id="fia-bot-chips"></div>
    <form class="fia-bot-form" id="fia-bot-form">
      <input type="text" id="fia-bot-input" maxlength="600" autocomplete="off">
      <button type="submit" id="fia-bot-send"></button>
    </form>
    <div class="fia-bot-foot">
      <button type="button" id="fia-bot-pwa-btn" style="display:inline-flex;align-items:center;gap:5px;"><svg style="width:14px;height:14px;stroke:currentColor;stroke-width:1.9;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;" viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="3" fill="currentColor" fill-opacity="0.16"/><path d="M12 7v7m0 0-3-3m3 3 3-3M9 18h6"/></svg><span id="fia-bot-pwa-label"></span></button>
      <a href="${WA_LINK}" target="_blank" rel="noopener" id="fia-bot-human"></a>
    </div>
  `;

  document.body.appendChild(launcher);
  document.body.appendChild(panel);

  const msgsEl = panel.querySelector('#fia-bot-msgs');
  const chipsEl = panel.querySelector('#fia-bot-chips');
  const formEl = panel.querySelector('#fia-bot-form');
  const inputEl = panel.querySelector('#fia-bot-input');
  const sendBtn = panel.querySelector('#fia-bot-send');
  const history = [];

  function formatSafeBotText(raw) {
    const esc = String(raw || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    return esc
      .replace(/^#{1,3}\s+(.+)$/gm, '<strong style="color:#34D399">$1</strong>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#fff">$1</strong>');
  }

  function addMsg(role, text, extraClass) {
    const div = document.createElement('div');
    div.className = 'fia-msg ' + role + (extraClass ? ' ' + extraClass : '');
    if (role === 'bot' && !extraClass) div.innerHTML = formatSafeBotText(text);
    else div.textContent = text;
    msgsEl.appendChild(div);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return div;
  }

  function applyBotLang() {
    const c = BOT_COPY[getLang()] || BOT_COPY.pt;
    launcher.innerHTML = `<span class="fia-dot"></span><span>${c.launcher}</span>`;
    panel.querySelector('#fia-head-title').textContent = c.headTitle;
    panel.querySelector('#fia-head-sub').textContent = c.headSub;
    inputEl.placeholder = c.placeholder;
    sendBtn.textContent = c.send;
    panel.querySelector('#fia-bot-pwa-label').textContent = c.installBtn;
    panel.querySelector('#fia-bot-human').textContent = c.humanBtn;

    if (history.length === 0) {
      msgsEl.innerHTML = '';
      addMsg('bot', c.welcome);
      chipsEl.innerHTML = '';
      chipsEl.style.display = 'flex';
      c.chips.forEach((label) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'fia-chip';
        b.textContent = label;
        b.addEventListener('click', () => sendQuestion(label));
        chipsEl.appendChild(b);
      });
    }
  }

  applyBotLang();
  window.addEventListener('fiscoia:langchange', applyBotLang);

  function localFallback(q) {
    const s = q.toLowerCase();
    const lang = getLang();
    if (s.includes('app') || s.includes('instala') || s.includes('install')) {
      window.FiscoPWA.install();
      return lang === 'en'
        ? 'I just opened the App installation guide for your device (iOS, iPad, Android, or PC).'
        : lang === 'es'
          ? 'Acabo de abrir la guía de instalación de la App para tu dispositivo (iOS, iPad, Android o PC).'
          : 'Abri o guia de instalação do App para o seu dispositivo (iOS, iPad, Android ou PC).';
    }
    return lang === 'en'
      ? 'Free 5-day trial (50 AI queries + unlimited local XML). Monthly R$ 197 · Quarterly R$ 447 (3 months). WhatsApp: +54 9 3435 344597.'
      : lang === 'es'
        ? 'Prueba gratis 5 días (50 consultas IA + XML local ilimitado). Mensual R$ 197 · Trimestral R$ 447 (3 meses). WhatsApp: +54 9 3435 344597.'
        : 'Teste grátis 5 dias (50 consultas IA + XML local ilimitado). Mensal R$ 197 · Trimestral R$ 447 (3 meses). WhatsApp: +54 9 3435 344597.';
  }

  async function sendQuestion(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    if (chipsEl) chipsEl.style.display = 'none';
    addMsg('user', clean);
    inputEl.value = '';
    inputEl.disabled = true;
    sendBtn.disabled = true;
    const c = BOT_COPY[getLang()] || BOT_COPY.pt;
    const typingEl = addMsg('bot', c.typing, 'typing');

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 22000);
      const res = await fetch(BOT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mensaje: clean, contexto, idioma: getLang(), historial: history.slice(-6) }),
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      typingEl.remove();
      if (res.ok && data && data.ok && data.respuesta) {
        addMsg('bot', data.respuesta);
        history.push({ role: 'user', content: clean }, { role: 'assistant', content: data.respuesta });
      } else {
        addMsg('bot', (data && data.error) ? data.error : localFallback(clean));
      }
    } catch (_) {
      typingEl.remove();
      addMsg('bot', localFallback(clean));
    } finally {
      inputEl.disabled = false;
      sendBtn.disabled = false;
      inputEl.focus();
    }
  }

  launcher.addEventListener('click', () => {
    const open = panel.classList.toggle('open');
    if (open) setTimeout(() => inputEl.focus(), 180);
  });
  panel.querySelector('#fia-bot-close').addEventListener('click', () => panel.classList.remove('open'));
  panel.querySelector('#fia-bot-pwa-btn').addEventListener('click', () => window.FiscoPWA.install());
  formEl.addEventListener('submit', (e) => { e.preventDefault(); sendQuestion(inputEl.value); });
})();
