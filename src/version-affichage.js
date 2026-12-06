// Numéro de version affiché dans un coin : sha court + date du dernier commit.
// `src/version.js` est généré au déploiement (voir .github/workflows/deploiement.yml) ;
// en local il n'existe pas et on affiche « dev ».

export function formatVersion(version) {
  if (!version?.sha || !version?.date) return 'dev';
  // On lit la date telle qu'écrite dans le commit (AAAA-MM-JJ…), sans conversion de fuseau.
  const [annee, mois, jour] = version.date.slice(0, 10).split('-');
  return `${version.sha} · ${jour}/${mois}/${annee}`;
}

export async function chargerVersion() {
  try {
    const { VERSION } = await import('./version.js');
    return formatVersion(VERSION);
  } catch {
    return formatVersion(null);
  }
}
