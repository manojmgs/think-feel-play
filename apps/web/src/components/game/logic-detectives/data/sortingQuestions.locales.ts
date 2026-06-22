import type { PuzzleQuestionLocaleOverrides } from './puzzleLocales';

export const logicSortingQuestionsLocaleOverrides = {
  "lp-sort-35-001": {
    "scenario": {
      "setup": {
        "fr": "Bear is helping clean up the toy room. Some things are toys and some are food.",
        "ar": "Bear is helping clean up the toy room. Some things are toys and some are food.",
        "de": "Bear is helping clean up the toy room. Some things are toys and some are food."
      }
    },
    "challenge": {
      "fr": "Which things are toys? Tap them all!",
      "ar": "Which things are toys? Tap them all!",
      "de": "Which things are toys? Tap them all!"
    },
    "choices": [
      {
        "text": {
          "fr": "Car and ball",
          "ar": "Car and ball",
          "de": "Car and ball"
        },
        "consequence": {
          "fr": "Yes! Cars and balls are toys. They go in the toy box!",
          "ar": "Yes! Cars and balls are toys. They go in the toy box!",
          "de": "Yes! Cars and balls are toys. They go in the toy box!"
        }
      },
      {
        "text": {
          "fr": "Apple",
          "ar": "Apple",
          "de": "Apple"
        },
        "consequence": {
          "fr": "Apples are food, not toys! We eat apples — we play with toys.",
          "ar": "Apples are food, not toys! We eat apples — we play with toys.",
          "de": "Apples are food, not toys! We eat apples — we play with toys."
        }
      },
      {
        "text": {
          "fr": "Everything",
          "ar": "Everything",
          "de": "Everything"
        },
        "consequence": {
          "fr": "Almost! But the apple is food, not a toy. Look for things we play with.",
          "ar": "Almost! But the apple is food, not a toy. Look for things we play with.",
          "de": "Almost! But the apple is food, not a toy. Look for things we play with."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Ask yourself: do we play with it, or eat it?",
        "ar": "Ask yourself: do we play with it, or eat it?",
        "de": "Ask yourself: do we play with it, or eat it?"
      }
    }
  },
  "lp-sort-35-002": {
    "scenario": {
      "setup": {
        "fr": "Lily wants to wear clothes to go outside. But some things on the floor are clothes and some are books.",
        "ar": "Lily wants to wear clothes to go outside. But some things on the floor are clothes and some are books.",
        "de": "Lily wants to wear clothes to go outside. But some things on the floor are clothes and some are books."
      }
    },
    "challenge": {
      "fr": "Which things can Lily wear?",
      "ar": "Which things can Lily wear?",
      "de": "Which things can Lily wear?"
    },
    "choices": [
      {
        "text": {
          "fr": "Hat and shoes",
          "ar": "Hat and shoes",
          "de": "Hat and shoes"
        },
        "consequence": {
          "fr": "Great sorting! Hats and shoes are clothes — Lily can wear them outside!",
          "ar": "Great sorting! Hats and shoes are clothes — Lily can wear them outside!",
          "de": "Great sorting! Hats and shoes are clothes — Lily can wear them outside!"
        }
      },
      {
        "text": {
          "fr": "Story book",
          "ar": "Story book",
          "de": "Story book"
        },
        "consequence": {
          "fr": "We read story books — we don't wear them! Can you find things she can put on?",
          "ar": "We read story books — we don't wear them! Can you find things she can put on?",
          "de": "We read story books — we don't wear them! Can you find things she can put on?"
        }
      },
      {
        "text": {
          "fr": "Hat, shoes, and book",
          "ar": "Hat, shoes, and book",
          "de": "Hat, shoes, and book"
        },
        "consequence": {
          "fr": "Almost! The hat and shoes are clothes, but the book is for reading — not wearing.",
          "ar": "Almost! The hat and shoes are clothes, but the book is for reading — not wearing.",
          "de": "Almost! The hat and shoes are clothes, but the book is for reading — not wearing."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Think: do we put this on our body?",
        "ar": "Think: do we put this on our body?",
        "de": "Think: do we put this on our body?"
      }
    }
  },
  "lp-sort-35-003": {
    "scenario": {
      "setup": {
        "fr": "Milo is sorting things on the table. Some are big and some are small.",
        "ar": "Milo is sorting things on the table. Some are big and some are small.",
        "de": "Milo is sorting things on the table. Some are big and some are small."
      }
    },
    "challenge": {
      "fr": "Which things are big?",
      "ar": "Which things are big?",
      "de": "Which things are big?"
    },
    "choices": [
      {
        "text": {
          "fr": "Big drum",
          "ar": "Big drum",
          "de": "Big drum"
        },
        "consequence": {
          "fr": "The big drum is big! Well spotted — you found the right group!",
          "ar": "The big drum is big! Well spotted — you found the right group!",
          "de": "The big drum is big! Well spotted — you found the right group!"
        }
      },
      {
        "text": {
          "fr": "Tiny button",
          "ar": "Tiny button",
          "de": "Tiny button"
        },
        "consequence": {
          "fr": "That tiny button is very small! Look for something much bigger.",
          "ar": "That tiny button is very small! Look for something much bigger.",
          "de": "That tiny button is very small! Look for something much bigger."
        }
      },
      {
        "text": {
          "fr": "Small coin",
          "ar": "Small coin",
          "de": "Small coin"
        },
        "consequence": {
          "fr": "A coin is small — not big. Try again: look for the BIG thing!",
          "ar": "A coin is small — not big. Try again: look for the BIG thing!",
          "de": "A coin is small — not big. Try again: look for the BIG thing!"
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Point to the biggest thing you can see!",
        "ar": "Point to the biggest thing you can see!",
        "de": "Point to the biggest thing you can see!"
      }
    }
  },
  "lp-sort-57-001": {
    "scenario": {
      "setup": {
        "fr": "Zara is making two groups: animals that live on land and animals that live in water. She has a dog, a fish, a frog, and a shark.",
        "ar": "Zara is making two groups: animals that live on land and animals that live in water. She has a dog, a fish, a frog, and a shark.",
        "de": "Zara is making two groups: animals that live on land and animals that live in water. She has a dog, a fish, a frog, and a shark."
      }
    },
    "challenge": {
      "fr": "The frog can live in both water AND on land. Which group should the frog go in?",
      "ar": "The frog can live in both water AND on land. Which group should the frog go in?",
      "de": "The frog can live in both water AND on land. Which group should the frog go in?"
    },
    "choices": [
      {
        "text": {
          "fr": "Both groups — frogs live in both places",
          "ar": "Both groups — frogs live in both places",
          "de": "Both groups — frogs live in both places"
        },
        "consequence": {
          "fr": "Clever! Frogs are amphibians — they live both on land and in water. Some things can belong to two groups!",
          "ar": "Clever! Frogs are amphibians — they live both on land and in water. Some things can belong to two groups!",
          "de": "Clever! Frogs are amphibians — they live both on land and in water. Some things can belong to two groups!"
        }
      },
      {
        "text": {
          "fr": "Land group only",
          "ar": "Land group only",
          "de": "Land group only"
        },
        "consequence": {
          "fr": "Frogs do live on land — but they also live in water! Think about where else frogs like to be.",
          "ar": "Frogs do live on land — but they also live in water! Think about where else frogs like to be.",
          "de": "Frogs do live on land — but they also live in water! Think about where else frogs like to be."
        }
      },
      {
        "text": {
          "fr": "Water group only",
          "ar": "Water group only",
          "de": "Water group only"
        },
        "consequence": {
          "fr": "Frogs do swim in water — but they also hop on land! They belong in both groups.",
          "ar": "Frogs do swim in water — but they also hop on land! They belong in both groups.",
          "de": "Frogs do swim in water — but they also hop on land! They belong in both groups."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Think about where you have seen frogs. In a pond? On grass? Both!",
        "ar": "Think about where you have seen frogs. In a pond? On grass? Both!",
        "de": "Think about where you have seen frogs. In a pond? On grass? Both!"
      }
    }
  },
  "lp-sort-35-004": {
    "scenario": {
      "setup": {
        "fr": "A child hears a sorting group rule about sorting group practice. One fact is true and the child must choose the next step.",
        "ar": "A child hears a sorting group rule about sorting group practice. One fact is true and the child must choose the next step.",
        "de": "A child hears a sorting group rule about sorting group practice. One fact is true and the child must choose the next step."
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
          "fr": "Yes — the rule says this is the next step for sorting group practice.",
          "ar": "Yes — the rule says this is the next step for sorting group practice.",
          "de": "Yes — the rule says this is the next step for sorting group practice."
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
        "fr": "Think about the rule in this sorting group question.",
        "ar": "Think about the rule in this sorting group question.",
        "de": "Think about the rule in this sorting group question."
      }
    }
  },
  "lp-sort-35-005": {
    "scenario": {
      "setup": {
        "fr": "A child hears a sorting group rule about sorting group practice. One fact is true and the child must choose the next step.",
        "ar": "A child hears a sorting group rule about sorting group practice. One fact is true and the child must choose the next step.",
        "de": "A child hears a sorting group rule about sorting group practice. One fact is true and the child must choose the next step."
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
          "fr": "Yes — the rule says this is the next step for sorting group practice.",
          "ar": "Yes — the rule says this is the next step for sorting group practice.",
          "de": "Yes — the rule says this is the next step for sorting group practice."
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
        "fr": "Think about the rule in this sorting group question.",
        "ar": "Think about the rule in this sorting group question.",
        "de": "Think about the rule in this sorting group question."
      }
    }
  }
} as const satisfies Record<string, PuzzleQuestionLocaleOverrides>;
