(function () {
  window.ARVP_I18N = {
    currentLang: localStorage.getItem('arvp_lang') || 'fr',
    translations: {
      fr: {
        posologies: "Posologies",
        suivi: "Suivi",
        ressources: "Ressources",
        subtitleCalc: "Posologies ARV selon le poids",
        subtitleSuivi: "Suivi clinique et biologique",
        subtitleRes: "Ressources",
        disclaimer: "Aide à la décision clinique. Vérifiez toujours les doses.",
        weightLabel: "Poids de l'enfant",
        tester: "Tester :",
        installText: "Installer l'app sur votre téléphone pour l'utiliser hors ligne",
        installBtn: "Installer"
      },
      en: {
        posologies: "Dosages",
        suivi: "Follow-up",
        ressources: "Resources",
        subtitleCalc: "Pediatric ARV Dosing by Weight",
        subtitleSuivi: "Clinical & Biological Follow-up",
        subtitleRes: "Resources",
        disclaimer: "Clinical decision support. Always verify doses.",
        weightLabel: "Child Weight",
        tester: "Test:",
        installText: "Install app on your phone for offline use",
        installBtn: "Install"
      }
    },
    t: function(key) {
      var langDict = this.translations[this.currentLang] || this.translations.fr;
      return langDict[key] || this.translations.fr[key] || key;
    },
    setLang: function(lang) {
      if (this.translations[lang]) {
        this.currentLang = lang;
        localStorage.setItem('arvp_lang', lang);
        document.documentElement.setAttribute('lang', lang);
        if (typeof window.applyTranslations === 'function') {
          window.applyTranslations();
        }
      }
    }
  };
})();
