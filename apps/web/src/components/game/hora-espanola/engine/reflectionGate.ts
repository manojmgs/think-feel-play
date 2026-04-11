import type { ErrorSubType, LocalizedText, ReflectionEvent, ReflectionGateContext, SkillTag } from '../types/core';

export const INITIAL_REFLECTION_CONTEXT: ReflectionGateContext = {
  state: 'idle',
  retryCount: 0,
  currentErrorSubType: undefined,
  currentSkillTag: undefined,
  guidedSolutionShown: false,
  transferQuestionId: undefined,
};

export interface ReflectionPromptPack {
  notice: LocalizedText;
  explain: LocalizedText;
  fix: LocalizedText;
  transfer: LocalizedText;
}

const DEFAULT_PROMPTS: ReflectionPromptPack = {
  notice: {
    en: 'You are close. Let’s look at one part together.',
    hi: 'तुम करीब हो। चलो एक हिस्सा साथ में देखते हैं।',
  },
  explain: {
    en: 'The long hand tells minutes. The short hand tells the hour.',
    hi: 'लंबा हाथ मिनट बताता है। छोटा हाथ घंटा बताता है।',
  },
  fix: {
    en: 'Try the same idea again. You have this.',
    hi: 'वही बात फिर से आज़माओ। तुम कर सकते हो।',
  },
  transfer: {
    en: 'Great effort. Let’s try one more like it.',
    hi: 'बहुत अच्छी कोशिश। अब एक और ऐसा सवाल करते हैं।',
  },
};

const PROMPTS_BY_SUBTYPE: Partial<Record<ErrorSubType, ReflectionPromptPack>> = {
  hour_lagging: {
    notice: {
      en: 'Look closely at the short hand. Is it still before the next number?',
      hi: 'छोटे हाथ को ध्यान से देखो। क्या वह अभी अगले नंबर से पहले है?',
    },
    explain: {
      en: 'When the long hand passes 6, the short hand moves past the hour. It is still on the hour that just happened.',
      hi: 'जब लंबा हाथ 6 के बाद जाता है, छोटा हाथ अगले घंटे की तरफ बढ़ता है। लेकिन समय अभी वही होता है जो अभी-अभी गुज़रा है।',
    },
    fix: {
      en: 'Move the short hand a little back and check the long hand too.',
      hi: 'छोटे हाथ को थोड़ा पीछे लाओ और लंबे हाथ को भी देखो।',
    },
    transfer: {
      en: 'Nice work. Let’s try another between-the-numbers clock.',
      hi: 'अच्छा काम। अब एक और बीच वाले हाथ की घड़ी देखते हैं।',
    },
  },
  hour_ahead: {
    notice: {
      en: 'The short hand has not reached the next hour yet.',
      hi: 'छोटा हाथ अभी अगले घंटे तक पहुँचा नहीं है।',
    },
    explain: {
      en: 'The hour changes only after the long hand reaches 12 again.',
      hi: 'घंटा तभी बदलता है जब लंबा हाथ फिर से 12 पर पहुँचता है।',
    },
    fix: {
      en: 'Keep the short hand on its journey, not at the finish line.',
      hi: 'छोटे हाथ को रास्ते में रखो, मंज़िल पर नहीं।',
    },
    transfer: {
      en: 'You are learning this well. Try one more.',
      hi: 'तुम इसे अच्छी तरह सीख रहे हो। एक और करो।',
    },
  },
  minute_off_by_5: {
    notice: {
      en: 'Let’s count by 5 together around the clock.',
      hi: 'चलो घड़ी पर 5-5 करके साथ में गिनते हैं।',
    },
    explain: {
      en: 'Each big number on the clock stands for 5 minutes.',
      hi: 'घड़ी का हर बड़ा नंबर 5 मिनट दिखाता है।',
    },
    fix: {
      en: 'Count 5, 10, 15, 20 as you move your finger around.',
      hi: 'उंगली घुमाते हुए 5, 10, 15, 20 गिनो।',
    },
    transfer: {
      en: 'Great effort. One more 5-minute clock.',
      hi: 'बहुत अच्छी कोशिश। अब एक और 5-मिनट वाली घड़ी।',
    },
  },
  between_numbers_misread: {
    notice: {
      en: 'The short hand is between two numbers. Which hour just passed?',
      hi: 'छोटा हाथ दो नंबरों के बीच है। अभी कौन सा घंटा गुज़रा है?',
    },
    explain: {
      en: 'When the short hand is between 2 and 3, it is still 2-something until the long hand returns to 12.',
      hi: 'जब छोटा हाथ 2 और 3 के बीच होता है, तब समय 2-कुछ होता है, जब तक लंबा हाथ फिर 12 पर न आ जाए।',
    },
    fix: {
      en: 'Say the hour that already happened, then check the minutes.',
      hi: 'पहले वह घंटा बोलो जो हो चुका है, फिर मिनट देखो।',
    },
    transfer: {
      en: 'Now try another clock with the short hand between numbers.',
      hi: 'अब एक और ऐसी घड़ी करो जिसमें छोटा हाथ बीच में है।',
    },
  },

  // ── Level 9 second-hand reflection prompts ──────────────────────────────────
  second_off_by_5: {
    notice: {
      en: 'You were close! The second hand landed on a 5-second mark — one step off.',
      hi: 'तुम बिल्कुल करीब थे! सेकंड हाथ एक 5-सेकंड निशान पर था — एक कदम का फ़र्क।',
    },
    explain: {
      en: 'Each big number = 5 seconds. To get 17 seconds, go to the 3 (=15) then add 2 small ticks.',
      hi: 'हर बड़ा नंबर = 5 सेकंड। 17 सेकंड के लिए, 3 (=15) पर जाओ फिर 2 छोटे टिक जोड़ो।',
    },
    fix: {
      en: 'Find the nearest 5-second mark, then count the small ticks after it.',
      hi: 'नज़दीकी 5-सेकंड निशान खोजो, फिर उसके बाद छोटे टिक गिनो।',
    },
    transfer: {
      en: 'Try placing the second hand at a new exact second. You can do this!',
      hi: 'सेकंड हाथ को एक नई सटीक जगह रखो। तुम यह कर सकते हो!',
    },
  },

  second_off_by_1: {
    notice: {
      en: 'Almost! Just 1 or 2 small ticks off.',
      hi: 'लगभग! बस 1 या 2 छोटे टिक का फ़र्क।',
    },
    explain: {
      en: 'Every small tick between the big numbers is exactly 1 second. Count them carefully.',
      hi: 'बड़े नंबरों के बीच हर छोटा टिक ठीक 1 सेकंड है। ध्यान से गिनो।',
    },
    fix: {
      en: 'Start from the number before the target and count each small tick one by one.',
      hi: 'लक्ष्य से पहले के नंबर से शुरू करो और एक-एक छोटा टिक गिनो।',
    },
    transfer: {
      en: 'Great attention to detail! One more precision second placement.',
      hi: 'बहुत अच्छी बारीकी! एक और सटीक सेकंड जगह लगाओ।',
    },
  },

  second_hand_confusion: {
    notice: {
      en: 'Did you move the right hand? The THIN one is the second hand.',
      hi: 'क्या तुमने सही हाथ हिलाया? पतला वाला सेकंड हाथ है।',
    },
    explain: {
      en: 'Three hands, three jobs: short=hours, long=minutes, thin=seconds. The thin second hand moves the fastest!',
      hi: 'तीन हाथ, तीन काम: छोटा=घंटे, लंबा=मिनट, पतला=सेकंड। पतला सेकंड हाथ सबसे तेज़ चलता है!',
    },
    fix: {
      en: 'Find the thin hand and drag it to the second you need.',
      hi: 'पतला हाथ खोजो और उसे वहाँ खींचो जहाँ सेकंड चाहिए।',
    },
    transfer: {
      en: 'Now find the thin second hand and place it correctly.',
      hi: 'अब पतला सेकंड हाथ खोजो और सही जगह रखो।',
    },
  },
};

