// @vitest-environment jsdom

import { describe, expect, it } from 'vitest';
import { getParentAccountCopy, getParentVerificationCopy, getTeacherAccountCopy, getTeacherConsentCopy } from '../ftueComplianceCopy';

const supportedLanguages = [
  {
    language: 'en',
    verificationTitle: 'Parent Verification',
    accountTitle: 'Create the parent account',
    teacherAccountTitle: 'Create the teacher account',
    teacherConsentTitle: 'Consent for your teacher account',
  },
  {
    language: 'hi',
    verificationTitle: 'अभिभावक सत्यापन',
    accountTitle: 'अभिभावक खाता बनाएं',
    teacherAccountTitle: 'शिक्षक खाता बनाएं',
    teacherConsentTitle: 'शिक्षक खाते के लिए सहमति',
  },
  {
    language: 'es',
    verificationTitle: 'Verificación de padre, madre o tutor',
    accountTitle: 'Crear la cuenta del padre, madre o tutor',
    teacherAccountTitle: 'Crear la cuenta del docente',
    teacherConsentTitle: 'Consentimiento para tu cuenta de docente',
  },
  {
    language: 'fr',
    verificationTitle: 'Vérification du parent ou tuteur',
    accountTitle: 'Créer le compte parent',
    teacherAccountTitle: 'Créer le compte enseignant',
    teacherConsentTitle: 'Consentement pour votre compte enseignant',
  },
  {
    language: 'de',
    verificationTitle: 'Überprüfung der Eltern oder Erziehungsberechtigten',
    accountTitle: 'Elternkonto erstellen',
    teacherAccountTitle: 'Lehrerkonto erstellen',
    teacherConsentTitle: 'Einwilligung für Ihr Lehrerkonto',
  },
  {
    language: 'ar',
    verificationTitle: 'التحقق من ولي الأمر',
    accountTitle: 'إنشاء حساب وليّ الأمر',
    teacherAccountTitle: 'إنشاء حساب المعلم',
    teacherConsentTitle: 'الموافقة على حساب المعلم الخاص بك',
  },
] as const;

describe('FTUE compliance copy guard', () => {
  it.each(supportedLanguages)('returns localized verification, account, and teacher copy for %s', ({ language, verificationTitle, accountTitle, teacherAccountTitle, teacherConsentTitle }) => {
    const verification = getParentVerificationCopy(language);
    const account = getParentAccountCopy(language);
    const teacherAccount = getTeacherAccountCopy(language);
    const teacherConsent = getTeacherConsentCopy(language);

    expect(verification.title).toBe(verificationTitle);
    expect(account.title).toBe(accountTitle);
    expect(teacherAccount.title).toBe(teacherAccountTitle);
    expect(teacherConsent.title).toBe(teacherConsentTitle);
    expect(account.googleButton).toBeTruthy();
    expect(account.magicLinkHint).toBeTruthy();
    expect(account.accountCreatedBody).toContain('{email}');
    expect(teacherAccount.googleButton).toBeTruthy();
    expect(teacherAccount.magicLinkHint).toBeTruthy();
  });

  it('throws for unsupported language', () => {
    expect(() => getParentAccountCopy('pt')).toThrow('Missing compliance copy for language: pt');
    expect(() => getParentVerificationCopy('pt')).toThrow('Missing compliance copy for language: pt');
  });
});