import type { PuzzleQuestionLocaleOverrides } from './puzzleLocales';

export const logicConditionalQuestionsLocaleOverrides = {
  "lp-cond-57-001": {
    "scenario": {
      "setup": {
        "fr": "Mia's mom says: 'If you finish your vegetables, you can have ice cream.' Mia finishes all her vegetables.",
        "ar": "Mia's mom says: 'If you finish your vegetables, you can have ice cream.' Mia finishes all her vegetables.",
        "de": "Mia's mom says: 'If you finish your vegetables, you can have ice cream.' Mia finishes all her vegetables."
      }
    },
    "challenge": {
      "fr": "What can Mia have now?",
      "ar": "What can Mia have now?",
      "de": "What can Mia have now?"
    },
    "choices": [
      {
        "text": {
          "fr": "Ice cream — she finished her vegetables!",
          "ar": "Ice cream — she finished her vegetables!",
          "de": "Ice cream — she finished her vegetables!"
        },
        "consequence": {
          "fr": "Yes! She followed the rule: IF vegetables done → THEN ice cream. The condition was met!",
          "ar": "Yes! She followed the rule: IF vegetables done → THEN ice cream. The condition was met!",
          "de": "Yes! She followed the rule: IF vegetables done → THEN ice cream. The condition was met!"
        }
      },
      {
        "text": {
          "fr": "Nothing — she must wait until tomorrow",
          "ar": "Nothing — she must wait until tomorrow",
          "de": "Nothing — she must wait until tomorrow"
        },
        "consequence": {
          "fr": "The rule said: finish vegetables → get ice cream. Mia finished them! The rule still applies today.",
          "ar": "The rule said: finish vegetables → get ice cream. Mia finished them! The rule still applies today.",
          "de": "The rule said: finish vegetables → get ice cream. Mia finished them! The rule still applies today."
        }
      },
      {
        "text": {
          "fr": "More vegetables first",
          "ar": "More vegetables first",
          "de": "More vegetables first"
        },
        "consequence": {
          "fr": "Mia already finished her vegetables! She met the IF condition. The THEN part says ice cream.",
          "ar": "Mia already finished her vegetables! She met the IF condition. The THEN part says ice cream.",
          "de": "Mia already finished her vegetables! She met the IF condition. The THEN part says ice cream."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "When the IF part happens, the THEN part always follows. Mia did the IF part!",
        "ar": "When the IF part happens, the THEN part always follows. Mia did the IF part!",
        "de": "When the IF part happens, the THEN part always follows. Mia did the IF part!"
      }
    }
  },
  "lp-cond-57-002": {
    "scenario": {
      "setup": {
        "fr": "The school rule says: 'If it rains, we stay inside for recess.' It is raining hard today.",
        "ar": "The school rule says: 'If it rains, we stay inside for recess.' It is raining hard today.",
        "de": "The school rule says: 'If it rains, we stay inside for recess.' It is raining hard today."
      }
    },
    "challenge": {
      "fr": "Sam wants to go outside to play. What will happen at recess today?",
      "ar": "Sam wants to go outside to play. What will happen at recess today?",
      "de": "Sam wants to go outside to play. What will happen at recess today?"
    },
    "choices": [
      {
        "text": {
          "fr": "Stay inside — the IF rule says so",
          "ar": "Stay inside — the IF rule says so",
          "de": "Stay inside — the IF rule says so"
        },
        "consequence": {
          "fr": "Exactly! The condition is met: it IS raining. So the rule applies: stay inside. Conditional rules always follow their logic.",
          "ar": "Exactly! The condition is met: it IS raining. So the rule applies: stay inside. Conditional rules always follow their logic.",
          "de": "Exactly! The condition is met: it IS raining. So the rule applies: stay inside. Conditional rules always follow their logic."
        }
      },
      {
        "text": {
          "fr": "Go outside — Sam wants to play",
          "ar": "Go outside — Sam wants to play",
          "de": "Go outside — Sam wants to play"
        },
        "consequence": {
          "fr": "What Sam wants doesn't change the rule. The IF condition (rain) is true today, so the THEN (stay inside) applies.",
          "ar": "What Sam wants doesn't change the rule. The IF condition (rain) is true today, so the THEN (stay inside) applies.",
          "de": "What Sam wants doesn't change the rule. The IF condition (rain) is true today, so the THEN (stay inside) applies."
        }
      },
      {
        "text": {
          "fr": "Ask the teacher — maybe the rule changed",
          "ar": "Ask the teacher — maybe the rule changed",
          "de": "Ask the teacher — maybe the rule changed"
        },
        "consequence": {
          "fr": "Asking is good, but the rule is clear! When it rains, we stay inside. That's conditional logic: consistent and predictable.",
          "ar": "Asking is good, but the rule is clear! When it rains, we stay inside. That's conditional logic: consistent and predictable.",
          "de": "Asking is good, but the rule is clear! When it rains, we stay inside. That's conditional logic: consistent and predictable."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Is it raining? YES. Does the rule apply? YES. That is how conditional rules work!",
        "ar": "Is it raining? YES. Does the rule apply? YES. That is how conditional rules work!",
        "de": "Is it raining? YES. Does the rule apply? YES. That is how conditional rules work!"
      }
    }
  },
  "lp-cond-57-003": {
    "scenario": {
      "setup": {
        "fr": "A child hears a if-then rule rule about home routine. One fact is true and the child must choose the next step.",
        "ar": "A child hears a if-then rule rule about home routine. One fact is true and the child must choose the next step.",
        "de": "A child hears a if-then rule rule about home routine. One fact is true and the child must choose the next step."
      }
    },
    "challenge": {
      "fr": "What should happen next?",
      "ar": "What should happen next?",
      "de": "What should happen next?"
    },
    "choices": [
      {
        "text": {
          "fr": "Do the next logical step.",
          "ar": "Do the next logical step.",
          "de": "Do the next logical step."
        },
        "consequence": {
          "fr": "Yes — the rule says this is the next step for home routine.",
          "ar": "Yes — the rule says this is the next step for home routine.",
          "de": "Yes — the rule says this is the next step for home routine."
        }
      },
      {
        "text": {
          "fr": "Skip ahead too quickly.",
          "ar": "Skip ahead too quickly.",
          "de": "Skip ahead too quickly."
        },
        "consequence": {
          "fr": "Skipping breaks the order the rule asked for.",
          "ar": "Skipping breaks the order the rule asked for.",
          "de": "Skipping breaks the order the rule asked for."
        }
      },
      {
        "text": {
          "fr": "Choose a different action that does not match the rule.",
          "ar": "Choose a different action that does not match the rule.",
          "de": "Choose a different action that does not match the rule."
        },
        "consequence": {
          "fr": "That answer ignores the rule and changes the result.",
          "ar": "That answer ignores the rule and changes the result.",
          "de": "That answer ignores the rule and changes the result."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Think about the rule in this if-then rule question.",
        "ar": "Think about the rule in this if-then rule question.",
        "de": "Think about the rule in this if-then rule question."
      }
    }
  },
  "lp-cond-57-004": {
    "scenario": {
      "setup": {
        "fr": "A child hears a if-then rule rule about nature/seasons. One fact is true and the child must choose the next step.",
        "ar": "A child hears a if-then rule rule about nature/seasons. One fact is true and the child must choose the next step.",
        "de": "A child hears a if-then rule rule about nature/seasons. One fact is true and the child must choose the next step."
      }
    },
    "challenge": {
      "fr": "What should happen next?",
      "ar": "What should happen next?",
      "de": "What should happen next?"
    },
    "choices": [
      {
        "text": {
          "fr": "Do the next logical step.",
          "ar": "Do the next logical step.",
          "de": "Do the next logical step."
        },
        "consequence": {
          "fr": "Yes — the rule says this is the next step for nature/seasons.",
          "ar": "Yes — the rule says this is the next step for nature/seasons.",
          "de": "Yes — the rule says this is the next step for nature/seasons."
        }
      },
      {
        "text": {
          "fr": "Skip ahead too quickly.",
          "ar": "Skip ahead too quickly.",
          "de": "Skip ahead too quickly."
        },
        "consequence": {
          "fr": "Skipping breaks the order the rule asked for.",
          "ar": "Skipping breaks the order the rule asked for.",
          "de": "Skipping breaks the order the rule asked for."
        }
      },
      {
        "text": {
          "fr": "Choose a different action that does not match the rule.",
          "ar": "Choose a different action that does not match the rule.",
          "de": "Choose a different action that does not match the rule."
        },
        "consequence": {
          "fr": "That answer ignores the rule and changes the result.",
          "ar": "That answer ignores the rule and changes the result.",
          "de": "That answer ignores the rule and changes the result."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Think about the rule in this if-then rule question.",
        "ar": "Think about the rule in this if-then rule question.",
        "de": "Think about the rule in this if-then rule question."
      }
    }
  },
  "lp-cond-57-005": {
    "scenario": {
      "setup": {
        "fr": "A child hears a if-then rule rule about friendship/sharing. One fact is true and the child must choose the next step.",
        "ar": "A child hears a if-then rule rule about friendship/sharing. One fact is true and the child must choose the next step.",
        "de": "A child hears a if-then rule rule about friendship/sharing. One fact is true and the child must choose the next step."
      }
    },
    "challenge": {
      "fr": "What should happen next?",
      "ar": "What should happen next?",
      "de": "What should happen next?"
    },
    "choices": [
      {
        "text": {
          "fr": "Do the next logical step.",
          "ar": "Do the next logical step.",
          "de": "Do the next logical step."
        },
        "consequence": {
          "fr": "Yes — the rule says this is the next step for friendship/sharing.",
          "ar": "Yes — the rule says this is the next step for friendship/sharing.",
          "de": "Yes — the rule says this is the next step for friendship/sharing."
        }
      },
      {
        "text": {
          "fr": "Skip ahead too quickly.",
          "ar": "Skip ahead too quickly.",
          "de": "Skip ahead too quickly."
        },
        "consequence": {
          "fr": "Skipping breaks the order the rule asked for.",
          "ar": "Skipping breaks the order the rule asked for.",
          "de": "Skipping breaks the order the rule asked for."
        }
      },
      {
        "text": {
          "fr": "Choose a different action that does not match the rule.",
          "ar": "Choose a different action that does not match the rule.",
          "de": "Choose a different action that does not match the rule."
        },
        "consequence": {
          "fr": "That answer ignores the rule and changes the result.",
          "ar": "That answer ignores the rule and changes the result.",
          "de": "That answer ignores the rule and changes the result."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Think about the rule in this if-then rule question.",
        "ar": "Think about the rule in this if-then rule question.",
        "de": "Think about the rule in this if-then rule question."
      }
    }
  }
} as const satisfies Record<string, PuzzleQuestionLocaleOverrides>;
