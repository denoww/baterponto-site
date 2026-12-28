/* Vídeo do Instagram/TikTok: baterponto.app/?v=<id> vira utm_source=video,
   utm_medium=social, utm_campaign=<id>. Fica AQUI, antes do idioma, porque este é o
   script comum às homes pt/en/es que roda antes do gtag: a 1ª medição já sai com a
   campanha, e o redirecionamento de idioma abaixo leva a URL convertida.
   utm_campaign que já veio na URL vence; id fora do padrão é ignorado. */
(function () {
  try {
    var q = new URLSearchParams(location.search), v = (q.get('v') || q.get('V') || '').toLowerCase();
    if (!/^[a-z0-9_-]{1,40}$/.test(v) || q.get('utm_campaign')) return;
    q.delete('v'); q.delete('V');
    q.set('utm_source', 'video'); q.set('utm_medium', 'social'); q.set('utm_campaign', v);
    history.replaceState(history.state, '', location.pathname + '?' + q + location.hash);
  } catch (e) {}
})();
/* Abre o site no idioma do aparelho (pt na raiz, /en/, /es/). Síncrono no head,
   ANTES do CSS e DEPOIS dos <link hreflang>: redireciona antes de pintar.
   Ordem: ?lang=xx (grava e vai pra xx) > escolha gravada, se o aparelho ainda estiver no
   mesmo idioma de quando ela foi feita (vai pra ela) > navigator.languages > en.
   Robô não redireciona (o Google renderiza em en-US).
   A escolha é gravada como "<escolha>|<idioma do aparelho naquela hora>" (bp_idioma). Trocou o
   idioma do aparelho? A escolha velha deixa de valer e o aparelho manda de novo. Valor no formato
   antigo (só "pt", de antes de 28/12/2026) é ignorado: com ele, a escolha gravada só IMPEDIA o
   redirecionamento — quem clicou EN e voltava na raiz caía em português, e quem clicou PT num
   aparelho em inglês ficava preso no português. A 404.html repete a regra: mudou uma, mude a outra.
   Vai pro caminho do hreflang (vale em localhost), mantendo ?utm e #. */
(function () {
  var S = ['pt', 'en', 'es'], K = 'bp_idioma', D = document, dev = '';
  function b(l) { l = String(l || '').slice(0, 2).toLowerCase(); return S.indexOf(l) > -1 ? l : ''; }
  try {
    var ls = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    for (var i = 0; i < ls.length && !dev; i++) dev = b(ls[i]);
  } catch (e) {}
  function grava(l) { try { if (l) localStorage.setItem(K, l + '|' + dev); } catch (e) {} }
  function gravada() {
    try {
      var p = String(localStorage.getItem(K) || '').split('|');
      if (p.length === 2 && p[1] === dev) return b(p[0]);
    } catch (e) {}
    return '';
  }
  // Escolha explícita: clique no seletor PT · EN · ES.
  try {
    D.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-idioma]');
      if (a) grava(b(a.getAttribute('data-idioma')));
    }, true);
  } catch (e) {}
  try {
    var pag = b(D.documentElement.lang) || 'pt', q = /[?&]lang=([a-z]{2})/i.exec(location.search),
      quero = q && b(q[1]);
    grava(quero);
    if (/bot|crawl|spider|slurp|google|bing|yandex|baidu|duckduck|facebookexternalhit|embedly|preview|lighthouse/i.test(navigator.userAgent)) return;
    quero = quero || gravada() || dev || 'en';
    if (quero === pag) return;
    var vai = function () {
      var al = D.querySelectorAll('link[rel="alternate"][hreflang]');
      for (var j = 0; j < al.length; j++) if (b(al[j].getAttribute('hreflang')) === quero) {
        location.replace(new URL(al[j].href, location.href).pathname + location.search + location.hash);
        return 1;
      }
    };
    // hreflang abaixo do script: tenta de novo com o head inteiro lido.
    vai() || D.addEventListener('DOMContentLoaded', vai);
  } catch (e) {}
})();
