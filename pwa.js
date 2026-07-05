(function () {
  var scriptSrc = document.currentScript ? document.currentScript.src : 'pwa.js';
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      var swUrl = new URL('sw.js', scriptSrc).href;
      var scopeUrl = new URL('.', scriptSrc).href;
      navigator.serviceWorker.register(swUrl, { scope: scopeUrl }).catch(function () {});
    });
  }
})();
