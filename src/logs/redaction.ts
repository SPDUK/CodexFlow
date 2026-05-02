const secretPatterns: readonly RegExp[] = [
  /\bsk-[A-Za-z0-9_-]{20,}\b/g,
  /\bghp_[A-Za-z0-9_]{20,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
  /\b(password|token|secret|api[_-]?key)\s*[:=]\s*["'][^{}"']+["']/gi,
  /\b(authorization:\s*bearer)\s+[^\s]+/gi,
  /\b(cookie:\s*)[^\n]+/gi,
];

export const redactSecrets = (text: string): string =>
  secretPatterns.reduce((value, pattern) => value.replace(pattern, (match, label: string | undefined) => {
    if (typeof label === "string" && label.trim()) return `${label}=<redacted>`;
    return "<redacted>";
  }), text);
