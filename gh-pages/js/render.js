/* Render — pills SVG, badges, dose chips, tables, cards, pages */
(function () {
  var A = window.__ARVP;

  function tr(key, fallback) {
    var i18n = window.ARVP_I18N;
    return i18n ? i18n.t(key) : fallback;
  }

  /* Unités de dose : "cp" (comprimé) -> "tab(s)" en anglais. */
  function doseQty(n) {
    if (n.indexOf('+') !== -1) return 1.5;
    var frac = n.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (frac) return parseInt(frac[1], 10) / parseInt(frac[2], 10);
    return parseFloat(n.replace(',', '.'));
  }

  function fmtDose(text) {
    var i18n = window.ARVP_I18N;
    if (!i18n || i18n.currentLang !== 'en' || typeof text !== 'string') return text;
    return text.replace(/(\d+\s*\+\s*\d+\s*\/\s*\d+|\d+\s*\/\s*\d+|\d+(?:[.,]\d+)?)\s*cp\b/g, function (m, n) {
      var qty = doseQty(n.replace(/\s+/g, ''));
      if (isNaN(qty)) qty = 1;
      return n + ' tab' + (qty > 1 ? 's' : '');
    });
  }

  /* Libellé de formulation (A/B/C/D) traduit via i18n. */
  function schemaLabel(s, info) {
    var fallback = (info && info.label) || '';
    var key = 'schema' + String(s).toUpperCase();
    var translated = tr(key, fallback);
    return translated === key ? fallback : translated;
  }

  function getTrancheLabel(T) {
    var trancheIdx = A.tranches.indexOf(T);
    var i18n = window.ARVP_I18N;
    var trLabels = i18n && i18n.translations[i18n.currentLang] && i18n.translations[i18n.currentLang].trLabels;
    return (trLabels && trancheIdx !== -1) ? trLabels[trancheIdx] : T.label;
  }

  /* Couleurs issues des données : n'accepter que des valeurs CSS sûres. */
  function safeColor(value, fallback) {
    if (typeof value === 'string') {
      var v = value.trim();
      if (/^#[0-9a-f]{3,8}$/i.test(v)) return v;
      if (/^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)$/i.test(v)) return v;
    }
    return fallback;
  }

  function safeHex(value, fallback) {
    return typeof value === 'string' && /^#[0-9a-f]{3,8}$/i.test(value.trim()) ? value.trim() : fallback;
  }

  function pillW(c) {
    var d = A.dk(c);
    return "<svg width='26' height='13' viewBox='0 0 26 13' style='display:inline-block;vertical-align:middle'><ellipse cx='13' cy='6.5' rx='12' ry='5.5' fill='" + c + "' stroke='" + d + "' stroke-width='1'/><line x1='13' y1='1.5' x2='13' y2='11.5' stroke='" + d + "' stroke-width='0.7' opacity='0.5'/></svg>";
  }

  function pillH(c) {
    var d = A.dk(c);
    return "<svg width='15' height='13' viewBox='0 0 15 13' style='display:inline-block;vertical-align:middle'><path d='M1,6.5 A12,5.5 0 0,1 13,1.2 L13,11.8 A12,5.5 0 0,1 1,6.5 Z' fill='" + c + "' stroke='" + d + "' stroke-width='1'/><line x1='13' y1='1.2' x2='13' y2='11.8' stroke='" + d + "' stroke-width='1.2'/></svg>";
  }

  function pills(ds, nom, isSpecial) {
    var p = A.pDose(ds);
    if (!p) return '';
    var c = safeHex(A.pc[nom], '#bdbdbd');
    var style = isSpecial ? " style='max-width:85px; justify-content:flex-start'" : '';
    var h = "<span class='pills-row'" + style + ">";
    for (var i = 0; i < p.w; i++) h += pillW(c);
    if (p.h) h += pillH(c);
    return h + '</span>';
  }

  function badge(s) {
    var i = A.si[s];
    var bg = safeColor(i && i.bg, '#eaf0fd');
    var border = safeColor(i && i.border, '#3a6ad4');
    var color = safeColor(i && i.color, '#0d2f7a');
    return "<span class='sbadge' style='background:" + bg + ';border-color:' + border + ';color:' + color + "'>" + s.toUpperCase() + '</span>';
  }

  function doseChip(t, nom) {
    if (!t) return '';
    var escapeHtml = A.escapeHtml;
    var onceStr = tr('onceDaily', 'prise unique /j');
    var morningLbl = tr('morningLabel', '🌅 Matin:');
    var eveningLbl = tr('eveningLabel', '🌙 Soir:');
    if (t.pu !== undefined) {
      var ht = t.heure === 'matin' ? "<span class='ddose-heure' style='margin:0; width:fit-content'>\u2600\uFE0F " + tr('morning', 'matin') + "</span>" : '';
      var isPALD6 = (nom.indexOf('pALD') !== -1 && t.pu === '6 cp');
      if (isPALD6) {
        return "<div style='display:flex; align-items:center; flex-wrap:wrap; gap:8px'>" + pills(t.pu, nom, true) + "<span class='ddose-val'>" + escapeHtml(fmtDose(t.pu)) + "</span><span class='ddose-tag'>" + onceStr + "</span>" + ht + "</div>";
      }
      return "<div style='display:flex; align-items:center; flex-wrap:wrap; gap:8px'>" + pills(t.pu, nom, false) + "<span class='ddose-val'>" + escapeHtml(fmtDose(t.pu)) + "</span><span class='ddose-tag'>" + onceStr + "</span>" + ht + "</div>";
    }
    return "<div style='display:flex; flex-wrap:wrap; gap:12px; margin-top:5px'><div style='display:flex; align-items:center; gap:6px'><span class='dose-lbl'>" + morningLbl + "</span>" + pills(t.m, nom) + "<span class='ddose-val'>" + escapeHtml(fmtDose(t.m)) + "</span></div><div style='display:flex; align-items:center; gap:6px'><span class='dose-lbl'>" + eveningLbl + "</span>" + pills(t.s, nom) + "<span class='ddose-val'>" + escapeHtml(fmtDose(t.s)) + "</span></div></div>";
  }

  function grpBySchema(idx) {
    var g = { a: [], b: [], c: [], d: [] };
    A.arv.forEach(function (arv) {
      var t = arv.tranches[idx];
      if (!t) return;
      var s = t.pu !== undefined ? t.schema : t.ms;
      if (g[s] && !g[s].some(function (x) { return x.arv.nom === arv.nom; })) {
        g[s].push({ arv: arv, t: t });
      }
    });
    return g;
  }

  function genTable(type, w) {
    var isINH = type === 'INH';
    var isCTX = type === 'CTX';
    if (!isINH && !isCTX) return '';
    var escapeHtml = A.escapeHtml;

    if (isCTX) {
      var rows = A.ctmx;
      var cols = [tr('ctxBand', 'Tranche (Poids/Âge)'), tr('ctxSyrup', 'Sirop (200/40)'), tr('ctxSimple', 'Cp Simple (400/80)'), tr('ctxFort', 'Cp Fort (800/160)')];
      var title = tr('ctxTitle', 'Doses Cotrimoxazole (CTX)');
      var hi = -1;
      if (!isNaN(w)) {
        if (w < 5) hi = 0;
        else if (w < 15) hi = 1;
        else if (w < 30) hi = 2;
        else hi = 3;
      }
      var h = "<div class='tbl-title ctx'>" + escapeHtml(title) + '</div>';
      h += "<div class='twrap' style='overflow-x:auto'><table><thead><tr>";
      cols.forEach(function (c) { h += '<th>' + escapeHtml(c) + '</th>'; });
      h += '</tr></thead><tbody>';
      rows.forEach(function (r, i) {
        var isHl = hi !== -1 && i === hi;
        var ctmxIdx = rows.indexOf(r);
        var i18n = window.ARVP_I18N;
        var ctmxLabels = i18n && i18n.translations[i18n.currentLang] && i18n.translations[i18n.currentLang].ctmxLabels;
        var labelStr = (ctmxLabels && ctmxIdx !== -1) ? ctmxLabels[ctmxIdx] : r.label;
        h += "<tr class='" + (isHl ? 'hl' : '') + "'><td>" + escapeHtml(labelStr) + "</td><td class='mono-cell'>" + escapeHtml(fmtDose(r.susp)) + "</td><td class='mono-cell'>" + escapeHtml(fmtDose(r.simple)) + "</td><td class='mono-cell'>" + escapeHtml(fmtDose(r.fort)) + '</td></tr>';
      });
      h += '</tbody></table></div>';
      return h;
    }

    // INH TPT Table
    var is3HP = !isNaN(w) && w >= 50;
    var rows = is3HP ? (A.inh3hp || []) : (A.inh3rh || []);
    var cols = [tr('tptWeight', 'Poids'), tr('tptDose', 'Dose')];
    var title = is3HP ? tr('tpt3hpTitle', 'Posologie TPT 3HP (3 mois)') : tr('tpt3rhTitle', 'Posologie TPT 3RH (3 mois)');
    var hi = -1;
    if (is3HP) {
      hi = 0;
    } else if (!isNaN(w) && w >= 4 && w < 50) {
      hi = A.inhIdx(w);
    }
    var h = "<div class='tbl-title inh'>" + escapeHtml(title) + '</div>';
    h += "<div class='twrap' style='overflow-x:auto'><table><thead><tr>";
    cols.forEach(function (c) { h += '<th>' + escapeHtml(c) + '</th>'; });
    h += '</tr></thead><tbody>';
    rows.forEach(function (r, i) {
      var isHl = hi !== -1 && i === hi;
      var tptIdx = rows.indexOf(r);
      var i18n = window.ARVP_I18N;
      var tptDoses = i18n && i18n.translations[i18n.currentLang] && i18n.translations[i18n.currentLang].tpt3rhDoses;
      var doseStr = (!is3HP && tptDoses && tptIdx !== -1) ? tptDoses[tptIdx] : r.d;
      if (is3HP) doseStr = tr('tpt3hpDose', r.d);
      h += "<tr class='" + (isHl ? 'hl' : '') + "'><td>" + escapeHtml(r.p) + "</td><td class='mono-cell'>" + escapeHtml(fmtDose(doseStr)) + '</td></tr>';
    });
    h += '</tbody></table></div>';

    if (is3HP) {
      h += "<div class='tb-note'>" + tr('tptNote', '<b>Femme enceinte ou allaitante : 6H</b> — Isoniazide 300 mg, 1 comprimé par jour pendant 6 mois (pas de 3HP). Suivi obstétrical habituel maintenu.') + "</div>";
    }
    return h;
  }

  function renderProphylaxies(w) {
    var is3HP = !isNaN(w) && w >= 50;
    var rh = '';
    rh += "<div class='card card-proc'><div class='slabel proc-label'>" + tr('preventiveHeader', '🩺 TRAITEMENTS PRÉVENTIFS (Prophylaxies)') + "</div>";

    rh += "<div class='proc-block'>";
    if (is3HP) {
      rh += "<div class='proc-head'><span class='proc-badge'>3HP</span><b class='proc-title'>" + tr('hp3Name', '3HP : ISONIAZIDE–RIFAPENTINE') + "</b></div>";
      rh += "<div class='proc-text'>" + tr('hp3Text', "Prévient la tuberculose. 3 mois, 1 prise par semaine, après exclusion d'une TB maladie. Ne pas associer aux inhibiteurs de protéase, à la doravirine ni au TAF.") + "</div>";
    } else {
      rh += "<div class='proc-head'><span class='proc-badge'>3RH</span><b class='proc-title'>" + tr('rh3Name', '3RH : RIFAMPICINE–ISONIAZIDE') + "</b></div>";
      rh += "<div class='proc-text'>" + tr('rh3Text', "Prévient la tuberculose. 3 mois, 1 prise par jour, après exclusion d'une TB maladie. Sous DTG : 2e dose de DTG 12 h après le TAR pendant le TPT et 15 jours après l'arrêt.") + "</div>";
    }
    rh += genTable('INH', w) + '</div>';
    rh += "<hr class='proc-hr'>";
    rh += "<div><div class='proc-head'><span class='proc-badge ctx'>CTX</span><b class='proc-title'>COTRIMOXAZOLE</b></div><div class='proc-text'>" + tr('ctxText', "Prévient les infections opportunistes. Arrêt si CV < 1000 copies sur 2 mesures consécutives.") + "</div>" + genTable('CTX', w) + '</div></div>';
    return rh;
  }

  function renderSuivi(w) {
    var rh = '';
    rh += "<div class='card suivi-card suivi-clin'>" +
      "<div class='slabel suivi-label'>" + tr('suiviClinTitle', '📅 SUIVI CLINIQUE') + "</div>" +
      "<div class='suivi-sub'>" + tr('periodicity', 'Périodicité :') + "</div>" +
      "<ul class='rlist'><li class='ritem'><span class='rdot'></span>" + tr('suiviClin1', "Mensuelle (voire toutes les deux semaines) à l'initiation du traitement ou enfant instable.") + "</li><li class='ritem'><span class='rdot'></span>" + tr('suiviClin2', "Tous les 3 mois : enfant stable (sous TAR depuis au moins 6 mois).") + "</li></ul>" +
      "<div class='suivi-sub'>" + tr('suiviElements', 'Éléments du suivi :') + "</div>" +
      "<ul class='rlist'><li class='ritem'><span class='rdot'></span>" + tr('suiviClinItem1', 'Surveillance de la croissance par la mesure du poids et de la taille') + "</li><li class='ritem'><span class='rdot'></span>" + tr('suiviClinItem2', 'Rechercher une toux persistante, un amaigrissement et une fièvre') + "</li><li class='ritem'><span class='rdot'></span>" + tr('suiviClinItem3', 'Rechercher des signes de gravité (PCIME)') + "</li></ul>" +
      "<div class='suivi-sub'>" + tr('adherence', "Évaluation de l'Observance :") + "</div>" +
      "<ul class='rlist'><li class='ritem'><span class='rdot'></span>" + tr('adherence1', "S'assurer de la prise régulière des médicaments") + "</li><li class='ritem'><span class='rdot'></span>" + tr('adherence2', "Réadapter la posologie des ARV en fonction du poids de l'enfant") + "</li></ul></div>";
    rh += "<div class='card suivi-card suivi-bio'>" +
      "<div class='slabel suivi-label'>" + tr('suiviBioTitle', '🧪 SUIVI BIOLOGIQUE') + "</div>" +
      "<div class='suivi-periode'>" + tr('suiviBioPeriod', 'Périodicité : tous les six mois') + "</div>" +
      "<div class='suivi-sub'>" + tr('suiviBioItemsTitle', 'Eléments de suivi') + "</div>" +
      "<ul class='rlist'><li class='ritem'><span class='rdot'></span>" + tr('bio1', 'Charge virale') + "</li><li class='ritem'><span class='rdot'></span>" + tr('bio2', 'Taux de CD4') + "</li><li class='ritem'><span class='rdot'></span>" + tr('bio3', 'Numération formule sanguine') + "</li><li class='ritem'><span class='rdot'></span>" + tr('bio4', 'Créatininémie') + "</li><li class='ritem'><span class='rdot'></span>" + tr('bio5', 'Transaminases hépatiques') + "</li></ul></div>";
    rh += "<div class='card suivi-card suivi-ref'>" +
      "<div class='slabel suivi-label'>" + tr('refTitle', 'CRITÈRES DEVANT CONDUIRE A UNE RÉFÉRENCE') + "</div>" +
      "<div class='suivi-sub'>" + tr('refClinTitle', 'Critères cliniques') + "</div>" +
      "<ul class='rlist'><li class='ritem ref-txt'><span class='rdot ref-dot'></span>" + tr('refClin1', 'Perte poids lors de deux visites consécutives') + "</li><li class='ritem ref-txt'><span class='rdot ref-dot'></span>" + tr('refClin2', 'Signes de gravité PCIME') + "</li><li class='ritem ref-txt'><span class='rdot ref-dot'></span>" + tr('refClin3', 'Enfant infecté malgré la PTME') + "</li></ul>" +
      "<div class='suivi-sub'>" + tr('refBioTitle', 'Critères biologiques :') + "</div>" +
      "<ul class='rlist'><li class='ritem ref-txt'><span class='rdot ref-dot'></span>" + tr('refBio1', 'Échec virologique : une charge virale supérieure à 1000 copies après deux mesures consécutives malgré un traitement bien conduit') + "</li><li class='ritem ref-txt'><span class='rdot ref-dot'></span>" + tr('refBio2', 'Anomalie NFS, créatininémie et transaminases') + "</li></ul></div>";
    document.getElementById('results-suivi').innerHTML = rh;
  }

  function render() {
    var inputValue = document.getElementById('poids').value.trim();
    var w = A.parseWeight(inputValue);
    var err = document.getElementById('error');
    var errtxt = document.getElementById('errtxt');
    var res = document.getElementById('results');
    var escapeHtml = A.escapeHtml;
    var idx = isNaN(w) ? -1 : A.tIdx(w);
    document.getElementById('rbar').innerHTML = A.tranches.map(function (t, i) {
      return "<div class='rseg" + (i === idx ? ' active' : '') + "'></div>";
    }).join('');
    if (inputValue === '') {
      err.style.display = 'none';
      res.style.display = 'none';
      renderSuivi(NaN);
      return;
    }
    if (isNaN(w)) {
      err.style.display = 'flex';
      errtxt.textContent = tr('errInvalid', 'Poids invalide : saisir un nombre (ex. 12,5).');
      res.style.display = 'none';
      renderSuivi(NaN);
      return;
    }
    if (idx === -1) {
      err.style.display = 'flex';
      errtxt.textContent = tr('errRange', 'Hors intervalle (3-200 kg).');
      res.style.display = 'none';
      renderSuivi(NaN);
      return;
    }
    err.style.display = 'none';
    res.style.display = 'block';
    var T = A.tranches[idx];
    var trancheLabel = getTrancheLabel(T);
    var G = grpBySchema(idx);
    var O = [];
    ['a', 'b', 'c', 'd'].forEach(function (s) {
      var info = A.si[s];
      var items = G[s];
      if (!items || items.length === 0) return;
      var accent = safeColor(info && info.color, '#0d2f7a');
      var bg = safeColor(info && info.bg, '#eaf0fd');
      var border = safeColor(info && info.border, '#3a6ad4');
      var h = "<div class='card arv-card' style='border-top:5px solid " + border + ';background:' + bg + "'>";
      h += "<div class='slabel' style='color:" + accent + "'>" + badge(s) + ' ' + escapeHtml(schemaLabel(s, info)) + ' \u2014 ' + escapeHtml(trancheLabel) + '</div>';
      var badgeList = [];
      items.forEach(function (it) {
        var molName = it.arv.nom;
        var molImg = it.arv.img;
        var bottleImg = molImg ? "<img class='dchip-mini-bottle' src='" + escapeHtml(molImg) + "' style='z-index:10' alt=''>" : '';
        var dispText = it.arv.isDispersible ? tr('dispersible', 'Dispersible') : tr('nonDispersible', 'Non dispersible');
        h += "<div class='dchip' style='border-color:" + border + "'><div class='dchip-content'><div class='dname' style='color:" + accent + "'>" + escapeHtml(molName) + "</div><div class='ddose'>" + doseChip(it.t, molName) + "</div></div>" + bottleImg + '</div>';
        badgeList.push("<span class='dchip-badge'><span style='color:" + accent + ";font-weight:700'>" + escapeHtml(molName) + '</span> ' + "<span class='disp-tag' style='background:" + (it.arv.isDispersible ? accent : '#607d8b') + "'>" + dispText + '</span></span>');
      });
      h += "<div class='dchip-badges'>" + badgeList.join('') + '</div>';
      h += '</div>';
      O.push(h);
    });
    O.push(renderProphylaxies(w));
    res.innerHTML = O.join('');
    renderSuivi(w);
  }


  window.openSignesAppel = function (src) {
    var existing = document.getElementById('img-zoom-overlay');
    if (existing) existing.remove();

    var overlay = document.createElement('div');
    overlay.id = 'img-zoom-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', tr('zoomDialog', 'Affiche en plein \u00e9cran'));
    overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.95);z-index:3000;display:flex;align-items:center;justify-content:center;padding:0.5rem;box-sizing:border-box;cursor:pointer;animation:fadeIn 0.2s ease';

    var img = document.createElement('img');
    img.src = src;
    img.alt = tr('zoomAlt', 'Signes d\'appel du VIH p\u00e9diatrique');
    img.style.cssText = 'max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;border-radius:8px;box-shadow:0 8px 32px rgba(0,0,0,0.8)';

    overlay.appendChild(img);

    function close() {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) {
      if (e.key === 'Escape') close();
    }

    overlay.onclick = close;
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
  };

  A.render = render;
  A.renderSuivi = renderSuivi;
})();
