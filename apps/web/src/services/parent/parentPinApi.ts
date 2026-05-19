import { ApiClient } from '@/services/api/ApiClient';

export type SecurityQuestionDraft = { question: Record<string, string>; answer: string };

export async function setParentPinOnServer(pin: string) {
  return ApiClient.parentPin.setPin({ pin });
}

export async function getParentPinStatusFromServer() {
  return ApiClient.parentPin.getStatus();
}

export async function setSecurityQuestionsOnServer(qa: SecurityQuestionDraft[]) {
  return ApiClient.parentPin.setSecurityQuestions({
    questions: qa.map((q) => ({ question_i18n: q.question, answer: q.answer })),
  });
}

export async function getSecurityQuestionsFromServer(params: { language: string }) {
  return ApiClient.parentPin.getSecurityQuestions(params);
}

export async function verifySecurityAnswersOnServer(params: { answers: Array<{ id: number; answer: string }> }) {
  void params;
  return { data: null, error: 'Use recovery session verification instead', status: 410 } as const;
}

export async function clearSecurityQuestionsOnServer() {
  return ApiClient.parentPin.clearSecurityQuestions();
}
