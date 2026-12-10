// combatLog.ts — Registro centralizado para o Mini-Terminal Retrô de Combate

const MAX_LOG_LINES = 6;
let logBuffer: string[] = [];

export function pushCombatLog(mensagem: string): void {
  // Remove eventuais códigos ANSI legados do chalk e quebras múltiplas
  const limpa = mensagem.replace(/\x1b\[[0-9;]*m/g, "").trim();
  if (!limpa) return;

  const linhas = limpa.split("\n").map((l) => l.trim()).filter(Boolean);
  for (const linha of linhas) {
    logBuffer.push(linha);
  }
  if (logBuffer.length > MAX_LOG_LINES) {
    logBuffer = logBuffer.slice(logBuffer.length - MAX_LOG_LINES);
  }
}

export function clearCombatLog(): void {
  logBuffer = [];
}

export function getCombatLogEntries(): string[] {
  return [...logBuffer];
}
