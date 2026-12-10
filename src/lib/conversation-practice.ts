/** Deterministic, local rubric check for a typed role-play reply. */
export function assessConversationReply(reply: string, keywords: string[]): boolean {
  const normalised = reply.toLowerCase().replace(/[^a-z0-9\s']/g, " ").replace(/\s+/g, " ").trim();
  return keywords.some((keyword) => normalised.includes(keyword));
}
