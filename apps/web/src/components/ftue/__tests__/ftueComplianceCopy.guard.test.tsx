// @vitest-environment jsdom

import { describe, expect, it } from 'vitest';
import { getParentAccountCopy, getParentVerificationCopy } from '../ftueComplianceCopy';

const supportedLanguages = [
  { language: 'en', verificationTitle: 'Parent Verification', accountTitle: 'Create the parent account' },
  { language: 'hi', verificationTitle: 'अभिभावक सत्यापन', accountTitle: 'अभिभावक खाता बनाएं' },
  { language: 'es', verificationTitle: 'Verificación de padre, madre o tutor', accountTitle: 'Crear la cuenta del padre, madre o tutor' },
  { language: 'fr', verificationTitle: 'Vérification du parent ou tuteur', accountTitle: 'Créer le compte parent' },
  { language: 'de', verificationTitle: 'Überprüfung der Eltern oder Erziehungsberechtigten', accountTitle: 'Elternkonto erstellen' },
  { language: 'ar', verificationTitle: 'التحقق من ولي الأمر', accountTitle: 'إنشاء حساب وليّ الأمر' },
] as const;

describe('FTUE compliance copy guard', () => {
  it.each(supportedLanguages)('returns localized verification and account copy for %s', ({ language, verificationTitle, accountTitle }) => {
    const verification = getParentVerificationCopy(language);
    const account = getParentAccountCopy(language);

    expect(verification.title).toBe(verificationTitle);
    expect(account.title).toBe(accountTitle);
    expect(account.googleButton).toBeTruthy();
    expect(account.magicLinkHint).toBeTruthy();
    expect(account.accountCreatedBody).toContain('{email}');
  });

  it('throws for unsupported language', () => {
    expect(() => getParentAccountCopy('pt')).toThrow('Missing compliance copy for language: pt');
    expect(() => getParentVerificationCopy('pt')).toThrow('Missing compliance copy for language: pt');
  });
});