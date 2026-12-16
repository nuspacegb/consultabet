/* ==========================================================================
   Nu · Consulta — clima festivo (Natal e Ano Novo)
   --------------------------------------------------------------------------
   Um arquivo só, independente do resto do site. Para ligar numa página, basta
   colocar, antes do fecha-body, uma tag script com src="festivo.js" e defer.
   Para tirar de vez, apague essa tag. Nada mais precisa ser mexido.

   O que ele faz (só entre PERIODO.inicio e PERIODO.fim, todo ano):
     - gorro de Papai Noel em cima da logo (em todos os temas);
     - neve caindo e um Papai Noel no canto que entrega um presente ao clicar
       (o "clima festivo", com um botão pequeno para desativar);
     - um botão no topo para ligar o "tema festivo" (paleta de Natal).

   Fora do período o script não faz nada. Para testar fora de época, abra a
   página com  ?festivo=1  no final do endereço.

   Tudo é lembrado no navegador (localStorage), dentro de try/catch: se o
   navegador bloquear o armazenamento, o site funciona igual, só não lembra.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- quando aparece (mês, dia) ---------- */
  var PERIODO = { inicio: [12, 1], fim: [1, 6] };

  var C_TEMA = 'consulta:festivo-tema';   // '1' = tema festivo ligado
  var C_CLIMA = 'consulta:festivo-clima'; // 'off' = neve e Noel desligados
  var C_DICA = 'consulta:festivo-dica';   // '1' = já clicou no tema festivo (some o bilhete)

  function noPeriodo() {
    if (/[?&]festivo=1\b/.test(location.search)) return true;
    var d = new Date(), v = (d.getMonth() + 1) * 100 + d.getDate();
    var ini = PERIODO.inicio[0] * 100 + PERIODO.inicio[1];
    var fim = PERIODO.fim[0] * 100 + PERIODO.fim[1];
    return ini <= fim ? (v >= ini && v <= fim) : (v >= ini || v <= fim);
  }
  if (!noPeriodo()) return;

  function ler(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }
  function gravar(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (_) {} }

  var reduzir = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raiz = document.documentElement;

  /* ---------- desenhos (SVG) ---------- */
  var GORRO_PATHS =
    '<path d="M5 25C6 11 15 4 25 5c7 1 11 5 13 11l-2 9z" fill="#D7263D"/>' +
    '<path d="M9 22C10 13 16 8 24 8c-6 3-9 8-9 14z" fill="#F0525F" opacity=".55"/>' +
    '<rect x="3" y="22" width="35" height="7.500" rx="3.750" fill="#fff" stroke="rgba(0,0,0,.12)" stroke-width=".8"/>' +
    '<circle cx="38" cy="16" r="3.800" fill="#fff" stroke="rgba(0,0,0,.12)" stroke-width=".8"/>';

  var SVG_GORRO = '<svg viewBox="0 0 42 32" aria-hidden="true" focusable="false">' + GORRO_PATHS + '</svg>';

  var SVG_NOEL =
    '<svg viewBox="0 0 100 120" aria-hidden="true" focusable="false">' +
      /* corpo */
      '<path d="M16 120C16 84 30 64 50 64s34 20 34 56z" fill="#D7263D"/>' +
      '<path d="M22 120C22 90 32 72 46 67c-8 8-12 28-12 53z" fill="#F0525F" opacity=".35"/>' +
      '<rect x="45" y="66" width="10" height="54" fill="#fff"/>' +
      '<rect x="14" y="112" width="72" height="8" rx="3" fill="#fff"/>' +
      '<circle cx="50" cy="86" r="2.600" fill="#2b2b2b"/><circle cx="50" cy="100" r="2.600" fill="#2b2b2b"/>' +
      /* braço acenando */
      '<g class="fx-braco">' +
        '<path d="M26 84C14 79 8 69 9 57" stroke="#D7263D" stroke-width="12" stroke-linecap="round" fill="none"/>' +
        '<path d="M9 62l0-4" stroke="#fff" stroke-width="13" stroke-linecap="round"/>' +
        '<circle cx="9" cy="50" r="6.500" fill="#fff" stroke="rgba(0,0,0,.1)"/>' +
      '</g>' +
      /* braço com o presente */
      '<path d="M74 84c8 4 12 8 12 8" stroke="#D7263D" stroke-width="12" stroke-linecap="round" fill="none"/>' +
      '<g transform="translate(76 86)"><rect width="16" height="14" rx="2" fill="#2E9E5B"/><rect x="6.500" width="3" height="14" fill="#F6C945"/><rect y="5.500" width="16" height="3" fill="#F6C945"/></g>' +
      '<circle cx="86" cy="90" r="5" fill="#fff"/>' +
      /* cabeça */
      '<circle cx="50" cy="46" r="18" fill="#F6CFA8"/>' +
      '<circle cx="38" cy="49" r="3.200" fill="#F29A8A" opacity=".5"/><circle cx="62" cy="49" r="3.200" fill="#F29A8A" opacity=".5"/>' +
      '<path d="M31 44C29 64 40 75 50 75s21-11 19-31c-5 8-13 10-19 10s-14-2-19-10z" fill="#fff" stroke="rgba(0,0,0,.08)"/>' +
      '<ellipse cx="43.500" cy="52" rx="6.500" ry="3.600" fill="#fff" stroke="rgba(0,0,0,.08)"/>' +
      '<ellipse cx="56.500" cy="52" rx="6.500" ry="3.600" fill="#fff" stroke="rgba(0,0,0,.08)"/>' +
      '<circle cx="50" cy="48" r="3.300" fill="#EBA383"/>' +
      '<path d="M46.500 59q3.500 3 7 0" stroke="#B5483D" stroke-width="1.600" fill="none" stroke-linecap="round"/>' +
      '<circle cx="43" cy="41" r="1.800" fill="#2b2b2b"/><circle cx="57" cy="41" r="1.800" fill="#2b2b2b"/>' +
      '<path d="M39 36q4-3 8-.5M53 35.500q4-2.500 8.500.5" stroke="#fff" stroke-width="2.400" fill="none" stroke-linecap="round"/>' +
      /* gorro */
      '<g transform="translate(28.500 3) scale(1.050)">' + GORRO_PATHS + '</g>' +
    '</svg>';

  var SVG_PRESENTE =
    '<svg viewBox="0 0 60 64" aria-hidden="true" focusable="false">' +
      '<rect x="8" y="28" width="44" height="32" rx="3" fill="#D7263D"/>' +
      '<rect x="26" y="28" width="8" height="32" fill="#F6C945"/>' +
      '<g class="fx-tampa">' +
        '<rect x="4" y="17" width="52" height="12" rx="3" fill="#B71C32"/>' +
        '<rect x="26" y="17" width="8" height="12" fill="#F6C945"/>' +
        '<path d="M30 17C22 6 11 10 16 17z" fill="#F6C945"/><path d="M30 17c8-11 19-7 14 0z" fill="#F6C945"/>' +
      '</g>' +
    '</svg>';

  var SVG_ARVORE =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 3l-4.500 6h2.500L6 14h3l-4 5h14l-4-5h3l-4-5h2.500z"/><path d="M12 19v2.500"/></svg>';

  /* ---------- CSS ---------- */
  var css =
  /* tema festivo: verde-floresta, vermelho e dourado. "html:root" ganha do tema claro. */
  'html:root[data-festivo="1"]{' +
    '--bg:#0B1812;--bg-elev:#10221A;--surface:#132A20;--surface-hover:#1A372A;' +
    '--line:rgba(246,201,69,.18);--line-strong:rgba(246,201,69,.42);' +
    '--text:#F6F1E7;--text-muted:#B9CBBE;--text-dim:#86A08F;' +
    '--roxo:#FF6B5E;--roxo-neon:#FF4D4D;--roxo-fundo:rgba(255,107,94,.12);--roxo-claro:#FF9A8F;' +
    '--ok:#5EE0A0;--ok-fundo:rgba(94,224,160,.12);--alerta:#F6C945;--alerta-fundo:rgba(246,201,69,.12);' +
    '--erro:#FF8A80;--erro-fundo:rgba(255,138,128,.12);' +
    '--topo-fundo:rgba(11,24,18,.85);--modal-fundo:rgba(4,10,7,.82);--linha-tabela:rgba(255,255,255,.05);' +
    '--sombra-flutua:0 6px 20px rgba(0,0,0,.55);--sombra:0 8px 24px rgba(0,0,0,.5);' +
    '--titulo-cor:#FFF4E2;--titulo-brilho:0 0 24px rgba(255,90,70,.45);--etiqueta-cor:#FFE2B8;' +
    '--texto-erro:#FFE0DC;--texto-alerta:#FFF0C4;--contraste:#FFFFFF;--on-roxo:#fff;' +
    '--brilho-topo:rgba(255,77,77,.20);--brilho-cursor:rgba(246,201,69,.20);}' +

  /* gorro na logo */
  '.fx-gorro{position:absolute;left:-7px;top:-13px;width:24px;height:18px;pointer-events:none;transform:rotate(-14deg);' +
    'filter:drop-shadow(0 1px 1px rgba(0,0,0,.35));z-index:2}' +
  '.fx-gorro svg{width:100%;height:100%;display:block}' +
  '.marca{position:relative}' +
  '.fx-gorro-dentro{padding-left:2px}' +

  /* botão do tema festivo */
  '.fx-btn-tema{display:flex;align-items:center;justify-content:center;width:32px;height:32px;background:transparent;' +
    'border:1px solid var(--line);border-radius:9px;color:var(--text-muted);cursor:pointer;flex:none;padding:0;transition:.15s}' +
  '.fx-btn-tema:hover{background:var(--surface-hover);color:var(--text);border-color:var(--line-strong)}' +
  '.fx-btn-tema svg{width:17px;height:17px}' +
  'html:root[data-festivo="1"] .fx-btn-tema{color:#F6C945;border-color:rgba(246,201,69,.6);background:rgba(215,38,61,.18)}' +

  /* bilhete em letra de mão embaixo do botão do tema festivo */
  '.fx-env{position:relative;display:flex;flex:none}' +
  '.fx-bilhete{position:absolute;top:calc(100% + 5px);right:-2px;z-index:60;display:flex;align-items:flex-start;gap:3px;' +
    'flex-direction:row-reverse;white-space:nowrap;pointer-events:none;color:var(--alerta);transform:rotate(-3deg);' +
    'transform-origin:100% 0;animation:fx-bilhete 2.6s ease-in-out infinite}' +
  '.fx-bilhete svg{width:30px;height:23px;margin-top:2px;flex:none;transform:scaleX(-1) rotate(-8deg)}' +
  '.fx-bilhete span{font:600 19px/1.05 "Caveat","Segoe Script","Bradley Hand","Comic Sans MS",cursive;text-align:right;' +
    'text-shadow:0 1px 6px rgba(0,0,0,.45)}' +
  '@keyframes fx-bilhete{0%,100%{transform:rotate(-3deg) translateY(0)}50%{transform:rotate(-3deg) translateY(3px)}}' +
  '@media (prefers-reduced-motion:reduce){.fx-bilhete{animation:none}}' +

  '.fx-btn-musica[aria-pressed="true"]{color:#F6C945;border-color:rgba(246,201,69,.6);background:rgba(215,38,61,.18)}' +

  /* luzinhas do tema festivo */
  '.fx-luzes{position:fixed;left:0;right:0;top:0;height:11px;z-index:9991;pointer-events:none;display:none;' +
    'background-image:radial-gradient(circle at 10px 6px,#FF4D4D 3.200px,transparent 4.200px),' +
    'radial-gradient(circle at 50px 8px,#F6C945 3.200px,transparent 4.200px),' +
    'radial-gradient(circle at 90px 6px,#5EE0A0 3.200px,transparent 4.200px),' +
    'radial-gradient(circle at 130px 8px,#6FB7FF 3.200px,transparent 4.200px);' +
    'background-size:160px 11px;background-repeat:repeat-x;filter:drop-shadow(0 0 4px rgba(255,255,255,.35));' +
    'animation:fx-pisca 2.4s ease-in-out infinite alternate}' +
  'html:root[data-festivo="1"] .fx-luzes{display:block}' +
  '@keyframes fx-pisca{from{opacity:.55}to{opacity:1}}' +

  /* neve */
  '.fx-neve{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9990}' +

  /* Papai Noel */
  '.fx-noel{position:fixed;right:10px;bottom:0;width:88px;padding:0;border:0;background:none;cursor:pointer;z-index:9995;' +
    'transform-origin:50% 100%;filter:drop-shadow(0 4px 8px rgba(0,0,0,.35));-webkit-tap-highlight-color:transparent;' +
    'animation:fx-entra .7s cubic-bezier(.2,.9,.3,1.2) both,fx-balanco 3.8s ease-in-out 1s infinite}' +
  '.fx-noel:focus-visible{outline:2px solid var(--alerta);outline-offset:2px;border-radius:12px}' +
  '.fx-noel svg{width:100%;height:auto;display:block}' +
  '.fx-noel.fx-dica::after{content:"";position:absolute;inset:6px 4px auto 4px;height:70%;border-radius:50%;' +
    'box-shadow:0 0 0 0 rgba(246,201,69,.55);animation:fx-onda 1.6s ease-out 1.5s 3}' +
  '.fx-braco{transform-origin:26px 84px;animation:fx-acena 1.8s ease-in-out infinite}' +
  '@keyframes fx-entra{from{transform:translateY(105%)}to{transform:none}}' +
  '@keyframes fx-balanco{0%,100%{transform:rotate(-1.500deg)}50%{transform:rotate(1.500deg)}}' +
  '@keyframes fx-acena{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(14deg)}}' +
  '@keyframes fx-onda{to{box-shadow:0 0 0 22px rgba(246,201,69,0)}}' +

  /* presente que cai */
  '.fx-presente{position:fixed;right:112px;bottom:8px;width:60px;z-index:9996;pointer-events:none;' +
    'animation:fx-cai .95s cubic-bezier(.3,.1,.4,1) both}' +
  '.fx-presente svg{width:100%;height:auto;display:block;overflow:visible;filter:drop-shadow(0 4px 6px rgba(0,0,0,.4))}' +
  '.fx-tampa{transform-origin:6px 28px;transition:transform .45s cubic-bezier(.3,1.5,.5,1)}' +
  '.fx-presente.fx-aberto .fx-tampa{transform:translate(-4px,-22px) rotate(-28deg)}' +
  '@keyframes fx-cai{0%{transform:translate(78px,-52px) scale(.3) rotate(40deg);opacity:0}' +
    '15%{opacity:1}65%{transform:translate(0,0) scale(1) rotate(-6deg)}' +
    '80%{transform:translate(0,-16px) rotate(3deg)}92%{transform:translate(0,0) rotate(0)}' +
    '100%{transform:translate(0,0)}}' +
  '.fx-presente.fx-some{transition:opacity .5s,transform .5s;opacity:0;transform:translateY(20px)}' +

  /* balão da mensagem */
  '.fx-balao{position:fixed;right:84px;bottom:92px;max-width:min(270px,calc(100vw - 96px));z-index:9997;padding:14px 16px 13px;' +
    'background:var(--surface);color:var(--text);border:1px solid var(--alerta);border-radius:14px;' +
    'box-shadow:0 10px 30px rgba(0,0,0,.4),0 0 0 3px rgba(246,201,69,.12);font:500 14px/1.45 var(--fonte-texto,system-ui,sans-serif);' +
    'cursor:pointer;animation:fx-pop .4s cubic-bezier(.2,1.4,.4,1) both;transform-origin:92% 100%}' +
  '.fx-balao b{display:block;font:700 17px/1.2 var(--fonte-titulo,system-ui,sans-serif);letter-spacing:.03em;color:var(--alerta);margin-bottom:4px}' +
  '.fx-balao small{display:block;margin-top:7px;font-size:11px;color:var(--text-dim)}' +
  '.fx-balao::after{content:"";position:absolute;right:26px;bottom:-8px;width:14px;height:14px;background:var(--surface);' +
    'border-right:1px solid var(--alerta);border-bottom:1px solid var(--alerta);transform:rotate(45deg)}' +
  '.fx-balao.fx-some{transition:opacity .3s;opacity:0}' +
  '@keyframes fx-pop{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}' +

  /* confete */
  '.fx-confete{position:fixed;width:7px;height:11px;border-radius:2px;z-index:9996;pointer-events:none;' +
    'animation:fx-confete var(--t,1.4s) cubic-bezier(.2,.7,.4,1) forwards}' +
  '@keyframes fx-confete{0%{transform:translate(0,0) rotate(0);opacity:1}' +
    '70%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--rot));opacity:0}}' +

  /* botão pequeno para desativar o clima */
  '.fx-clima{position:fixed;left:10px;bottom:10px;z-index:9995;display:flex;align-items:center;gap:6px;height:28px;padding:0 11px;' +
    'font:500 11.500px/1 var(--fonte-texto,system-ui,sans-serif);color:var(--text-muted);background:var(--surface);' +
    'border:1px solid var(--line);border-radius:999px;cursor:pointer;opacity:.82;transition:.15s}' +
  '.fx-clima:hover{opacity:1;color:var(--text);border-color:var(--line-strong)}' +
  '.fx-clima svg{width:13px;height:13px}' +
  '@media (max-width:560px){.fx-noel{width:66px;right:6px}.fx-presente{right:80px;width:48px}' +
    '.fx-balao{right:62px;bottom:78px}.fx-clima{height:26px;font-size:11px}}' +
  '@media (prefers-reduced-motion:reduce){.fx-noel,.fx-braco,.fx-luzes,.fx-presente,.fx-balao{animation:none!important}' +
    '.fx-noel.fx-dica::after{display:none}}';

  function injetarCss() {
    var s = document.createElement('style');
    s.id = 'festivo-css';
    s.textContent = css;
    document.head.appendChild(s);
    /* fonte de letra de mão só para o bilhete (se não carregar, usa uma cursiva do sistema) */
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@600&display=swap';
    document.head.appendChild(l);
  }

  /* ---------- gorro na logo ---------- */
  function gorro() {
    var marca = document.querySelector('.marca');
    if (!marca || marca.querySelector('.fx-gorro')) return;
    var g = document.createElement('span');
    g.className = 'fx-gorro';
    g.innerHTML = SVG_GORRO;
    marca.insertBefore(g, marca.firstChild);
  }

  /* ---------- tema festivo ---------- */
  var btnTemaFestivo = null;
  function festivoLigado() { return raiz.getAttribute('data-festivo') === '1'; }
  function aplicarFestivo(on) {
    if (on) raiz.setAttribute('data-festivo', '1'); else raiz.removeAttribute('data-festivo');
    if (btnTemaFestivo) {
      btnTemaFestivo.setAttribute('aria-pressed', on ? 'true' : 'false');
      var t = on ? 'Sair do tema festivo' : 'Tema festivo';
      btnTemaFestivo.setAttribute('aria-label', t);
      btnTemaFestivo.setAttribute('title', t);
    }
    gravar(C_TEMA, on ? '1' : null);
  }

  function botaoTema() {
    var base = document.getElementById('btnTema');
    if (!base || !base.parentNode) return;
    btnTemaFestivo = document.createElement('button');
    btnTemaFestivo.type = 'button';
    btnTemaFestivo.className = 'fx-btn-tema';
    btnTemaFestivo.innerHTML = SVG_ARVORE;
    /* o botão vai dentro de um envoltório, para o bilhete ficar logo abaixo dele */
    var env = document.createElement('span');
    env.className = 'fx-env';
    base.parentNode.insertBefore(env, base);
    env.appendChild(btnTemaFestivo);
    if (ler(C_DICA) !== '1') {
      var bilhete = document.createElement('span');
      bilhete.className = 'fx-bilhete';
      bilhete.setAttribute('aria-hidden', 'true');
      bilhete.innerHTML =
        '<svg viewBox="0 0 40 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M6 28C8 18 18 12 31 5"/><path d="M22 4l9 1-3 9"/></svg>' +
        '<span>clique aqui e ilumine<br>seu fim de ano!</span>';
      env.appendChild(bilhete);
    }
    btnTemaFestivo.addEventListener('click', function () {
      aplicarFestivo(!festivoLigado());
      gravar(C_DICA, '1');
      var b = env.querySelector('.fx-bilhete');
      if (b) b.parentNode.removeChild(b);
    });
    /* No tema festivo, o botão claro/escuro só sai do festivo e volta ao tema de antes. */
    base.addEventListener('click', function (ev) {
      if (festivoLigado()) { ev.stopImmediatePropagation(); aplicarFestivo(false); }
    }, true);
    aplicarFestivo(ler(C_TEMA) === '1');
    var luzes = document.createElement('div');
    luzes.className = 'fx-luzes';
    luzes.setAttribute('aria-hidden', 'true');
    document.body.appendChild(luzes);
  }

  /* ---------- neve ---------- */
  var neve = { cv: null, ctx: null, flocos: [], raf: 0, w: 0, h: 0, ativa: false };

  function corNeve() {
    var claro = raiz.getAttribute('data-tema') === 'claro' && !festivoLigado();
    return claro ? '140,165,205' : '255,255,255';
  }
  function novoFloco(inicio) {
    var r = 1 + Math.random() * 2.600;
    return { x: Math.random() * neve.w, y: inicio ? Math.random() * neve.h : -8, r: r,
             vy: 0.45 + r * 0.38 + Math.random() * 0.3, fase: Math.random() * 6.280,
             vf: 0.008 + Math.random() * 0.012, amp: 0.3 + Math.random() * 0.8 };
  }
  function medirNeve() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    neve.w = window.innerWidth; neve.h = window.innerHeight;
    neve.cv.width = neve.w * dpr; neve.cv.height = neve.h * dpr;
    neve.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var alvo = neve.w < 560 ? 32 : 70;
    while (neve.flocos.length < alvo) neve.flocos.push(novoFloco(true));
    neve.flocos.length = alvo;
  }
  function quadroNeve() {
    if (!neve.ativa) return;
    var c = neve.ctx, cor = corNeve(), claro = cor !== '255,255,255';
    c.clearRect(0, 0, neve.w, neve.h);
    for (var i = 0; i < neve.flocos.length; i++) {
      var f = neve.flocos[i];
      f.fase += f.vf; f.y += f.vy; f.x += Math.sin(f.fase) * f.amp;
      if (f.y > neve.h + 8) neve.flocos[i] = f = novoFloco(false);
      c.beginPath(); c.arc(f.x, f.y, f.r, 0, 6.2832);
      if (claro) {
        /* no tema claro: floco branco com contorno azul-acinzentado, para aparecer no fundo branco */
        c.fillStyle = 'rgba(255,255,255,.95)'; c.fill();
        c.lineWidth = 1.2; c.strokeStyle = 'rgba(95,130,185,.85)'; c.stroke();
      } else {
        c.fillStyle = 'rgba(' + cor + ',' + (0.55 + f.r * 0.12).toFixed(2) + ')';
        c.fill();
      }
    }
    neve.raf = requestAnimationFrame(quadroNeve);
  }
  function ligarNeve() {
    if (reduzir) return; /* quem pediu menos movimento não recebe neve animada */
    if (!neve.cv) {
      neve.cv = document.createElement('canvas');
      neve.cv.className = 'fx-neve';
      neve.cv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(neve.cv);
      neve.ctx = neve.cv.getContext('2d');
      window.addEventListener('resize', function () { if (neve.ativa) medirNeve(); });
    }
    neve.cv.style.display = 'block';
    medirNeve();
    if (!neve.ativa) { neve.ativa = true; neve.raf = requestAnimationFrame(quadroNeve); }
  }
  function desligarNeve() {
    neve.ativa = false; cancelAnimationFrame(neve.raf);
    if (neve.cv) neve.cv.style.display = 'none';
  }
  document.addEventListener('visibilitychange', function () {
    if (!neve.cv || !climaLigado()) return;
    if (document.hidden) { neve.ativa = false; cancelAnimationFrame(neve.raf); }
    else if (!neve.ativa) { neve.ativa = true; neve.raf = requestAnimationFrame(quadroNeve); }
  });

  /* ---------- Papai Noel e o presente ---------- */
  var noel = null, presente = null, balao = null, tPresente = [];
  var CORES = ['#FF4D4D', '#F6C945', '#5EE0A0', '#6FB7FF', '#FFFFFF', '#FF9A8F'];

  function anoNovo() {
    var d = new Date();
    return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear();
  }
  var mensagens = function () {
    var a = anoNovo();
    return [
      ['Feliz Natal!', 'Que as festas sejam leves e que ' + a + ' traga respostas rápidas e certas.'],
      ['Boas festas!', 'Obrigado por usar o Nu · Consulta ao longo do ano. Cada consulta conta.'],
      ['Feliz Ano Novo!', 'Que ' + a + ' venha com menos alertas pendentes e mais tempo livre.']
    ];
  };
  var indiceMsg = 0;

  function limparPresente() {
    tPresente.forEach(clearTimeout); tPresente = [];
    [presente, balao].forEach(function (el) { if (el && el.parentNode) el.parentNode.removeChild(el); });
    presente = balao = null;
  }
  function confete(x, y) {
    if (reduzir) return;
    for (var i = 0; i < 34; i++) {
      var p = document.createElement('i');
      p.className = 'fx-confete';
      var ang = Math.random() * 6.280, dist = 70 + Math.random() * 130;
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.background = CORES[i % CORES.length];
      p.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      p.style.setProperty('--dy', (Math.sin(ang) * dist - 60 + 140) + 'px');
      p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      p.style.setProperty('--t', (1.1 + Math.random() * 0.9) + 's');
      document.body.appendChild(p);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2200); })(p);
    }
  }
  function fecharBalao() {
    if (!balao) return;
    balao.classList.add('fx-some');
    if (presente) presente.classList.add('fx-some');
    var b = balao, p = presente; balao = presente = null;
    setTimeout(function () { [b, p].forEach(function (el) { if (el && el.parentNode) el.parentNode.removeChild(el); }); }, 600);
  }
  function darPresente() {
    limparPresente();
    noel.classList.remove('fx-dica');
    presente = document.createElement('div');
    presente.className = 'fx-presente';
    presente.setAttribute('aria-hidden', 'true');
    presente.innerHTML = SVG_PRESENTE;
    document.body.appendChild(presente);

    var m = mensagens()[indiceMsg++ % 3];
    tPresente.push(setTimeout(function () {
      if (!presente) return;
      presente.classList.add('fx-aberto');
      var r = presente.getBoundingClientRect();
      confete(r.left + r.width / 2, r.top + 12);
      balao = document.createElement('div');
      balao.className = 'fx-balao';
      balao.setAttribute('role', 'status');
      balao.innerHTML = '<b></b><span></span><small>Toque para fechar</small>';
      balao.querySelector('b').textContent = m[0];
      balao.querySelector('span').textContent = m[1];
      balao.addEventListener('click', fecharBalao);
      document.body.appendChild(balao);
      tPresente.push(setTimeout(fecharBalao, 10000));
    }, reduzir ? 150 : 950));
  }
  function ligarNoel() {
    if (!noel) {
      noel = document.createElement('button');
      noel.type = 'button';
      noel.className = 'fx-noel fx-dica';
      noel.setAttribute('aria-label', 'Papai Noel. Clique para ganhar um presente');
      noel.setAttribute('title', 'Clique no Papai Noel');
      noel.innerHTML = SVG_NOEL;
      noel.addEventListener('click', darPresente);
      document.body.appendChild(noel);
    }
    noel.style.display = '';
  }
  function desligarNoel() {
    limparPresente();
    if (noel) noel.style.display = 'none';
  }

  /* ---------- liga/desliga do clima (neve + Noel) ---------- */
  var btnClima = null;
  function climaLigado() { return ler(C_CLIMA) !== 'off'; }
  function aplicarClima() {
    var on = climaLigado();
    if (on) { ligarNeve(); ligarNoel(); } else { desligarNeve(); desligarNoel(); }
    if (btnClima) {
      btnClima.lastChild.textContent = on ? 'Desativar clima festivo' : 'Ativar clima festivo';
      btnClima.setAttribute('aria-pressed', on ? 'false' : 'true');
    }
  }
  function botaoClima() {
    btnClima = document.createElement('button');
    btnClima.type = 'button';
    btnClima.className = 'fx-clima';
    btnClima.innerHTML = SVG_ARVORE + '<span></span>';
    btnClima.addEventListener('click', function () {
      gravar(C_CLIMA, climaLigado() ? 'off' : null);
      aplicarClima();
    });
    document.body.appendChild(btnClima);
  }

  /* ---------- música (sinos suaves, sintetizados: sem arquivo de áudio) ----------
     Melodia de domínio público ("Jingle Bells"). Começa desligada e só toca depois
     de um clique, porque os navegadores bloqueiam som automático.               */
  var mu = { ctx: null, master: null, tocando: false, iv: 0, fim: 0, btn: null };
  var SINO = [[1, 1, 2.2], [2.01, .22, 1.4], [3, .08, .8], [4.2, .05, .4]];
  var NOTAS = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
  var GRAVES = { C: 130.81, F: 174.61, G: 196.0 };
  var MEL = [
    ['E',1],['E',1],['E',2],['E',1],['E',1],['E',2],['E',1],['G',1],['C',1.5],['D',.5],['E',4],
    ['F',1],['F',1],['F',1.5],['F',.5],['F',1],['E',1],['E',1],['E',.5],['E',.5],['E',1],['D',1],['D',1],['E',1],['D',2],['G',2],
    ['E',1],['E',1],['E',2],['E',1],['E',1],['E',2],['E',1],['G',1],['C',1.5],['D',.5],['E',4],
    ['F',1],['F',1],['F',1.5],['F',.5],['F',1],['E',1],['E',1],['E',.5],['E',.5],['G',1],['G',1],['F',1],['D',1],['C',4]
  ];
  var BAIXO = ['C','C','C','C','F','C','C','G','C','C','C','C','F','C','G','C'];

  function musicaIniciar() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    mu.ctx = new AC();
    mu.master = mu.ctx.createGain();
    mu.master.gain.value = 0.22;                 /* volume baixo de propósito */
    var len = mu.ctx.sampleRate * 2.4, imp = mu.ctx.createBuffer(2, len, mu.ctx.sampleRate);
    for (var c = 0; c < 2; c++) {
      var d = imp.getChannelData(c);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    var rev = mu.ctx.createConvolver(); rev.buffer = imp;
    var seco = mu.ctx.createGain(); seco.gain.value = 0.75;
    var molhado = mu.ctx.createGain(); molhado.gain.value = 0.35;
    mu.master.connect(seco); mu.master.connect(rev); rev.connect(molhado);
    seco.connect(mu.ctx.destination); molhado.connect(mu.ctx.destination);
    return true;
  }
  function musicaNota(t, freq, dur, vel) {
    SINO.forEach(function (p) {
      var o = mu.ctx.createOscillator(), a = mu.ctx.createGain(), fim = p[2] * (0.6 + dur * 0.6);
      o.type = 'sine'; o.frequency.value = freq * p[0];
      a.gain.setValueAtTime(0.0001, t);
      a.gain.linearRampToValueAtTime(vel * p[1] * 0.5, t + 0.004);
      a.gain.exponentialRampToValueAtTime(0.0001, t + fim);
      o.connect(a); a.connect(mu.master);
      o.start(t); o.stop(t + fim + 0.1);
    });
  }
  function musicaAgendar() {
    var beat = 0.36, t = mu.ctx.currentTime + 0.15, pos = 0;
    MEL.forEach(function (m) { musicaNota(t + pos * beat, NOTAS[m[0]], m[1], 0.9); pos += m[1]; });
    BAIXO.forEach(function (b, i) {
      var t0 = t + i * 4 * beat;
      musicaNota(t0, GRAVES[b], 2, 0.55);
      musicaNota(t0 + 2 * beat, GRAVES[b] * 1.5, 1.5, 0.3);
    });
    mu.fim = t + pos * beat + 1.6;
  }
  function musicaAlternar() {
    if (!mu.ctx && !musicaIniciar()) return;
    if (!mu.tocando) {
      mu.ctx.resume();
      mu.tocando = true;
      if (mu.fim <= mu.ctx.currentTime) musicaAgendar();
      clearInterval(mu.iv);
      mu.iv = setInterval(function () { if (mu.ctx.currentTime > mu.fim - 0.4) musicaAgendar(); }, 400);
    } else {
      mu.tocando = false;
      clearInterval(mu.iv);
      mu.ctx.suspend();
    }
    if (mu.btn) {
      var t = mu.tocando ? 'Pausar música' : 'Tocar música';
      mu.btn.setAttribute('aria-pressed', mu.tocando ? 'true' : 'false');
      mu.btn.setAttribute('aria-label', t);
      mu.btn.setAttribute('title', t);
    }
  }
  function botaoMusica() {
    var env = document.querySelector('.fx-env');
    if (!env || !env.parentNode) return;
    mu.btn = document.createElement('button');
    mu.btn.type = 'button';
    mu.btn.className = 'fx-btn-tema fx-btn-musica';
    mu.btn.setAttribute('aria-label', 'Tocar música');
    mu.btn.setAttribute('title', 'Tocar música');
    mu.btn.setAttribute('aria-pressed', 'false');
    mu.btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>';
    mu.btn.addEventListener('click', musicaAlternar);
    env.parentNode.insertBefore(mu.btn, env);
  }

  /* ---------- início ---------- */
  function iniciar() {
    injetarCss();
    gorro();
    botaoTema();
    botaoMusica();
    botaoClima();
    aplicarClima();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
