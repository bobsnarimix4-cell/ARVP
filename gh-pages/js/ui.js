(function () {
  var A = window.__ARVP;
  var D = A.data;

  A.si = D.SI;
  A.arv = D.ARV;
  A.tranches = D.TR;
  A.pc = D.PC;
  A.ctmx = D.CTMX;
  A.inh3rh = D.INH_3RH;
  A.inh3hp = D.INH_3HP;

  var currentPage = 'calc';

  // Les données cliniques proviennent exclusivement du bundle signé/vérifié
  // livré avec l'application (ou de la mise à jour OTA native). Aucun canal
  // distant non signé n'est utilisé : pas de Gist, pas de localStorage.

  function clearLegacyRemoteData() {
    try { localStorage.removeItem('PEC_DATA_UPDATED'); } catch (e) {}
  }
  clearLegacyRemoteData();

  window.currentPage = 'calc';

  window.applyTranslations = function() {
    var i18n = window.ARVP_I18N;
    if (!i18n) return;
    document.documentElement.setAttribute('lang', i18n.currentLang);
    var frBtn = document.getElementById('langFrBtn');
    var enBtn = document.getElementById('langEnBtn');
    if (frBtn && !frBtn._hasListener) {
      frBtn._hasListener = true;
      frBtn.addEventListener('click', function() { i18n.setLang('fr'); });
    }
    if (enBtn && !enBtn._hasListener) {
      enBtn._hasListener = true;
      enBtn.addEventListener('click', function() { i18n.setLang('en'); });
    }
    if (frBtn && enBtn) {
      var isEn = i18n.currentLang === 'en';
      frBtn.setAttribute('aria-pressed', isEn ? 'false' : 'true');
      enBtn.setAttribute('aria-pressed', isEn ? 'true' : 'false');
    }
    var langGroup = document.getElementById('langGroup');
    if (langGroup) langGroup.setAttribute('aria-label', i18n.t('langGroup'));
    var tabCalc = document.querySelector('.nav-btn[data-page="calc"] span');
    var tabSuivi = document.querySelector('.nav-btn[data-page="suivi"] span');
    var tabRes = document.querySelector('.nav-btn[data-page="res"] span');
    if (tabCalc) tabCalc.textContent = i18n.t('posologies');
    if (tabSuivi) tabSuivi.textContent = i18n.t('suivi');
    if (tabRes) tabRes.textContent = i18n.t('ressources');

    var disclaimerSpan = document.querySelector('.disclaimer span');
    if (disclaimerSpan) disclaimerSpan.textContent = i18n.t('disclaimer');

    var wlabel = document.querySelector('.wlabel');
    if (wlabel) wlabel.textContent = i18n.t('weightLabel');

    var sep = document.querySelector('.qtests .sep');
    if (sep) sep.textContent = i18n.t('tester');

    var itext = document.querySelector('.itext');
    if (itext) itext.textContent = i18n.t('installText');

    var installBtn = document.getElementById('installBtn');
    if (installBtn) installBtn.textContent = i18n.t('installBtn');

    document.querySelectorAll('[data-i18n]').forEach(function(el) {
      var key = el.getAttribute('data-i18n');
      var translated = i18n.t(key);
      if (translated) {
        if (el.hasAttribute('data-i18n-html')) {
          el.innerHTML = translated;
        } else {
          el.textContent = translated;
        }
      }
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(function(el) {
      var translated = i18n.t(el.getAttribute('data-i18n-aria'));
      if (translated) el.setAttribute('aria-label', translated);
    });

    if (typeof window.switchPage === 'function') {
      window.switchPage(window.currentPage);
    }
    var A = window.__ARVP;
    if (A && typeof A.render === 'function') {
      A.render();
    }
  };

  window.switchPage = function (p) {
    window.currentPage = p;
    var i18n = window.ARVP_I18N;
    var subtitles = {
      calc: i18n ? i18n.t('subtitleCalc') : 'Posologies ARV selon le poids',
      suivi: i18n ? i18n.t('subtitleSuivi') : 'Suivi clinique et biologique',
      res: i18n ? i18n.t('subtitleRes') : 'Ressources'
    };
    document.getElementById('pageSubtitle').textContent = subtitles[p] || '';
    document.querySelectorAll('.page-content').forEach(function (x) { x.classList.remove('active'); });
    document.querySelectorAll('.nav-btn').forEach(function (x) {
      var isActive = x.getAttribute('data-page') === p;
      x.classList.toggle('active', isActive);
      x.setAttribute('aria-selected', isActive ? 'true' : 'false');
      x.setAttribute('tabindex', isActive ? '0' : '-1');
    });
    document.getElementById('page-' + p).classList.add('active');
    if (p === 'suivi') A.renderSuivi(A.parseWeight(document.getElementById('poids').value));
  };

  document.getElementById('poids').addEventListener('input', A.render);
  document.querySelectorAll('.nav-btn').forEach(function (b) {
    b.addEventListener('click', function () { window.switchPage(b.getAttribute('data-page')); });
  });

  /* Navigation clavier des onglets : flèches, Home, End. */
  (function initTabKeyboard() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.nav-btn'));
    tabs.forEach(function (b, i) {
      b.addEventListener('keydown', function (e) {
        var next = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next === -1) return;
        e.preventDefault();
        tabs[next].focus();
        window.switchPage(tabs[next].getAttribute('data-page'));
      });
    });
  })();
  document.querySelectorAll('.qbtn[data-kg]').forEach(function (b) {
    b.addEventListener('click', function () { A.setWeight(parseFloat(b.getAttribute('data-kg'))); });
  });

  document.querySelectorAll('.zoomable').forEach(function (img) {
    function open() { window.openSignesAppel(img.currentSrc || img.src); }
    img.addEventListener('click', open);
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  });

  A.renderSuivi(NaN);

  function initFooterBehavior() {
    var footer = document.querySelector('.footer');
    var scrollContainer = document.getElementById('root');

    function checkBottom() {
      if (!footer) return;
      var isAtBottom = false;

      if (scrollContainer && scrollContainer.scrollHeight > 0) {
        var scrollTop = scrollContainer.scrollTop;
        var clientHeight = scrollContainer.clientHeight;
        var scrollHeight = scrollContainer.scrollHeight;
        isAtBottom = (scrollTop + clientHeight >= scrollHeight - 35);
      } else {
        var winScroll = window.pageYOffset || document.documentElement.scrollTop;
        var winHeight = window.innerHeight;
        var docHeight = document.documentElement.scrollHeight;
        isAtBottom = (winScroll + winHeight >= docHeight - 35);
      }

      if (isAtBottom) {
        footer.style.transform = 'translateY(0)';
        footer.style.opacity = '1';
        footer.style.pointerEvents = 'auto';
      } else {
        footer.style.transform = 'translateY(110%)';
        footer.style.opacity = '0';
        footer.style.pointerEvents = 'none';
      }
    }

    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', checkBottom, { passive: true });
    }
    window.addEventListener('scroll', checkBottom, { passive: true });
    window.addEventListener('resize', checkBottom, { passive: true });

    document.querySelectorAll('.nav-btn').forEach(function (b) {
      b.addEventListener('click', function () { setTimeout(checkBottom, 120); });
    });
    var inputPoids = document.getElementById('poids');
    if (inputPoids) {
      inputPoids.addEventListener('input', function () { setTimeout(checkBottom, 120); });
    }

    checkBottom();
  }

  var isFileProtocol = location.protocol === 'file:';

  if (!isFileProtocol && 'serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      initFooterBehavior();
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  } else {
    initFooterBehavior();
  }

  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    if (isFileProtocol) return;
    e.preventDefault();
    deferredPrompt = e;
    var banner = document.getElementById('installBanner');
    if (banner && !localStorage.getItem('INSTALL_DISMISSED')) { banner.classList.add('show'); }
  });
  var installBtn = document.getElementById('installBtn');
  if (installBtn) {
    installBtn.addEventListener('click', function () {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () {
          deferredPrompt = null;
          var b = document.getElementById('installBanner');
          if (b) b.classList.remove('show');
        });
      }
    });
  }
  var dismissBtn = document.getElementById('dismissBtn');
  if (dismissBtn) {
    dismissBtn.addEventListener('click', function () {
      localStorage.setItem('INSTALL_DISMISSED', '1');
      var b = document.getElementById('installBanner');
      if (b) b.classList.remove('show');
    });
  }

  window.applyTranslations();
})();
