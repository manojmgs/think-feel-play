import fs from 'fs';
import path from 'path';

type AuditLanguage = 'en' | 'es' | 'fr' | 'ar' | 'hi' | 'de';

const BASE_LANGUAGES: readonly AuditLanguage[] = ['en', 'es', 'fr', 'ar', 'hi', 'de'];
const REQUIRED_APP_LOCALE_FILES = ['common.ts', 'game.ts', 'admin.ts', 'yoga.ts'] as const;

interface AuditEntry {
  language: AuditLanguage;
  missingFiles: string[];
}

function getLanguageLocaleDir(language: AuditLanguage): string {
  return path.resolve(process.cwd(), 'apps/web/src/locales', language);
}

function getMissingLocaleFiles(language: AuditLanguage): string[] {
  const languageDir = getLanguageLocaleDir(language);
  return REQUIRED_APP_LOCALE_FILES.filter((fileName) => !fs.existsSync(path.join(languageDir, fileName)));
}

function auditLocaleFiles(languages: readonly AuditLanguage[] = BASE_LANGUAGES): AuditEntry[] {
  return languages
    .map((language) => ({
      language,
      missingFiles: getMissingLocaleFiles(language),
    }))
    .filter((entry) => entry.missingFiles.length > 0);
}

(async () => {
  try {
    console.log('[audit] cwd=', process.cwd());
    const report = auditLocaleFiles();
    console.log('[audit] report entries =', report.length);
    const outPath = path.resolve(process.cwd(), 'translation-audit-report.json');
    console.log('[audit] writing to', outPath);
    fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf-8');
    console.log('Wrote translation audit report to', outPath);
    if (report.length && report.length <= 10) console.log('[audit] sample:', JSON.stringify(report.slice(0, 10), null, 2));
  } catch (err) {
    console.error('Translation audit failed:', err);
    process.exit(2);
  }
})();
