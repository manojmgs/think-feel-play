import type { PuzzleQuestionLocaleOverrides } from './puzzleLocales';

export const logicSequencingQuestionsLocaleOverrides = {
  "lp-seq-45-001": {
    "scenario": {
      "setup": {
        "fr": "Bear wants to brush his teeth. He has toothpaste, a toothbrush, and water. But he needs to do things in the right order!",
        "ar": "Bear wants to brush his teeth. He has toothpaste, a toothbrush, and water. But he needs to do things in the right order!",
        "de": "Bear wants to brush his teeth. He has toothpaste, a toothbrush, and water. But he needs to do things in the right order!"
      }
    },
    "challenge": {
      "fr": "Bear puts toothpaste on the brush. What should Bear do NEXT?",
      "ar": "Bear puts toothpaste on the brush. What should Bear do NEXT?",
      "de": "Bear puts toothpaste on the brush. What should Bear do NEXT?"
    },
    "choices": [
      {
        "text": {
          "fr": "Brush his teeth",
          "ar": "Brush his teeth",
          "de": "Brush his teeth"
        },
        "consequence": {
          "fr": "Yes! Toothpaste on the brush → brush the teeth → rinse. That is the right order!",
          "ar": "Yes! Toothpaste on the brush → brush the teeth → rinse. That is the right order!",
          "de": "Yes! Toothpaste on the brush → brush the teeth → rinse. That is the right order!"
        }
      },
      {
        "text": {
          "fr": "Rinse with water first",
          "ar": "Rinse with water first",
          "de": "Rinse with water first"
        },
        "consequence": {
          "fr": "Rinsing comes later! Bear put the toothpaste on first — now he should use that toothpaste to brush.",
          "ar": "Rinsing comes later! Bear put the toothpaste on first — now he should use that toothpaste to brush.",
          "de": "Rinsing comes later! Bear put the toothpaste on first — now he should use that toothpaste to brush."
        }
      },
      {
        "text": {
          "fr": "Put the brush away",
          "ar": "Put the brush away",
          "de": "Put the brush away"
        },
        "consequence": {
          "fr": "Bear hasn't brushed yet! If he puts the brush away now, his teeth won't get clean.",
          "ar": "Bear hasn't brushed yet! If he puts the brush away now, his teeth won't get clean.",
          "de": "Bear hasn't brushed yet! If he puts the brush away now, his teeth won't get clean."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Think: what comes FIRST, then SECOND, then LAST when brushing teeth?",
        "ar": "Think: what comes FIRST, then SECOND, then LAST when brushing teeth?",
        "de": "Think: what comes FIRST, then SECOND, then LAST when brushing teeth?"
      }
    }
  },
  "lp-seq-45-002": {
    "scenario": {
      "setup": {
        "fr": "Zara wants to make a sandwich. She has bread, butter, and jam. Step 1: She gets the bread.",
        "ar": "Zara wants to make a sandwich. She has bread, butter, and jam. Step 1: She gets the bread.",
        "de": "Zara wants to make a sandwich. She has bread, butter, and jam. Step 1: She gets the bread."
      }
    },
    "challenge": {
      "fr": "Zara has the bread. What should she do NEXT?",
      "ar": "Zara has the bread. What should she do NEXT?",
      "de": "Zara has the bread. What should she do NEXT?"
    },
    "choices": [
      {
        "text": {
          "fr": "Spread the butter on the bread",
          "ar": "Spread the butter on the bread",
          "de": "Spread the butter on the bread"
        },
        "consequence": {
          "fr": "Great order! Get bread → spread butter → add jam → eat. You know how to sequence!",
          "ar": "Great order! Get bread → spread butter → add jam → eat. You know how to sequence!",
          "de": "Great order! Get bread → spread butter → add jam → eat. You know how to sequence!"
        }
      },
      {
        "text": {
          "fr": "Eat the sandwich",
          "ar": "Eat the sandwich",
          "de": "Eat the sandwich"
        },
        "consequence": {
          "fr": "The sandwich is not ready yet! Zara still needs to add the butter and jam first.",
          "ar": "The sandwich is not ready yet! Zara still needs to add the butter and jam first.",
          "de": "The sandwich is not ready yet! Zara still needs to add the butter and jam first."
        }
      },
      {
        "text": {
          "fr": "Put the bread away",
          "ar": "Put the bread away",
          "de": "Put the bread away"
        },
        "consequence": {
          "fr": "If she puts the bread away, she can't make the sandwich! She needs to use it next.",
          "ar": "If she puts the bread away, she can't make the sandwich! She needs to use it next.",
          "de": "If she puts the bread away, she can't make the sandwich! She needs to use it next."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "What goes ON the bread before you can eat it?",
        "ar": "What goes ON the bread before you can eat it?",
        "de": "What goes ON the bread before you can eat it?"
      }
    }
  },
  "lp-seq-57-001": {
    "scenario": {
      "setup": {
        "fr": "Rohan wants to plant a flower. Here are the steps, but they are jumbled: (1) The flower grows, (2) Dig a hole, (3) Water the seed, (4) Put the seed in the hole.",
        "ar": "Rohan wants to plant a flower. Here are the steps, but they are jumbled: (1) The flower grows, (2) Dig a hole, (3) Water the seed, (4) Put the seed in the hole.",
        "de": "Rohan wants to plant a flower. Here are the steps, but they are jumbled: (1) The flower grows, (2) Dig a hole, (3) Water the seed, (4) Put the seed in the hole."
      }
    },
    "challenge": {
      "fr": "What is the CORRECT order for planting a flower?",
      "ar": "What is the CORRECT order for planting a flower?",
      "de": "What is the CORRECT order for planting a flower?"
    },
    "choices": [
      {
        "text": {
          "fr": "Dig hole → Put seed in → Water the seed → Flower grows",
          "ar": "Dig hole → Put seed in → Water the seed → Flower grows",
          "de": "Dig hole → Put seed in → Water the seed → Flower grows"
        },
        "consequence": {
          "fr": "Perfect sequence! You can't water a seed that hasn't been planted yet. Order really matters here!",
          "ar": "Perfect sequence! You can't water a seed that hasn't been planted yet. Order really matters here!",
          "de": "Perfect sequence! You can't water a seed that hasn't been planted yet. Order really matters here!"
        }
      },
      {
        "text": {
          "fr": "Flower grows → Dig hole → Put seed in → Water the seed",
          "ar": "Flower grows → Dig hole → Put seed in → Water the seed",
          "de": "Flower grows → Dig hole → Put seed in → Water the seed"
        },
        "consequence": {
          "fr": "The flower can't grow before the seed is planted! Think about what has to happen FIRST.",
          "ar": "The flower can't grow before the seed is planted! Think about what has to happen FIRST.",
          "de": "The flower can't grow before the seed is planted! Think about what has to happen FIRST."
        }
      },
      {
        "text": {
          "fr": "Put seed in → Water the seed → Dig hole → Flower grows",
          "ar": "Put seed in → Water the seed → Dig hole → Flower grows",
          "de": "Put seed in → Water the seed → Dig hole → Flower grows"
        },
        "consequence": {
          "fr": "You have most steps right — but the hole needs to come BEFORE the seed goes in it!",
          "ar": "You have most steps right — but the hole needs to come BEFORE the seed goes in it!",
          "de": "You have most steps right — but the hole needs to come BEFORE the seed goes in it!"
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Say it out loud: FIRST I dig, THEN I plant, THEN I water, LAST it grows.",
        "ar": "Say it out loud: FIRST I dig, THEN I plant, THEN I water, LAST it grows.",
        "de": "Say it out loud: FIRST I dig, THEN I plant, THEN I water, LAST it grows."
      }
    }
  },
  "lp-seq-810-001": {
    "scenario": {
      "setup": {
        "fr": "Aisha is learning to make pancakes. She has 5 steps but ONE is missing: (1) Mix flour, eggs and milk, (2) Heat the pan, (3) ??? , (4) Wait for bubbles to appear, (5) Flip the pancake.",
        "ar": "Aisha is learning to make pancakes. She has 5 steps but ONE is missing: (1) Mix flour, eggs and milk, (2) Heat the pan, (3) ??? , (4) Wait for bubbles to appear, (5) Flip the pancake.",
        "de": "Aisha is learning to make pancakes. She has 5 steps but ONE is missing: (1) Mix flour, eggs and milk, (2) Heat the pan, (3) ??? , (4) Wait for bubbles to appear, (5) Flip the pancake."
      }
    },
    "challenge": {
      "fr": "What is the MISSING step (step 3)?",
      "ar": "What is the MISSING step (step 3)?",
      "de": "What is the MISSING step (step 3)?"
    },
    "choices": [
      {
        "text": {
          "fr": "Pour the batter into the pan",
          "ar": "Pour the batter into the pan",
          "de": "Pour the batter into the pan"
        },
        "consequence": {
          "fr": "Exactly right! You can't wait for bubbles if the batter isn't in the pan yet. The missing step unlocks the rest of the sequence!",
          "ar": "Exactly right! You can't wait for bubbles if the batter isn't in the pan yet. The missing step unlocks the rest of the sequence!",
          "de": "Exactly right! You can't wait for bubbles if the batter isn't in the pan yet. The missing step unlocks the rest of the sequence!"
        }
      },
      {
        "text": {
          "fr": "Eat the pancake",
          "ar": "Eat the pancake",
          "de": "Eat the pancake"
        },
        "consequence": {
          "fr": "The pancake isn't cooked yet! Eating comes after cooking — think about what needs to happen BEFORE bubbles appear.",
          "ar": "The pancake isn't cooked yet! Eating comes after cooking — think about what needs to happen BEFORE bubbles appear.",
          "de": "The pancake isn't cooked yet! Eating comes after cooking — think about what needs to happen BEFORE bubbles appear."
        }
      },
      {
        "text": {
          "fr": "Turn off the stove",
          "ar": "Turn off the stove",
          "de": "Turn off the stove"
        },
        "consequence": {
          "fr": "If you turn off the stove now, the pancake won't cook! The pan needs to stay hot. What should go INTO the hot pan?",
          "ar": "If you turn off the stove now, the pancake won't cook! The pan needs to stay hot. What should go INTO the hot pan?",
          "de": "If you turn off the stove now, the pancake won't cook! The pan needs to stay hot. What should go INTO the hot pan?"
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "What must happen before you can see bubbles in the batter?",
        "ar": "What must happen before you can see bubbles in the batter?",
        "de": "What must happen before you can see bubbles in the batter?"
      }
    }
  },
  "lp-seq-45-003": {
    "scenario": {
      "setup": {
        "fr": "A child hears a sequence order rule about sequence order practice. One fact is true and the child must choose the next step.",
        "ar": "A child hears a sequence order rule about sequence order practice. One fact is true and the child must choose the next step.",
        "de": "A child hears a sequence order rule about sequence order practice. One fact is true and the child must choose the next step."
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
          "fr": "Yes — the rule says this is the next step for sequence order practice.",
          "ar": "Yes — the rule says this is the next step for sequence order practice.",
          "de": "Yes — the rule says this is the next step for sequence order practice."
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
        "fr": "Think about the rule in this sequence order question.",
        "ar": "Think about the rule in this sequence order question.",
        "de": "Think about the rule in this sequence order question."
      }
    }
  },
  "lp-seq-45-004": {
    "scenario": {
      "setup": {
        "fr": "A child hears a sequence order rule about sequence order practice. One fact is true and the child must choose the next step.",
        "ar": "A child hears a sequence order rule about sequence order practice. One fact is true and the child must choose the next step.",
        "de": "A child hears a sequence order rule about sequence order practice. One fact is true and the child must choose the next step."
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
          "fr": "Yes — the rule says this is the next step for sequence order practice.",
          "ar": "Yes — the rule says this is the next step for sequence order practice.",
          "de": "Yes — the rule says this is the next step for sequence order practice."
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
        "fr": "Think about the rule in this sequence order question.",
        "ar": "Think about the rule in this sequence order question.",
        "de": "Think about the rule in this sequence order question."
      }
    }
  },
  "lp-seq-45-005": {
    "scenario": {
      "setup": {
        "fr": "A child hears a sequence order rule about sequence order practice. One fact is true and the child must choose the next step.",
        "ar": "A child hears a sequence order rule about sequence order practice. One fact is true and the child must choose the next step.",
        "de": "A child hears a sequence order rule about sequence order practice. One fact is true and the child must choose the next step."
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
          "fr": "Yes — the rule says this is the next step for sequence order practice.",
          "ar": "Yes — the rule says this is the next step for sequence order practice.",
          "de": "Yes — the rule says this is the next step for sequence order practice."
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
        "fr": "Think about the rule in this sequence order question.",
        "ar": "Think about the rule in this sequence order question.",
        "de": "Think about the rule in this sequence order question."
      }
    }
  }
} as const satisfies Record<string, PuzzleQuestionLocaleOverrides>;
