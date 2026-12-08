/* Согласие на cookies + Google Analytics 4 (Consent Mode Basic), как на rap.inozemtsev.lol.
   gtag.js не запрашивается, пока посетитель не нажал «Разрешить аналитику». */
(function () {
  'use strict';
  window.__GA_ID = 'G-C4F1NB247W'; // общий поток GA4 с inozemtsev.lol и rap.inozemtsev.lol; сайты различаются по hostname
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  window['ga-disable-' + window.__GA_ID] = true;
  function loadGoogleAnalytics() {
    window['ga-disable-' + window.__GA_ID] = false;
    if (window.__gaLoaded) return;
    window.__gaLoaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + window.__GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', window.__GA_ID);
  }
  var KEY = 'pamyat_cookie_consent', MAX_AGE = 183 * 24 * 60 * 60 * 1000;
  function readConsent() {
    try {
      var p = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!p || (p.choice !== 'granted' && p.choice !== 'denied')) return null;
      if (Date.now() - p.ts > MAX_AGE) return null;
      return p;
    } catch (e) { return null; }
  }
  function writeConsent(choice) { try { localStorage.setItem(KEY, JSON.stringify({ choice: choice, ts: Date.now() })); } catch (e) {} }
  function deleteGaCookies() {
    var host = location.hostname, domains = [host, '.' + host], parts = host.split('.');
    if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga/.test(name)) return;
      domains.forEach(function (d) { document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + d; });
      document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    });
  }
  function apply(choice) {
    if (choice === 'granted') loadGoogleAnalytics();
    else { window['ga-disable-' + window.__GA_ID] = true; deleteGaCookies(); }
  }
  // событие для аналитики, если она разрешена
  window.track = function (name, params) { if (window.__gaLoaded && !window['ga-disable-' + window.__GA_ID]) gtag('event', name, params || {}); };

  function init() {
    var banner = document.getElementById('cookieBanner');
    if (!banner) return;
    var show = function () { banner.hidden = false; document.body.classList.add('cookie-banner-open'); };
    var hide = function () { banner.hidden = true; document.body.classList.remove('cookie-banner-open'); };
    document.getElementById('cookieAccept').addEventListener('click', function () { writeConsent('granted'); apply('granted'); hide(); });
    document.getElementById('cookieDecline').addEventListener('click', function () { writeConsent('denied'); apply('denied'); hide(); });
    var settings = document.getElementById('cookieSettingsBtn');
    if (settings) settings.addEventListener('click', function () { show(); document.getElementById('cookieDecline').focus(); });
    var c = readConsent();
    if (c) apply(c.choice); else show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
