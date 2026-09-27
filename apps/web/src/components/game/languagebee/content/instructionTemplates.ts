// @languagebee-mode
/**
 * LanguageBee — task instruction templates (C3).
 *
 * Tasks reference a template id; the text is translated once (all support
 * languages) in i18n. Each template declares which response modes it fits.
 */
import type { TaskResponseMode } from '../types/skillEvidence';
import { tUI, type LanguageBeeUIKey } from '../i18n/i18n';

export interface InstructionTemplate {
  readonly uiKey: LanguageBeeUIKey;
  readonly responseModes: readonly TaskResponseMode[];
}

export const INSTRUCTION_TEMPLATES: Readonly<Record<string, InstructionTemplate>> = {
  'listen-and-choose': { uiKey: 'instr_listenAndChoose', responseModes: ['tap'] },
  'read-and-choose': { uiKey: 'instr_readAndChoose', responseModes: ['tap'] },
  'say-it': { uiKey: 'instr_sayIt', responseModes: ['voice'] },
  'answer-out-loud': { uiKey: 'instr_answerOutLoud', responseModes: ['voice'] },
  'write-it': { uiKey: 'instr_writeIt', responseModes: ['text'] },
  'chat-reply': { uiKey: 'instr_chatReply', responseModes: ['text'] },
  'explain-in-your-language': { uiKey: 'instr_explainInYourLanguage', responseModes: ['text', 'voice'] },
  'say-it-simply': { uiKey: 'instr_sayItSimply', responseModes: ['text', 'voice'] },
};

/** Instruction text in the child's support language. */
export function instructionText(instructionKey: string, supportLanguage: string): string | null {
  const template = INSTRUCTION_TEMPLATES[instructionKey];
  return template ? tUI(template.uiKey, supportLanguage) : null;
}
