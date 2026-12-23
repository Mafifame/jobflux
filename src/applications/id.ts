export function createId(): string {
  // randomUUID n'existe qu'en contexte sécurisé (HTTPS ou localhost) :
  // repli pour un serveur de dev ouvert sur le réseau local.
  return (
    crypto.randomUUID?.() ??
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
  )
}
