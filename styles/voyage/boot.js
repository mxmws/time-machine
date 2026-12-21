(async () => {
  const first=PERIODS.find(p=>slug(p)===wanted)||PERIODS[0];
  await Promise.all([loadCaps(LNG),loadCaps("en")]);
  applyLang();
  render(first);
  Voyage.start();
})();
