import type { ScenarioQuestionLocaleOverrides } from './scenarioLocales';

export const logicFormalLogicQuestionsLocaleOverrides = {
  "ld-form-812-001": {
    "scenario": {
      "text": {
        "fr": "Consider this argument: (1) All mammals breathe air. (2) Dolphins are mammals. (3) Therefore, dolphins breathe air. Is this argument VALID? Is it SOUND?",
        "ar": "Consider this argument: (1) All mammals breathe air. (2) Dolphins are mammals. (3) Therefore, dolphins breathe air. Is this argument VALID? Is it SOUND?",
        "de": "Consider this argument: (1) All mammals breathe air. (2) Dolphins are mammals. (3) Therefore, dolphins breathe air. Is this argument VALID? Is it SOUND?"
      }
    },
    "challenge": {
      "fr": "Is this argument VALID (correct logical structure)? Is it SOUND (valid + true premises)?",
      "ar": "Is this argument VALID (correct logical structure)? Is it SOUND (valid + true premises)?",
      "de": "Is this argument VALID (correct logical structure)? Is it SOUND (valid + true premises)?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "Can an argument be VALID but NOT SOUND? Create an example with a false premise that leads to a logically valid conclusion.",
            "ar": "Can an argument be VALID but NOT SOUND? Create an example with a false premise that leads to a logically valid conclusion.",
            "de": "Can an argument be VALID but NOT SOUND? Create an example with a false premise that leads to a logically valid conclusion."
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "VALID (the conclusion follows logically from the premises) AND SOUND (all premises are true)",
          "ar": "VALID (the conclusion follows logically from the premises) AND SOUND (all premises are true)",
          "de": "VALID (the conclusion follows logically from the premises) AND SOUND (all premises are true)"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Correct! Valid = the conclusion must follow IF premises are true. Sound = valid + all premises ARE true. This argument is both.",
              "ar": "Correct! Valid = the conclusion must follow IF premises are true. Sound = valid + all premises ARE true. This argument is both.",
              "de": "Correct! Valid = the conclusion must follow IF premises are true. Sound = valid + all premises ARE true. This argument is both."
            }
          },
          "step2": {
            "text": {
              "fr": "The structure is a classic syllogism: All A are B. C is A. Therefore C is B. This is MODUS PONENS applied to sets.",
              "ar": "The structure is a classic syllogism: All A are B. C is A. Therefore C is B. This is MODUS PONENS applied to sets.",
              "de": "The structure is a classic syllogism: All A are B. C is A. Therefore C is B. This is MODUS PONENS applied to sets."
            }
          },
          "step3": {
            "text": {
              "fr": "Notice: even if the argument were about something false ('All X are Y, Z is X, so Z is Y'), it would still be VALID — just not sound.",
              "ar": "Notice: even if the argument were about something false ('All X are Y, Z is X, so Z is Y'), it would still be VALID — just not sound.",
              "de": "Notice: even if the argument were about something false ('All X are Y, Z is X, so Z is Y'), it would still be VALID — just not sound."
            }
          }
        }
      },
      {
        "action": {
          "fr": "VALID but NOT SOUND — because dolphins live in water, not air",
          "ar": "VALID but NOT SOUND — because dolphins live in water, not air",
          "de": "VALID but NOT SOUND — because dolphins live in water, not air"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Actually, dolphins DO breathe air — they surface to breathe through their blowholes. The premises are both true.",
              "ar": "Actually, dolphins DO breathe air — they surface to breathe through their blowholes. The premises are both true.",
              "de": "Actually, dolphins DO breathe air — they surface to breathe through their blowholes. The premises are both true."
            }
          },
          "step2": {
            "text": {
              "fr": "Good conceptual understanding of validity vs. soundness though! If the premise 'dolphins are mammals' were false, the argument would be valid but unsound.",
              "ar": "Good conceptual understanding of validity vs. soundness though! If the premise 'dolphins are mammals' were false, the argument would be valid but unsound.",
              "de": "Good conceptual understanding of validity vs. soundness though! If the premise 'dolphins are mammals' were false, the argument would be valid but unsound."
            }
          },
          "step3": {
            "text": {
              "fr": "This argument IS sound because both premises are factually true AND the logical structure is valid.",
              "ar": "This argument IS sound because both premises are factually true AND the logical structure is valid.",
              "de": "This argument IS sound because both premises are factually true AND the logical structure is valid."
            }
          }
        }
      },
      {
        "action": {
          "fr": "SOUND but NOT VALID — the conclusion is true but doesn't follow from the premises",
          "ar": "SOUND but NOT VALID — the conclusion is true but doesn't follow from the premises",
          "de": "SOUND but NOT VALID — the conclusion is true but doesn't follow from the premises"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Sound requires valid as a condition — you cannot have soundness without validity. If something is sound, it must also be valid.",
              "ar": "Sound requires valid as a condition — you cannot have soundness without validity. If something is sound, it must also be valid.",
              "de": "Sound requires valid as a condition — you cannot have soundness without validity. If something is sound, it must also be valid."
            }
          },
          "step2": {
            "text": {
              "fr": "Remember: VALID = logical structure is correct (if premises true, conclusion must follow). SOUND = valid + all premises actually true.",
              "ar": "Remember: VALID = logical structure is correct (if premises true, conclusion must follow). SOUND = valid + all premises actually true.",
              "de": "Remember: VALID = logical structure is correct (if premises true, conclusion must follow). SOUND = valid + all premises actually true."
            }
          },
          "step3": {
            "text": {
              "fr": "This argument's structure is: All M breathe air. D is M. Therefore D breathes air. Valid by modus ponens. And both premises are true. So: sound.",
              "ar": "This argument's structure is: All M breathe air. D is M. Therefore D breathes air. Valid by modus ponens. And both premises are true. So: sound.",
              "de": "This argument's structure is: All M breathe air. D is M. Therefore D breathes air. Valid by modus ponens. And both premises are true. So: sound."
            }
          }
        }
      }
    ]
  },
  "ld-form-812-002": {
    "scenario": {
      "text": {
        "fr": "Two friends are choosing a film. Rule: 'We watch a film IF it is funny OR it has good reviews.' There are 4 films: (A) funny but bad reviews, (B) not funny but great reviews, (C) not funny and bad reviews, (D) funny and great reviews.",
        "ar": "Two friends are choosing a film. Rule: 'We watch a film IF it is funny OR it has good reviews.' There are 4 films: (A) funny but bad reviews, (B) not funny but great reviews, (C) not funny and bad reviews, (D) funny and great reviews.",
        "de": "Two friends are choosing a film. Rule: 'We watch a film IF it is funny OR it has good reviews.' There are 4 films: (A) funny but bad reviews, (B) not funny but great reviews, (C) not funny and bad reviews, (D) funny and great reviews."
      }
    },
    "challenge": {
      "fr": "Using the OR rule, which films would they watch and which would they skip?",
      "ar": "Using the OR rule, which films would they watch and which would they skip?",
      "de": "Using the OR rule, which films would they watch and which would they skip?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "How is the logical OR different from everyday usage of 'or' (e.g., 'You can have cake OR pie' usually means one, not both)?",
            "ar": "How is the logical OR different from everyday usage of 'or' (e.g., 'You can have cake OR pie' usually means one, not both)?",
            "de": "How is the logical OR different from everyday usage of 'or' (e.g., 'You can have cake OR pie' usually means one, not both)?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Watch A, B, D — skip C. OR means 'at least one condition is true'",
          "ar": "Watch A, B, D — skip C. OR means 'at least one condition is true'",
          "de": "Watch A, B, D — skip C. OR means 'at least one condition is true'"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Perfect! Logical OR is TRUE when AT LEAST ONE condition is satisfied. C fails both — so skip it.",
              "ar": "Perfect! Logical OR is TRUE when AT LEAST ONE condition is satisfied. C fails both — so skip it.",
              "de": "Perfect! Logical OR is TRUE when AT LEAST ONE condition is satisfied. C fails both — so skip it."
            }
          },
          "step2": {
            "text": {
              "fr": "Truth table for OR: T OR T = T, T OR F = T, F OR T = T, F OR F = F. Only BOTH false makes OR false.",
              "ar": "Truth table for OR: T OR T = T, T OR F = T, F OR T = T, F OR F = F. Only BOTH false makes OR false.",
              "de": "Truth table for OR: T OR T = T, T OR F = T, F OR T = T, F OR F = F. Only BOTH false makes OR false."
            }
          },
          "step3": {
            "text": {
              "fr": "Contrast with AND: 'Watch only if funny AND good reviews' would mean only film D qualifies (both conditions must be true).",
              "ar": "Contrast with AND: 'Watch only if funny AND good reviews' would mean only film D qualifies (both conditions must be true).",
              "de": "Contrast with AND: 'Watch only if funny AND good reviews' would mean only film D qualifies (both conditions must be true)."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Watch only D — it is the only film that is BOTH funny and has good reviews",
          "ar": "Watch only D — it is the only film that is BOTH funny and has good reviews",
          "de": "Watch only D — it is the only film that is BOTH funny and has good reviews"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "You applied AND logic, not OR logic. OR means 'at least one'. Only BOTH conditions being false makes OR fail.",
              "ar": "You applied AND logic, not OR logic. OR means 'at least one'. Only BOTH conditions being false makes OR fail.",
              "de": "You applied AND logic, not OR logic. OR means 'at least one'. Only BOTH conditions being false makes OR fail."
            }
          },
          "step2": {
            "text": {
              "fr": "OR vs AND is a critical distinction in logic. A (funny = true) qualifies. B (good reviews = true) qualifies. C (both false) does not.",
              "ar": "OR vs AND is a critical distinction in logic. A (funny = true) qualifies. B (good reviews = true) qualifies. C (both false) does not.",
              "de": "OR vs AND is a critical distinction in logic. A (funny = true) qualifies. B (good reviews = true) qualifies. C (both false) does not."
            }
          },
          "step3": {
            "text": {
              "fr": "Formal logic: P OR Q is false ONLY when both P and Q are false. In all other cases (P true, Q true, or both true), OR is true.",
              "ar": "Formal logic: P OR Q is false ONLY when both P and Q are false. In all other cases (P true, Q true, or both true), OR is true.",
              "de": "Formal logic: P OR Q is false ONLY when both P and Q are false. In all other cases (P true, Q true, or both true), OR is true."
            }
          }
        }
      }
    ]
  },
  "ld-form-812-004": {
    "scenario": {
      "text": {
        "fr": "A child is working on spotting a circular argument / begging the question. The rule is clear and one clue is true.",
        "ar": "A child is working on spotting a circular argument / begging the question. The rule is clear and one clue is true.",
        "de": "A child is working on spotting a circular argument / begging the question. The rule is clear and one clue is true."
      }
    },
    "challenge": {
      "fr": "What is the best logical choice?",
      "ar": "What is the best logical choice?",
      "de": "What is the best logical choice?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "How does logic form help you choose the answer?",
            "ar": "How does logic form help you choose the answer?",
            "de": "How does logic form help you choose the answer?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Use the rule and the true clue to reach the conclusion.",
          "ar": "Use the rule and the true clue to reach the conclusion.",
          "de": "Use the rule and the true clue to reach the conclusion."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "A good choice follows the rule and the clue together.",
              "ar": "A good choice follows the rule and the clue together.",
              "de": "A good choice follows the rule and the clue together."
            }
          },
          "step2": {
            "text": {
              "fr": "The rule and clue fit together, so the conclusion follows.",
              "ar": "The rule and clue fit together, so the conclusion follows.",
              "de": "The rule and clue fit together, so the conclusion follows."
            }
          },
          "step3": {
            "text": {
              "fr": "First, notice the rule in this logic form question.",
              "ar": "First, notice the rule in this logic form question.",
              "de": "First, notice the rule in this logic form question."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Pick the answer that feels easiest.",
          "ar": "Pick the answer that feels easiest.",
          "de": "Pick the answer that feels easiest."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Easy is not always logical. Check the rule first.",
              "ar": "Easy is not always logical. Check the rule first.",
              "de": "Easy is not always logical. Check the rule first."
            }
          },
          "step2": {
            "text": {
              "fr": "Check the rule before you choose; logic needs evidence.",
              "ar": "Check the rule before you choose; logic needs evidence.",
              "de": "Check the rule before you choose; logic needs evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "Then match the true clue to that rule.",
              "ar": "Then match the true clue to that rule.",
              "de": "Then match the true clue to that rule."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Guess without checking the clue.",
          "ar": "Guess without checking the clue.",
          "de": "Guess without checking the clue."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Guessing skips the reasoning step.",
              "ar": "Guessing skips the reasoning step.",
              "de": "Guessing skips the reasoning step."
            }
          },
          "step2": {
            "text": {
              "fr": "Check the rule before you choose; logic needs evidence.",
              "ar": "Check the rule before you choose; logic needs evidence.",
              "de": "Check the rule before you choose; logic needs evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "That gives the most reasonable answer for spotting a circular argument / begging the question.",
              "ar": "That gives the most reasonable answer for spotting a circular argument / begging the question.",
              "de": "That gives the most reasonable answer for spotting a circular argument / begging the question."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Ignore the rule and choose a different path.",
          "ar": "Ignore the rule and choose a different path.",
          "de": "Ignore the rule and choose a different path."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Ignoring the rule changes the logic of the answer.",
              "ar": "Ignoring the rule changes the logic of the answer.",
              "de": "Ignoring the rule changes the logic of the answer."
            }
          },
          "step2": {
            "text": {
              "fr": "A different path can change the meaning of the answer.",
              "ar": "A different path can change the meaning of the answer.",
              "de": "A different path can change the meaning of the answer."
            }
          },
          "step3": {
            "text": {
              "fr": "That gives the most reasonable answer for spotting a circular argument / begging the question.",
              "ar": "That gives the most reasonable answer for spotting a circular argument / begging the question.",
              "de": "That gives the most reasonable answer for spotting a circular argument / begging the question."
            }
          }
        }
      }
    ]
  },
  "ld-form-812-005": {
    "scenario": {
      "text": {
        "fr": "A child is working on formal syllogism with set notation. The rule is clear and one clue is true.",
        "ar": "A child is working on formal syllogism with set notation. The rule is clear and one clue is true.",
        "de": "A child is working on formal syllogism with set notation. The rule is clear and one clue is true."
      }
    },
    "challenge": {
      "fr": "What is the best logical choice?",
      "ar": "What is the best logical choice?",
      "de": "What is the best logical choice?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "How does logic form help you choose the answer?",
            "ar": "How does logic form help you choose the answer?",
            "de": "How does logic form help you choose the answer?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Use the rule and the true clue to reach the conclusion.",
          "ar": "Use the rule and the true clue to reach the conclusion.",
          "de": "Use the rule and the true clue to reach the conclusion."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "A good choice follows the rule and the clue together.",
              "ar": "A good choice follows the rule and the clue together.",
              "de": "A good choice follows the rule and the clue together."
            }
          },
          "step2": {
            "text": {
              "fr": "The rule and clue fit together, so the conclusion follows.",
              "ar": "The rule and clue fit together, so the conclusion follows.",
              "de": "The rule and clue fit together, so the conclusion follows."
            }
          },
          "step3": {
            "text": {
              "fr": "First, notice the rule in this logic form question.",
              "ar": "First, notice the rule in this logic form question.",
              "de": "First, notice the rule in this logic form question."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Pick the answer that feels easiest.",
          "ar": "Pick the answer that feels easiest.",
          "de": "Pick the answer that feels easiest."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Easy is not always logical. Check the rule first.",
              "ar": "Easy is not always logical. Check the rule first.",
              "de": "Easy is not always logical. Check the rule first."
            }
          },
          "step2": {
            "text": {
              "fr": "Check the rule before you choose; logic needs evidence.",
              "ar": "Check the rule before you choose; logic needs evidence.",
              "de": "Check the rule before you choose; logic needs evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "Then match the true clue to that rule.",
              "ar": "Then match the true clue to that rule.",
              "de": "Then match the true clue to that rule."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Guess without checking the clue.",
          "ar": "Guess without checking the clue.",
          "de": "Guess without checking the clue."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Guessing skips the reasoning step.",
              "ar": "Guessing skips the reasoning step.",
              "de": "Guessing skips the reasoning step."
            }
          },
          "step2": {
            "text": {
              "fr": "Check the rule before you choose; logic needs evidence.",
              "ar": "Check the rule before you choose; logic needs evidence.",
              "de": "Check the rule before you choose; logic needs evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "That gives the most reasonable answer for formal syllogism with set notation.",
              "ar": "That gives the most reasonable answer for formal syllogism with set notation.",
              "de": "That gives the most reasonable answer for formal syllogism with set notation."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Ignore the rule and choose a different path.",
          "ar": "Ignore the rule and choose a different path.",
          "de": "Ignore the rule and choose a different path."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Ignoring the rule changes the logic of the answer.",
              "ar": "Ignoring the rule changes the logic of the answer.",
              "de": "Ignoring the rule changes the logic of the answer."
            }
          },
          "step2": {
            "text": {
              "fr": "A different path can change the meaning of the answer.",
              "ar": "A different path can change the meaning of the answer.",
              "de": "A different path can change the meaning of the answer."
            }
          },
          "step3": {
            "text": {
              "fr": "That gives the most reasonable answer for formal syllogism with set notation.",
              "ar": "That gives the most reasonable answer for formal syllogism with set notation.",
              "de": "That gives the most reasonable answer for formal syllogism with set notation."
            }
          }
        }
      }
    ]
  },
  "ld-form-1215-001": {
    "scenario": {
      "text": {
        "fr": "Given: 'If it snows, then school is cancelled.' (P → Q). Which of the following statements is LOGICALLY EQUIVALENT to this (always true at the same time)?",
        "ar": "Given: 'If it snows, then school is cancelled.' (P → Q). Which of the following statements is LOGICALLY EQUIVALENT to this (always true at the same time)?",
        "de": "Given: 'If it snows, then school is cancelled.' (P → Q). Which of the following statements is LOGICALLY EQUIVALENT to this (always true at the same time)?"
      }
    },
    "challenge": {
      "fr": "Which statement is logically equivalent to 'If P then Q'?",
      "ar": "Which statement is logically equivalent to 'If P then Q'?",
      "de": "Which statement is logically equivalent to 'If P then Q'?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "What is the contrapositive rule, and why is P → Q always equivalent to ¬Q → ¬P?",
            "ar": "What is the contrapositive rule, and why is P → Q always equivalent to ¬Q → ¬P?",
            "de": "What is the contrapositive rule, and why is P → Q always equivalent to ¬Q → ¬P?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "'If school is NOT cancelled, then it did NOT snow' (the contrapositive: ¬Q → ¬P)",
          "ar": "'If school is NOT cancelled, then it did NOT snow' (the contrapositive: ¬Q → ¬P)",
          "de": "'If school is NOT cancelled, then it did NOT snow' (the contrapositive: ¬Q → ¬P)"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Perfect! The CONTRAPOSITIVE of 'P → Q' is '¬Q → ¬P'. These two are logically equivalent — they are always true or false together.",
              "ar": "Perfect! The CONTRAPOSITIVE of 'P → Q' is '¬Q → ¬P'. These two are logically equivalent — they are always true or false together.",
              "de": "Perfect! The CONTRAPOSITIVE of 'P → Q' is '¬Q → ¬P'. These two are logically equivalent — they are always true or false together."
            }
          },
          "step2": {
            "text": {
              "fr": "Proof: if school NOT cancelled → it must not have snowed (because snow always cancels school). The contrapositive preserves the logical truth.",
              "ar": "Proof: if school NOT cancelled → it must not have snowed (because snow always cancels school). The contrapositive preserves the logical truth.",
              "de": "Proof: if school NOT cancelled → it must not have snowed (because snow always cancels school). The contrapositive preserves the logical truth."
            }
          },
          "step3": {
            "text": {
              "fr": "The CONVERSE ('Q → P': if school cancelled, then snow) is NOT equivalent. School can cancel for other reasons!",
              "ar": "The CONVERSE ('Q → P': if school cancelled, then snow) is NOT equivalent. School can cancel for other reasons!",
              "de": "The CONVERSE ('Q → P': if school cancelled, then snow) is NOT equivalent. School can cancel for other reasons!"
            }
          }
        }
      },
      {
        "action": {
          "fr": "'If school is cancelled, then it snowed' (the converse: Q → P)",
          "ar": "'If school is cancelled, then it snowed' (the converse: Q → P)",
          "de": "'If school is cancelled, then it snowed' (the converse: Q → P)"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "This is the CONVERSE — not the equivalent. School can cancel for teacher strikes, floods, or other reasons, not just snow.",
              "ar": "This is the CONVERSE — not the equivalent. School can cancel for teacher strikes, floods, or other reasons, not just snow.",
              "de": "This is the CONVERSE — not the equivalent. School can cancel for teacher strikes, floods, or other reasons, not just snow."
            }
          },
          "step2": {
            "text": {
              "fr": "Original: snow → cancellation. Converse: cancellation → snow. These say DIFFERENT things. They are not equivalent.",
              "ar": "Original: snow → cancellation. Converse: cancellation → snow. These say DIFFERENT things. They are not equivalent.",
              "de": "Original: snow → cancellation. Converse: cancellation → snow. These say DIFFERENT things. They are not equivalent."
            }
          },
          "step3": {
            "text": {
              "fr": "The equivalent statement is the CONTRAPOSITIVE: if NOT Q then NOT P. In our case: 'if school NOT cancelled → NOT snowing.'",
              "ar": "The equivalent statement is the CONTRAPOSITIVE: if NOT Q then NOT P. In our case: 'if school NOT cancelled → NOT snowing.'",
              "de": "The equivalent statement is the CONTRAPOSITIVE: if NOT Q then NOT P. In our case: 'if school NOT cancelled → NOT snowing.'"
            }
          }
        }
      },
      {
        "action": {
          "fr": "'If it did NOT snow, then school is NOT cancelled' (the inverse: ¬P → ¬Q)",
          "ar": "'If it did NOT snow, then school is NOT cancelled' (the inverse: ¬P → ¬Q)",
          "de": "'If it did NOT snow, then school is NOT cancelled' (the inverse: ¬P → ¬Q)"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "This is the INVERSE of P → Q, which is ¬P → ¬Q. The inverse is NOT logically equivalent to the original.",
              "ar": "This is the INVERSE of P → Q, which is ¬P → ¬Q. The inverse is NOT logically equivalent to the original.",
              "de": "This is the INVERSE of P → Q, which is ¬P → ¬Q. The inverse is NOT logically equivalent to the original."
            }
          },
          "step2": {
            "text": {
              "fr": "Counter-example: a teacher strikes (not snow) can cancel school. So 'no snow' does NOT guarantee 'school is on'.",
              "ar": "Counter-example: a teacher strikes (not snow) can cancel school. So 'no snow' does NOT guarantee 'school is on'.",
              "de": "Counter-example: a teacher strikes (not snow) can cancel school. So 'no snow' does NOT guarantee 'school is on'."
            }
          },
          "step3": {
            "text": {
              "fr": "P → Q is equivalent to its CONTRAPOSITIVE (¬Q → ¬P) only. Inverse and converse are NOT equivalent to the original.",
              "ar": "P → Q is equivalent to its CONTRAPOSITIVE (¬Q → ¬P) only. Inverse and converse are NOT equivalent to the original.",
              "de": "P → Q is equivalent to its CONTRAPOSITIVE (¬Q → ¬P) only. Inverse and converse are NOT equivalent to the original."
            }
          }
        }
      }
    ]
  },
  "ld-form-1215-002": {
    "scenario": {
      "text": {
        "fr": "A child is working on truth table for complex AND/OR/NOT expression. The rule is clear and one clue is true.",
        "ar": "A child is working on truth table for complex AND/OR/NOT expression. The rule is clear and one clue is true.",
        "de": "A child is working on truth table for complex AND/OR/NOT expression. The rule is clear and one clue is true."
      }
    },
    "challenge": {
      "fr": "What is the best logical choice?",
      "ar": "What is the best logical choice?",
      "de": "What is the best logical choice?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "How does logic form help you choose the answer?",
            "ar": "How does logic form help you choose the answer?",
            "de": "How does logic form help you choose the answer?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Use the rule and the true clue to reach the conclusion.",
          "ar": "Use the rule and the true clue to reach the conclusion.",
          "de": "Use the rule and the true clue to reach the conclusion."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "A good choice follows the rule and the clue together.",
              "ar": "A good choice follows the rule and the clue together.",
              "de": "A good choice follows the rule and the clue together."
            }
          },
          "step2": {
            "text": {
              "fr": "The rule and clue fit together, so the conclusion follows.",
              "ar": "The rule and clue fit together, so the conclusion follows.",
              "de": "The rule and clue fit together, so the conclusion follows."
            }
          },
          "step3": {
            "text": {
              "fr": "First, notice the rule in this logic form question.",
              "ar": "First, notice the rule in this logic form question.",
              "de": "First, notice the rule in this logic form question."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Pick the answer that feels easiest.",
          "ar": "Pick the answer that feels easiest.",
          "de": "Pick the answer that feels easiest."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Easy is not always logical. Check the rule first.",
              "ar": "Easy is not always logical. Check the rule first.",
              "de": "Easy is not always logical. Check the rule first."
            }
          },
          "step2": {
            "text": {
              "fr": "Check the rule before you choose; logic needs evidence.",
              "ar": "Check the rule before you choose; logic needs evidence.",
              "de": "Check the rule before you choose; logic needs evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "Then match the true clue to that rule.",
              "ar": "Then match the true clue to that rule.",
              "de": "Then match the true clue to that rule."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Guess without checking the clue.",
          "ar": "Guess without checking the clue.",
          "de": "Guess without checking the clue."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Guessing skips the reasoning step.",
              "ar": "Guessing skips the reasoning step.",
              "de": "Guessing skips the reasoning step."
            }
          },
          "step2": {
            "text": {
              "fr": "Check the rule before you choose; logic needs evidence.",
              "ar": "Check the rule before you choose; logic needs evidence.",
              "de": "Check the rule before you choose; logic needs evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "That gives the most reasonable answer for truth table for complex AND/OR/NOT expression.",
              "ar": "That gives the most reasonable answer for truth table for complex AND/OR/NOT expression.",
              "de": "That gives the most reasonable answer for truth table for complex AND/OR/NOT expression."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Ignore the rule and choose a different path.",
          "ar": "Ignore the rule and choose a different path.",
          "de": "Ignore the rule and choose a different path."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Ignoring the rule changes the logic of the answer.",
              "ar": "Ignoring the rule changes the logic of the answer.",
              "de": "Ignoring the rule changes the logic of the answer."
            }
          },
          "step2": {
            "text": {
              "fr": "A different path can change the meaning of the answer.",
              "ar": "A different path can change the meaning of the answer.",
              "de": "A different path can change the meaning of the answer."
            }
          },
          "step3": {
            "text": {
              "fr": "That gives the most reasonable answer for truth table for complex AND/OR/NOT expression.",
              "ar": "That gives the most reasonable answer for truth table for complex AND/OR/NOT expression.",
              "de": "That gives the most reasonable answer for truth table for complex AND/OR/NOT expression."
            }
          }
        }
      }
    ]
  },
  "ld-form-1215-003": {
    "scenario": {
      "text": {
        "fr": "A child is working on identifying a circular argument / begging the question. The rule is clear and one clue is true.",
        "ar": "A child is working on identifying a circular argument / begging the question. The rule is clear and one clue is true.",
        "de": "A child is working on identifying a circular argument / begging the question. The rule is clear and one clue is true."
      }
    },
    "challenge": {
      "fr": "What is the best logical choice?",
      "ar": "What is the best logical choice?",
      "de": "What is the best logical choice?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "How does logic form help you choose the answer?",
            "ar": "How does logic form help you choose the answer?",
            "de": "How does logic form help you choose the answer?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Use the rule and the true clue to reach the conclusion.",
          "ar": "Use the rule and the true clue to reach the conclusion.",
          "de": "Use the rule and the true clue to reach the conclusion."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "A good choice follows the rule and the clue together.",
              "ar": "A good choice follows the rule and the clue together.",
              "de": "A good choice follows the rule and the clue together."
            }
          },
          "step2": {
            "text": {
              "fr": "The rule and clue fit together, so the conclusion follows.",
              "ar": "The rule and clue fit together, so the conclusion follows.",
              "de": "The rule and clue fit together, so the conclusion follows."
            }
          },
          "step3": {
            "text": {
              "fr": "First, notice the rule in this logic form question.",
              "ar": "First, notice the rule in this logic form question.",
              "de": "First, notice the rule in this logic form question."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Pick the answer that feels easiest.",
          "ar": "Pick the answer that feels easiest.",
          "de": "Pick the answer that feels easiest."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Easy is not always logical. Check the rule first.",
              "ar": "Easy is not always logical. Check the rule first.",
              "de": "Easy is not always logical. Check the rule first."
            }
          },
          "step2": {
            "text": {
              "fr": "Check the rule before you choose; logic needs evidence.",
              "ar": "Check the rule before you choose; logic needs evidence.",
              "de": "Check the rule before you choose; logic needs evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "Then match the true clue to that rule.",
              "ar": "Then match the true clue to that rule.",
              "de": "Then match the true clue to that rule."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Guess without checking the clue.",
          "ar": "Guess without checking the clue.",
          "de": "Guess without checking the clue."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Guessing skips the reasoning step.",
              "ar": "Guessing skips the reasoning step.",
              "de": "Guessing skips the reasoning step."
            }
          },
          "step2": {
            "text": {
              "fr": "Check the rule before you choose; logic needs evidence.",
              "ar": "Check the rule before you choose; logic needs evidence.",
              "de": "Check the rule before you choose; logic needs evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "That gives the most reasonable answer for identifying a circular argument / begging the question.",
              "ar": "That gives the most reasonable answer for identifying a circular argument / begging the question.",
              "de": "That gives the most reasonable answer for identifying a circular argument / begging the question."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Ignore the rule and choose a different path.",
          "ar": "Ignore the rule and choose a different path.",
          "de": "Ignore the rule and choose a different path."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Ignoring the rule changes the logic of the answer.",
              "ar": "Ignoring the rule changes the logic of the answer.",
              "de": "Ignoring the rule changes the logic of the answer."
            }
          },
          "step2": {
            "text": {
              "fr": "A different path can change the meaning of the answer.",
              "ar": "A different path can change the meaning of the answer.",
              "de": "A different path can change the meaning of the answer."
            }
          },
          "step3": {
            "text": {
              "fr": "That gives the most reasonable answer for identifying a circular argument / begging the question.",
              "ar": "That gives the most reasonable answer for identifying a circular argument / begging the question.",
              "de": "That gives the most reasonable answer for identifying a circular argument / begging the question."
            }
          }
        }
      }
    ]
  },
  "ld-form-1215-004": {
    "scenario": {
      "text": {
        "fr": "A child is working on quantifier logic — \"All\", \"Some\", \"None\". The rule is clear and one clue is true.",
        "ar": "A child is working on quantifier logic — \"All\", \"Some\", \"None\". The rule is clear and one clue is true.",
        "de": "A child is working on quantifier logic — \"All\", \"Some\", \"None\". The rule is clear and one clue is true."
      }
    },
    "challenge": {
      "fr": "What is the best logical choice?",
      "ar": "What is the best logical choice?",
      "de": "What is the best logical choice?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "How does logic form help you choose the answer?",
            "ar": "How does logic form help you choose the answer?",
            "de": "How does logic form help you choose the answer?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Use the rule and the true clue to reach the conclusion.",
          "ar": "Use the rule and the true clue to reach the conclusion.",
          "de": "Use the rule and the true clue to reach the conclusion."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "A good choice follows the rule and the clue together.",
              "ar": "A good choice follows the rule and the clue together.",
              "de": "A good choice follows the rule and the clue together."
            }
          },
          "step2": {
            "text": {
              "fr": "The rule and clue fit together, so the conclusion follows.",
              "ar": "The rule and clue fit together, so the conclusion follows.",
              "de": "The rule and clue fit together, so the conclusion follows."
            }
          },
          "step3": {
            "text": {
              "fr": "First, notice the rule in this logic form question.",
              "ar": "First, notice the rule in this logic form question.",
              "de": "First, notice the rule in this logic form question."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Pick the answer that feels easiest.",
          "ar": "Pick the answer that feels easiest.",
          "de": "Pick the answer that feels easiest."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Easy is not always logical. Check the rule first.",
              "ar": "Easy is not always logical. Check the rule first.",
              "de": "Easy is not always logical. Check the rule first."
            }
          },
          "step2": {
            "text": {
              "fr": "Check the rule before you choose; logic needs evidence.",
              "ar": "Check the rule before you choose; logic needs evidence.",
              "de": "Check the rule before you choose; logic needs evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "Then match the true clue to that rule.",
              "ar": "Then match the true clue to that rule.",
              "de": "Then match the true clue to that rule."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Guess without checking the clue.",
          "ar": "Guess without checking the clue.",
          "de": "Guess without checking the clue."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Guessing skips the reasoning step.",
              "ar": "Guessing skips the reasoning step.",
              "de": "Guessing skips the reasoning step."
            }
          },
          "step2": {
            "text": {
              "fr": "Check the rule before you choose; logic needs evidence.",
              "ar": "Check the rule before you choose; logic needs evidence.",
              "de": "Check the rule before you choose; logic needs evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "That gives the most reasonable answer for quantifier logic — \"All\", \"Some\", \"None\".",
              "ar": "That gives the most reasonable answer for quantifier logic — \"All\", \"Some\", \"None\".",
              "de": "That gives the most reasonable answer for quantifier logic — \"All\", \"Some\", \"None\"."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Ignore the rule and choose a different path.",
          "ar": "Ignore the rule and choose a different path.",
          "de": "Ignore the rule and choose a different path."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Ignoring the rule changes the logic of the answer.",
              "ar": "Ignoring the rule changes the logic of the answer.",
              "de": "Ignoring the rule changes the logic of the answer."
            }
          },
          "step2": {
            "text": {
              "fr": "A different path can change the meaning of the answer.",
              "ar": "A different path can change the meaning of the answer.",
              "de": "A different path can change the meaning of the answer."
            }
          },
          "step3": {
            "text": {
              "fr": "That gives the most reasonable answer for quantifier logic — \"All\", \"Some\", \"None\".",
              "ar": "That gives the most reasonable answer for quantifier logic — \"All\", \"Some\", \"None\".",
              "de": "That gives the most reasonable answer for quantifier logic — \"All\", \"Some\", \"None\"."
            }
          }
        }
      }
    ]
  },
  "ld-form-1215-005": {
    "scenario": {
      "text": {
        "fr": "A child is working on disjunctive syllogism applied to real decision. The rule is clear and one clue is true.",
        "ar": "A child is working on disjunctive syllogism applied to real decision. The rule is clear and one clue is true.",
        "de": "A child is working on disjunctive syllogism applied to real decision. The rule is clear and one clue is true."
      }
    },
    "challenge": {
      "fr": "What is the best logical choice?",
      "ar": "What is the best logical choice?",
      "de": "What is the best logical choice?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "How does logic form help you choose the answer?",
            "ar": "How does logic form help you choose the answer?",
            "de": "How does logic form help you choose the answer?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Use the rule and the true clue to reach the conclusion.",
          "ar": "Use the rule and the true clue to reach the conclusion.",
          "de": "Use the rule and the true clue to reach the conclusion."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "A good choice follows the rule and the clue together.",
              "ar": "A good choice follows the rule and the clue together.",
              "de": "A good choice follows the rule and the clue together."
            }
          },
          "step2": {
            "text": {
              "fr": "The rule and clue fit together, so the conclusion follows.",
              "ar": "The rule and clue fit together, so the conclusion follows.",
              "de": "The rule and clue fit together, so the conclusion follows."
            }
          },
          "step3": {
            "text": {
              "fr": "First, notice the rule in this logic form question.",
              "ar": "First, notice the rule in this logic form question.",
              "de": "First, notice the rule in this logic form question."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Pick the answer that feels easiest.",
          "ar": "Pick the answer that feels easiest.",
          "de": "Pick the answer that feels easiest."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Easy is not always logical. Check the rule first.",
              "ar": "Easy is not always logical. Check the rule first.",
              "de": "Easy is not always logical. Check the rule first."
            }
          },
          "step2": {
            "text": {
              "fr": "Check the rule before you choose; logic needs evidence.",
              "ar": "Check the rule before you choose; logic needs evidence.",
              "de": "Check the rule before you choose; logic needs evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "Then match the true clue to that rule.",
              "ar": "Then match the true clue to that rule.",
              "de": "Then match the true clue to that rule."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Guess without checking the clue.",
          "ar": "Guess without checking the clue.",
          "de": "Guess without checking the clue."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Guessing skips the reasoning step.",
              "ar": "Guessing skips the reasoning step.",
              "de": "Guessing skips the reasoning step."
            }
          },
          "step2": {
            "text": {
              "fr": "Check the rule before you choose; logic needs evidence.",
              "ar": "Check the rule before you choose; logic needs evidence.",
              "de": "Check the rule before you choose; logic needs evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "That gives the most reasonable answer for disjunctive syllogism applied to real decision.",
              "ar": "That gives the most reasonable answer for disjunctive syllogism applied to real decision.",
              "de": "That gives the most reasonable answer for disjunctive syllogism applied to real decision."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Ignore the rule and choose a different path.",
          "ar": "Ignore the rule and choose a different path.",
          "de": "Ignore the rule and choose a different path."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Ignoring the rule changes the logic of the answer.",
              "ar": "Ignoring the rule changes the logic of the answer.",
              "de": "Ignoring the rule changes the logic of the answer."
            }
          },
          "step2": {
            "text": {
              "fr": "A different path can change the meaning of the answer.",
              "ar": "A different path can change the meaning of the answer.",
              "de": "A different path can change the meaning of the answer."
            }
          },
          "step3": {
            "text": {
              "fr": "That gives the most reasonable answer for disjunctive syllogism applied to real decision.",
              "ar": "That gives the most reasonable answer for disjunctive syllogism applied to real decision.",
              "de": "That gives the most reasonable answer for disjunctive syllogism applied to real decision."
            }
          }
        }
      }
    ]
  }
} as const satisfies Record<string, ScenarioQuestionLocaleOverrides>;
