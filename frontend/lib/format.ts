/** Initiales d'un nom complet : « Alice Martin » → « AM ». */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

/**
 * Extrait de description. La troncature visuelle est faite en CSS (`line-clamp`) ; cette
 * fonction ne coupe que les textes très longs pour ne pas injecter des kilomètres de texte.
 */
export function excerpt(text: string | null, max = 160): string | null {
  if (!text) {
    return null
  }
  const trimmed = text.trim()
  if (trimmed.length <= max) {
    return trimmed
  }
  return `${trimmed.slice(0, max).trimEnd()}…`
}
