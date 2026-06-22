import type { ScenarioQuestionLocaleOverrides } from './scenarioLocales';

export const logicAdvancedReasoningQuestionsLocaleOverrides = {
  "ld-ded-812-001": {
    "scenario": {
      "text": {
        "fr": "A library has three rules: (1) Books in the red section are always non-fiction. (2) Maya's book is in the red section. (3) The book about Egyptian history is in the red section. Without looking at the books, what can we conclude?",
        "ar": "A library has three rules: (1) Books in the red section are always non-fiction. (2) Maya's book is in the red section. (3) The book about Egyptian history is in the red section. Without looking at the books, what can we conclude?",
        "de": "A library has three rules: (1) Books in the red section are always non-fiction. (2) Maya's book is in the red section. (3) The book about Egyptian history is in the red section. Without looking at the books, what can we conclude?"
      }
    },
    "challenge": {
      "fr": "What can we CERTAINLY conclude from these rules alone, without additional information?",
      "ar": "What can we CERTAINLY conclude from these rules alone, without additional information?",
      "de": "What can we CERTAINLY conclude from these rules alone, without additional information?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "What makes deductive conclusions 'certain' while inductive conclusions are only 'probable'?",
            "ar": "What makes deductive conclusions 'certain' while inductive conclusions are only 'probable'?",
            "de": "What makes deductive conclusions 'certain' while inductive conclusions are only 'probable'?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Maya's book is non-fiction AND the Egyptian history book is non-fiction — both follow necessarily from Rule 1",
          "ar": "Maya's book is non-fiction AND the Egyptian history book is non-fiction — both follow necessarily from Rule 1",
          "de": "Maya's book is non-fiction AND the Egyptian history book is non-fiction — both follow necessarily from Rule 1"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Perfect deduction! Rule 1 applies to ALL red books. Books 2 and 3 are both in the red section. Therefore, they are both non-fiction. Certain, not guesswork.",
              "ar": "Perfect deduction! Rule 1 applies to ALL red books. Books 2 and 3 are both in the red section. Therefore, they are both non-fiction. Certain, not guesswork.",
              "de": "Perfect deduction! Rule 1 applies to ALL red books. Books 2 and 3 are both in the red section. Therefore, they are both non-fiction. Certain, not guesswork."
            }
          },
          "step2": {
            "text": {
              "fr": "Deductive reasoning: from a general rule + specific fact → necessary conclusion. The rule guarantees the conclusion — no exceptions possible.",
              "ar": "Deductive reasoning: from a general rule + specific fact → necessary conclusion. The rule guarantees the conclusion — no exceptions possible.",
              "de": "Deductive reasoning: from a general rule + specific fact → necessary conclusion. The rule guarantees the conclusion — no exceptions possible."
            }
          },
          "step3": {
            "text": {
              "fr": "This is the power of deduction: IF the rule is true AND the specific facts are true, the conclusion MUST follow. No uncertainty!",
              "ar": "This is the power of deduction: IF the rule is true AND the specific facts are true, the conclusion MUST follow. No uncertainty!",
              "de": "This is the power of deduction: IF the rule is true AND the specific facts are true, the conclusion MUST follow. No uncertainty!"
            }
          }
        }
      },
      {
        "action": {
          "fr": "Maya's book is probably non-fiction, but we need to check to be sure",
          "ar": "Maya's book is probably non-fiction, but we need to check to be sure",
          "de": "Maya's book is probably non-fiction, but we need to check to be sure"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "This is thinking inductively, not deductively! The rule states ALL red-section books are non-fiction — no checking needed.",
              "ar": "This is thinking inductively, not deductively! The rule states ALL red-section books are non-fiction — no checking needed.",
              "de": "This is thinking inductively, not deductively! The rule states ALL red-section books are non-fiction — no checking needed."
            }
          },
          "step2": {
            "text": {
              "fr": "Deduction derives certainty from rules. Rule 1 is universal ('always'). Maya's book is in scope. Conclusion is CERTAIN, not probable.",
              "ar": "Deduction derives certainty from rules. Rule 1 is universal ('always'). Maya's book is in scope. Conclusion is CERTAIN, not probable.",
              "de": "Deduction derives certainty from rules. Rule 1 is universal ('always'). Maya's book is in scope. Conclusion is CERTAIN, not probable."
            }
          },
          "step3": {
            "text": {
              "fr": "Induction: 'probably' from evidence. Deduction: 'certainly' from rules. If the rule says ALL, then specific cases MUST follow.",
              "ar": "Induction: 'probably' from evidence. Deduction: 'certainly' from rules. If the rule says ALL, then specific cases MUST follow.",
              "de": "Induction: 'probably' from evidence. Deduction: 'certainly' from rules. If the rule says ALL, then specific cases MUST follow."
            }
          }
        }
      }
    ]
  },
  "ld-ded-812-002": {
    "scenario": {
      "text": {
        "fr": "A child is working on detective reasoning from clues. The rule is clear and one clue is true.",
        "ar": "A child is working on detective reasoning from clues. The rule is clear and one clue is true.",
        "de": "A child is working on detective reasoning from clues. The rule is clear and one clue is true."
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
            "fr": "How does rule clue help you choose the answer?",
            "ar": "How does rule clue help you choose the answer?",
            "de": "How does rule clue help you choose the answer?"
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
              "fr": "First, notice the rule in this rule clue question.",
              "ar": "First, notice the rule in this rule clue question.",
              "de": "First, notice the rule in this rule clue question."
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
              "fr": "That gives the most reasonable answer for detective reasoning from clues.",
              "ar": "That gives the most reasonable answer for detective reasoning from clues.",
              "de": "That gives the most reasonable answer for detective reasoning from clues."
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
              "fr": "That gives the most reasonable answer for detective reasoning from clues.",
              "ar": "That gives the most reasonable answer for detective reasoning from clues.",
              "de": "That gives the most reasonable answer for detective reasoning from clues."
            }
          }
        }
      }
    ]
  },
  "ld-ded-812-003": {
    "scenario": {
      "text": {
        "fr": "A child is working on scientific prediction from known law. The rule is clear and one clue is true.",
        "ar": "A child is working on scientific prediction from known law. The rule is clear and one clue is true.",
        "de": "A child is working on scientific prediction from known law. The rule is clear and one clue is true."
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
            "fr": "How does rule clue help you choose the answer?",
            "ar": "How does rule clue help you choose the answer?",
            "de": "How does rule clue help you choose the answer?"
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
              "fr": "First, notice the rule in this rule clue question.",
              "ar": "First, notice the rule in this rule clue question.",
              "de": "First, notice the rule in this rule clue question."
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
              "fr": "That gives the most reasonable answer for scientific prediction from known law.",
              "ar": "That gives the most reasonable answer for scientific prediction from known law.",
              "de": "That gives the most reasonable answer for scientific prediction from known law."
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
              "fr": "That gives the most reasonable answer for scientific prediction from known law.",
              "ar": "That gives the most reasonable answer for scientific prediction from known law.",
              "de": "That gives the most reasonable answer for scientific prediction from known law."
            }
          }
        }
      }
    ]
  },
  "ld-ded-812-004": {
    "scenario": {
      "text": {
        "fr": "A child is working on deduction from two if-then rules. The rule is clear and one clue is true.",
        "ar": "A child is working on deduction from two if-then rules. The rule is clear and one clue is true.",
        "de": "A child is working on deduction from two if-then rules. The rule is clear and one clue is true."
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
            "fr": "How does rule clue help you choose the answer?",
            "ar": "How does rule clue help you choose the answer?",
            "de": "How does rule clue help you choose the answer?"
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
              "fr": "First, notice the rule in this rule clue question.",
              "ar": "First, notice the rule in this rule clue question.",
              "de": "First, notice the rule in this rule clue question."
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
              "fr": "That gives the most reasonable answer for deduction from two if-then rules.",
              "ar": "That gives the most reasonable answer for deduction from two if-then rules.",
              "de": "That gives the most reasonable answer for deduction from two if-then rules."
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
              "fr": "That gives the most reasonable answer for deduction from two if-then rules.",
              "ar": "That gives the most reasonable answer for deduction from two if-then rules.",
              "de": "That gives the most reasonable answer for deduction from two if-then rules."
            }
          }
        }
      }
    ]
  },
  "ld-ded-812-005": {
    "scenario": {
      "text": {
        "fr": "A child is working on eliminating possibilities — logic grid puzzle. The rule is clear and one clue is true.",
        "ar": "A child is working on eliminating possibilities — logic grid puzzle. The rule is clear and one clue is true.",
        "de": "A child is working on eliminating possibilities — logic grid puzzle. The rule is clear and one clue is true."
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
            "fr": "How does rule clue help you choose the answer?",
            "ar": "How does rule clue help you choose the answer?",
            "de": "How does rule clue help you choose the answer?"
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
              "fr": "First, notice the rule in this rule clue question.",
              "ar": "First, notice the rule in this rule clue question.",
              "de": "First, notice the rule in this rule clue question."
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
              "fr": "That gives the most reasonable answer for eliminating possibilities — logic grid puzzle.",
              "ar": "That gives the most reasonable answer for eliminating possibilities — logic grid puzzle.",
              "de": "That gives the most reasonable answer for eliminating possibilities — logic grid puzzle."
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
              "fr": "That gives the most reasonable answer for eliminating possibilities — logic grid puzzle.",
              "ar": "That gives the most reasonable answer for eliminating possibilities — logic grid puzzle.",
              "de": "That gives the most reasonable answer for eliminating possibilities — logic grid puzzle."
            }
          }
        }
      }
    ]
  },
  "ld-ded-1215-001": {
    "scenario": {
      "text": {
        "fr": "Known facts: (1) All phones in the tech lab are checked in at the front desk. (2) Priya's phone was NOT checked in at the front desk. (3) Omar's phone was checked in at the front desk. Using only deduction, what can we conclude?",
        "ar": "Known facts: (1) All phones in the tech lab are checked in at the front desk. (2) Priya's phone was NOT checked in at the front desk. (3) Omar's phone was checked in at the front desk. Using only deduction, what can we conclude?",
        "de": "Known facts: (1) All phones in the tech lab are checked in at the front desk. (2) Priya's phone was NOT checked in at the front desk. (3) Omar's phone was checked in at the front desk. Using only deduction, what can we conclude?"
      }
    },
    "challenge": {
      "fr": "What can we CERTAINLY conclude about Priya and Omar? What logical rule applies?",
      "ar": "What can we CERTAINLY conclude about Priya and Omar? What logical rule applies?",
      "de": "What can we CERTAINLY conclude about Priya and Omar? What logical rule applies?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "Omar's phone being checked in means he COULD be in the lab. But does it PROVE he is? Explain the difference between sufficient and necessary conditions here.",
            "ar": "Omar's phone being checked in means he COULD be in the lab. But does it PROVE he is? Explain the difference between sufficient and necessary conditions here.",
            "de": "Omar's phone being checked in means he COULD be in the lab. But does it PROVE he is? Explain the difference between sufficient and necessary conditions here."
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Priya's phone is NOT in the tech lab (modus tollens). Omar's phone MIGHT be in the lab — but it is not guaranteed",
          "ar": "Priya's phone is NOT in the tech lab (modus tollens). Omar's phone MIGHT be in the lab — but it is not guaranteed",
          "de": "Priya's phone is NOT in the tech lab (modus tollens). Omar's phone MIGHT be in the lab — but it is not guaranteed"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Sharp! For Priya: rule says IF in lab → checked in. Priya NOT checked in → THEREFORE NOT in lab. This is MODUS TOLLENS (¬Q → ¬P).",
              "ar": "Sharp! For Priya: rule says IF in lab → checked in. Priya NOT checked in → THEREFORE NOT in lab. This is MODUS TOLLENS (¬Q → ¬P).",
              "de": "Sharp! For Priya: rule says IF in lab → checked in. Priya NOT checked in → THEREFORE NOT in lab. This is MODUS TOLLENS (¬Q → ¬P)."
            }
          },
          "step2": {
            "text": {
              "fr": "For Omar: he IS checked in, which is a necessary condition for being in the lab. But we don't know if he's actually there — maybe he checked in and left.",
              "ar": "For Omar: he IS checked in, which is a necessary condition for being in the lab. But we don't know if he's actually there — maybe he checked in and left.",
              "de": "For Omar: he IS checked in, which is a necessary condition for being in the lab. But we don't know if he's actually there — maybe he checked in and left."
            }
          },
          "step3": {
            "text": {
              "fr": "Deduction is powerful but has limits: we can only conclude what the rules and facts logically guarantee — nothing more.",
              "ar": "Deduction is powerful but has limits: we can only conclude what the rules and facts logically guarantee — nothing more.",
              "de": "Deduction is powerful but has limits: we can only conclude what the rules and facts logically guarantee — nothing more."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Both Priya and Omar are in the tech lab — Omar is checked in and Priya could have used a different entry",
          "ar": "Both Priya and Omar are in the tech lab — Omar is checked in and Priya could have used a different entry",
          "de": "Both Priya and Omar are in the tech lab — Omar is checked in and Priya could have used a different entry"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "We cannot speculate beyond the rules. The rule says ALL phones in the lab are checked in. Priya's is not → logically, her phone is not in the lab.",
              "ar": "We cannot speculate beyond the rules. The rule says ALL phones in the lab are checked in. Priya's is not → logically, her phone is not in the lab.",
              "de": "We cannot speculate beyond the rules. The rule says ALL phones in the lab are checked in. Priya's is not → logically, her phone is not in the lab."
            }
          },
          "step2": {
            "text": {
              "fr": "Adding 'different entry' is an assumption not in the premises. Deduction cannot use information outside what is given.",
              "ar": "Adding 'different entry' is an assumption not in the premises. Deduction cannot use information outside what is given.",
              "de": "Adding 'different entry' is an assumption not in the premises. Deduction cannot use information outside what is given."
            }
          },
          "step3": {
            "text": {
              "fr": "Deductive discipline: only conclude what necessarily follows from stated facts and rules. Do not add unstated assumptions.",
              "ar": "Deductive discipline: only conclude what necessarily follows from stated facts and rules. Do not add unstated assumptions.",
              "de": "Deductive discipline: only conclude what necessarily follows from stated facts and rules. Do not add unstated assumptions."
            }
          }
        }
      }
    ]
  },
  "ld-ded-1215-002": {
    "scenario": {
      "text": {
        "fr": "A child is working on proof by contradiction. The rule is clear and one clue is true.",
        "ar": "A child is working on proof by contradiction. The rule is clear and one clue is true.",
        "de": "A child is working on proof by contradiction. The rule is clear and one clue is true."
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
            "fr": "How does rule clue help you choose the answer?",
            "ar": "How does rule clue help you choose the answer?",
            "de": "How does rule clue help you choose the answer?"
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
              "fr": "First, notice the rule in this rule clue question.",
              "ar": "First, notice the rule in this rule clue question.",
              "de": "First, notice the rule in this rule clue question."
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
              "fr": "That gives the most reasonable answer for proof by contradiction.",
              "ar": "That gives the most reasonable answer for proof by contradiction.",
              "de": "That gives the most reasonable answer for proof by contradiction."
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
              "fr": "That gives the most reasonable answer for proof by contradiction.",
              "ar": "That gives the most reasonable answer for proof by contradiction.",
              "de": "That gives the most reasonable answer for proof by contradiction."
            }
          }
        }
      }
    ]
  },
  "ld-ded-1215-003": {
    "scenario": {
      "text": {
        "fr": "A child is working on deduction chain with 4 steps. The rule is clear and one clue is true.",
        "ar": "A child is working on deduction chain with 4 steps. The rule is clear and one clue is true.",
        "de": "A child is working on deduction chain with 4 steps. The rule is clear and one clue is true."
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
            "fr": "How does rule clue help you choose the answer?",
            "ar": "How does rule clue help you choose the answer?",
            "de": "How does rule clue help you choose the answer?"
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
              "fr": "First, notice the rule in this rule clue question.",
              "ar": "First, notice the rule in this rule clue question.",
              "de": "First, notice the rule in this rule clue question."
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
              "fr": "That gives the most reasonable answer for deduction chain with 4 steps.",
              "ar": "That gives the most reasonable answer for deduction chain with 4 steps.",
              "de": "That gives the most reasonable answer for deduction chain with 4 steps."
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
              "fr": "That gives the most reasonable answer for deduction chain with 4 steps.",
              "ar": "That gives the most reasonable answer for deduction chain with 4 steps.",
              "de": "That gives the most reasonable answer for deduction chain with 4 steps."
            }
          }
        }
      }
    ]
  },
  "ld-ded-1215-004": {
    "scenario": {
      "text": {
        "fr": "A child is working on eliminating suspects via deduction. The rule is clear and one clue is true.",
        "ar": "A child is working on eliminating suspects via deduction. The rule is clear and one clue is true.",
        "de": "A child is working on eliminating suspects via deduction. The rule is clear and one clue is true."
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
            "fr": "How does rule clue help you choose the answer?",
            "ar": "How does rule clue help you choose the answer?",
            "de": "How does rule clue help you choose the answer?"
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
              "fr": "First, notice the rule in this rule clue question.",
              "ar": "First, notice the rule in this rule clue question.",
              "de": "First, notice the rule in this rule clue question."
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
              "fr": "That gives the most reasonable answer for eliminating suspects via deduction.",
              "ar": "That gives the most reasonable answer for eliminating suspects via deduction.",
              "de": "That gives the most reasonable answer for eliminating suspects via deduction."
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
              "fr": "That gives the most reasonable answer for eliminating suspects via deduction.",
              "ar": "That gives the most reasonable answer for eliminating suspects via deduction.",
              "de": "That gives the most reasonable answer for eliminating suspects via deduction."
            }
          }
        }
      }
    ]
  },
  "ld-ded-1215-005": {
    "scenario": {
      "text": {
        "fr": "A child is working on deductive proof in mathematics. The rule is clear and one clue is true.",
        "ar": "A child is working on deductive proof in mathematics. The rule is clear and one clue is true.",
        "de": "A child is working on deductive proof in mathematics. The rule is clear and one clue is true."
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
            "fr": "How does rule clue help you choose the answer?",
            "ar": "How does rule clue help you choose the answer?",
            "de": "How does rule clue help you choose the answer?"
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
              "fr": "First, notice the rule in this rule clue question.",
              "ar": "First, notice the rule in this rule clue question.",
              "de": "First, notice the rule in this rule clue question."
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
              "fr": "That gives the most reasonable answer for deductive proof in mathematics.",
              "ar": "That gives the most reasonable answer for deductive proof in mathematics.",
              "de": "That gives the most reasonable answer for deductive proof in mathematics."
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
              "fr": "That gives the most reasonable answer for deductive proof in mathematics.",
              "ar": "That gives the most reasonable answer for deductive proof in mathematics.",
              "de": "That gives the most reasonable answer for deductive proof in mathematics."
            }
          }
        }
      }
    ]
  }
} as const satisfies Record<string, ScenarioQuestionLocaleOverrides>;