export function getReflectionPrompts(errorSubType?: ErrorSubType): ReflectionPromptPack {
  return PROMPTS_BY_SUBTYPE[errorSubType ?? 'hour_lagging'] ?? DEFAULT_PROMPTS;
}

export function reduceReflectionGate(ctx: ReflectionGateContext, event: ReflectionEvent): ReflectionGateContext {
  switch (ctx.state) {
    case 'idle':
      if (event.type === 'INCORRECT_ANSWER') {
        return {
          state: 'notice',
          retryCount: 0,
          currentErrorSubType: event.errorSubType,
          currentSkillTag: event.skillTag,
          guidedSolutionShown: false,
          transferQuestionId: undefined,
        };
      }
      return ctx;

    case 'notice':
      if (event.type === 'OBSERVATION_SELECTED') {
        return { ...ctx, state: 'explain' };
      }
      if (event.type === 'RESET') return INITIAL_REFLECTION_CONTEXT;
      return ctx;

    case 'explain':
      if (event.type === 'EXPLANATION_ACKNOWLEDGED') {
        return { ...ctx, state: 'fix_attempt' };
      }
      if (event.type === 'RESET') return INITIAL_REFLECTION_CONTEXT;
      return ctx;

    case 'fix_attempt':
      if (event.type === 'RETRY_CORRECT') {
        return { ...ctx, state: 'transfer' };
      }
      if (event.type === 'RETRY_INCORRECT') {
        const retryCount = ctx.retryCount + 1;
        if (retryCount >= 3) {
          return { ...ctx, retryCount, guidedSolutionShown: true, state: 'transfer' };
        }
        return { ...ctx, retryCount };
      }
      if (event.type === 'TRANSFER_READY') {
        return { ...ctx, transferQuestionId: event.questionId };
      }
      if (event.type === 'RESET') return INITIAL_REFLECTION_CONTEXT;
      return ctx;

    case 'transfer':
      if (event.type === 'TRANSFER_READY') {
        return { ...ctx, transferQuestionId: event.questionId };
      }
      if (event.type === 'TRANSFER_COMPLETE') {
        return { ...ctx, state: 'complete' };
      }
      if (event.type === 'RESET') return INITIAL_REFLECTION_CONTEXT;
      return ctx;

    case 'complete':
      if (event.type === 'RESET') {
        return INITIAL_REFLECTION_CONTEXT;
      }
      return INITIAL_REFLECTION_CONTEXT;

    default:
      return ctx;
  }
}

export function createIncorrectAnswerEvent(errorSubType: ErrorSubType | undefined, skillTag: SkillTag): ReflectionEvent {
  return {
    type: 'INCORRECT_ANSWER',
    errorSubType,
    skillTag,
  };
}

