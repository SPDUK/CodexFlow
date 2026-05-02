const serverErrorPatterns: readonly RegExp[] = [
  /\bError:/,
  /\w+Error:/,
  /\bERR[_!]/,
  /\bEACCES\b|\bENOENT\b|\bEADDRINUSE\b/,
  /Unhandled.+rejection/i,
  /Traceback \(most recent call last\)/,
  /\w+Exception:/,
  /^panic:/,
  /Exception in thread/,
  /thread '.+' panicked at/,
  /PHP\s+(Fatal|Parse|Warning)\s+error:/i,
  /Unhandled exception/i,
  /\bFATAL\b/,
  /\bCRITICAL\b/,
  /\bSegmentation fault\b/,
  /\bout of memory\b/i,
];

const browserErrorPatterns: readonly RegExp[] = [
  /\b(console\.)?error\b/i,
  /Uncaught\s+\w+/,
  /Failed to load resource/i,
  /net::ERR_/,
  /TypeError:/,
  /ReferenceError:/,
];

const extractMatchingLines = (text: string, patterns: readonly RegExp[]): readonly string[] =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && patterns.some((pattern) => pattern.test(line)));

export const extractServerErrors = (text: string): readonly string[] => extractMatchingLines(text, serverErrorPatterns);
export const extractBrowserErrors = (text: string): readonly string[] => extractMatchingLines(text, browserErrorPatterns);
export const countErrors = (text: string, source: "server" | "browser"): number =>
  source === "server" ? extractServerErrors(text).length : extractBrowserErrors(text).length;
