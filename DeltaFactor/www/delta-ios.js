(function(){
  var H = window.webkit && window.webkit.messageHandlers; if (!H || !H.delta) return;
  function post(m){ H.delta.postMessage(m); }
  var blobs = {}; var oc = URL.createObjectURL.bind(URL);
  URL.createObjectURL = function(b){ var u = oc(b); try{ blobs[u]=b; }catch(e){} return u; };
  function send(blob, name){ var r = new FileReader(); r.onload = function(){ var s = String(r.result); post({t:'file', name:name||'file', mime:blob.type||'', data:s.slice(s.indexOf(',')+1)}); }; r.readAsDataURL(blob); }
  function handle(a){
    var href = a.getAttribute('href') || a.href || ''; var name = a.download; if (!name) return false;
    if (blobs[href]) { send(blobs[href], name); return true; }
    if (/^(blob:|data:)/.test(href)) { fetch(href).then(function(r){return r.blob();}).then(function(b){ send(b, name); }); return true; }
    return false;
  }
  var ck = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function(){ if (handle(this)) return; return ck.apply(this, arguments); };
  document.addEventListener('click', function(e){ var a = e.target && e.target.closest && e.target.closest('a[download]'); if (a && handle(a)) { e.preventDefault(); e.stopPropagation(); } }, true);
  window.print = function(){ post({t:'print'}); };
  try {
    Object.defineProperty(navigator, 'share', { configurable: true, value: function(d){ d = d || {}; post({t:'share', text:[d.title, d.text, d.url].filter(Boolean).join('\n')}); return Promise.resolve(); }});
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: function(d){ return !(d && d.files); }});
  } catch(e){}
})();
