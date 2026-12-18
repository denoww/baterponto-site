/* Origem do vídeo na mensagem do WhatsApp (18/12/2026).
   Quem chega por /cafe ou /tampa traz utm_campaign=cafe|tampa. A campanha fica guardada na
   sessionStorage da aba, então continua valendo se a pessoa navegar para outra página do site
   antes de clicar. Os botões wa.me ganham uma frase no fim da mensagem; sem campanha, nada muda.
   O atendimento (skill atendimento_leads, marca baterponto) lê essa frase como origem_cta. */
(function () {
  var FRASES = { cafe: 'Vim pelo vídeo da xícara.', tampa: 'Vim pelo vídeo da tampa.' };
  var CHAVE = 'bp_campanha_video';
  var camp = null;
  try {
    var daUrl = new URLSearchParams(location.search).get('utm_campaign');
    if (daUrl && FRASES[daUrl]) sessionStorage.setItem(CHAVE, daUrl);
    camp = sessionStorage.getItem(CHAVE);
  } catch (e) { /* storage bloqueado: segue sem campanha */ }
  if (!camp || !FRASES[camp]) return;
  var frase = FRASES[camp];
  function ajustar() {
    var links = document.querySelectorAll('a[href*="wa.me/"]');
    for (var i = 0; i < links.length; i++) {
      try {
        var u = new URL(links[i].href);
        var t = u.searchParams.get('text') || '';
        if (t.indexOf(frase) !== -1) continue;
        u.searchParams.set('text', (t ? t + ' ' : '') + frase);
        links[i].href = u.toString();
      } catch (e) { /* link estranho: deixa como está */ }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ajustar);
  else ajustar();
})();
