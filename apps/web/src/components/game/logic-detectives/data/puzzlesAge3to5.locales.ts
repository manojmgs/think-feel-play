import type { PuzzleQuestionLocaleOverrides } from './puzzleLocales';

export const logicPuzzlesAge3to5LocaleOverrides = {
  "lp-35-cls-001": {
    "scenario": {
      "setup": {
        "fr": "Bunny has apples, bananas, and a toy car. She wants to put food in the basket.",
        "ar": "Bunny has apples, bananas, and a toy car. She wants to put food in the basket.",
        "de": "Bunny has apples, bananas, and a toy car. She wants to put food in the basket."
      }
    },
    "challenge": {
      "fr": "Which things are food?",
      "ar": "Which things are food?",
      "de": "Which things are food?"
    },
    "choices": [
      {
        "text": {
          "fr": "Apple and banana",
          "ar": "Apple and banana",
          "de": "Apple and banana"
        },
        "consequence": {
          "fr": "Yes! Apples and bananas are food. They go in the basket!",
          "ar": "Yes! Apples and bananas are food. They go in the basket!",
          "de": "Yes! Apples and bananas are food. They go in the basket!"
        }
      },
      {
        "text": {
          "fr": "The toy car",
          "ar": "The toy car",
          "de": "The toy car"
        },
        "consequence": {
          "fr": "A toy car is not food! We play with cars, not eat them.",
          "ar": "A toy car is not food! We play with cars, not eat them.",
          "de": "A toy car is not food! We play with cars, not eat them."
        }
      },
      {
        "text": {
          "fr": "All three",
          "ar": "All three",
          "de": "All three"
        },
        "consequence": {
          "fr": "Almost! The fruits are food, but the toy car is not food.",
          "ar": "Almost! The fruits are food, but the toy car is not food.",
          "de": "Almost! The fruits are food, but the toy car is not food."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Think: can we eat it? If yes, it is food!",
        "ar": "Think: can we eat it? If yes, it is food!",
        "de": "Think: can we eat it? If yes, it is food!"
      }
    }
  },
  "lp-35-cls-002": {
    "scenario": {
      "setup": {
        "fr": "Puppy wants to find all the animals in the picture.",
        "ar": "Puppy wants to find all the animals in the picture.",
        "de": "Puppy wants to find all the animals in the picture."
      }
    },
    "challenge": {
      "fr": "Which one is NOT an animal?",
      "ar": "Which one is NOT an animal?",
      "de": "Which one is NOT an animal?"
    },
    "choices": [
      {
        "text": {
          "fr": "The bird",
          "ar": "The bird",
          "de": "The bird"
        },
        "consequence": {
          "fr": "A bird is an animal! It has wings and feathers.",
          "ar": "A bird is an animal! It has wings and feathers.",
          "de": "A bird is an animal! It has wings and feathers."
        }
      },
      {
        "text": {
          "fr": "The flower",
          "ar": "The flower",
          "de": "The flower"
        },
        "consequence": {
          "fr": "Right! A flower is a plant, not an animal.",
          "ar": "Right! A flower is a plant, not an animal.",
          "de": "Right! A flower is a plant, not an animal."
        }
      },
      {
        "text": {
          "fr": "The cat",
          "ar": "The cat",
          "de": "The cat"
        },
        "consequence": {
          "fr": "A cat is an animal! It has four legs and fur.",
          "ar": "A cat is an animal! It has four legs and fur.",
          "de": "A cat is an animal! It has four legs and fur."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Animals can move on their own. Does it move by itself?",
        "ar": "Animals can move on their own. Does it move by itself?",
        "de": "Animals can move on their own. Does it move by itself?"
      }
    }
  },
  "lp-35-pat-001": {
    "scenario": {
      "setup": {
        "fr": "Lion is making a necklace: red bead, blue bead, red bead, blue bead...",
        "ar": "Lion is making a necklace: red bead, blue bead, red bead, blue bead...",
        "de": "Lion is making a necklace: red bead, blue bead, red bead, blue bead..."
      }
    },
    "challenge": {
      "fr": "What color bead comes next?",
      "ar": "What color bead comes next?",
      "de": "What color bead comes next?"
    },
    "choices": [
      {
        "text": {
          "fr": "Red",
          "ar": "Red",
          "de": "Red"
        },
        "consequence": {
          "fr": "Yes! Red comes next — the pattern is red, blue, red, blue!",
          "ar": "Yes! Red comes next — the pattern is red, blue, red, blue!",
          "de": "Yes! Red comes next — the pattern is red, blue, red, blue!"
        }
      },
      {
        "text": {
          "fr": "Blue",
          "ar": "Blue",
          "de": "Blue"
        },
        "consequence": {
          "fr": "Hmm, look again at the pattern. It goes red, then blue, then...",
          "ar": "Hmm, look again at the pattern. It goes red, then blue, then...",
          "de": "Hmm, look again at the pattern. It goes red, then blue, then..."
        }
      },
      {
        "text": {
          "fr": "Yellow",
          "ar": "Yellow",
          "de": "Yellow"
        },
        "consequence": {
          "fr": "Yellow is not in this pattern! Look at what colors are already there.",
          "ar": "Yellow is not in this pattern! Look at what colors are already there.",
          "de": "Yellow is not in this pattern! Look at what colors are already there."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Start from the beginning: red, blue, red, blue... what is next?",
        "ar": "Start from the beginning: red, blue, red, blue... what is next?",
        "de": "Start from the beginning: red, blue, red, blue... what is next?"
      }
    }
  },
  "lp-35-cmp-001": {
    "scenario": {
      "setup": {
        "fr": "Elephant wants the BIGGEST piece of watermelon.",
        "ar": "Elephant wants the BIGGEST piece of watermelon.",
        "de": "Elephant wants the BIGGEST piece of watermelon."
      }
    },
    "challenge": {
      "fr": "Which piece should Elephant choose?",
      "ar": "Which piece should Elephant choose?",
      "de": "Which piece should Elephant choose?"
    },
    "choices": [
      {
        "text": {
          "fr": "The tiny slice",
          "ar": "The tiny slice",
          "de": "The tiny slice"
        },
        "consequence": {
          "fr": "That tiny slice is the smallest! Elephant would still be hungry.",
          "ar": "That tiny slice is the smallest! Elephant would still be hungry.",
          "de": "That tiny slice is the smallest! Elephant would still be hungry."
        }
      },
      {
        "text": {
          "fr": "The medium slice",
          "ar": "The medium slice",
          "de": "The medium slice"
        },
        "consequence": {
          "fr": "That is medium-sized. But there is an even bigger piece!",
          "ar": "That is medium-sized. But there is an even bigger piece!",
          "de": "That is medium-sized. But there is an even bigger piece!"
        }
      },
      {
        "text": {
          "fr": "The huge slice",
          "ar": "The huge slice",
          "de": "The huge slice"
        },
        "consequence": {
          "fr": "Yes! That is the biggest slice — perfect for a big Elephant!",
          "ar": "Yes! That is the biggest slice — perfect for a big Elephant!",
          "de": "Yes! That is the biggest slice — perfect for a big Elephant!"
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "Compare them: which one looks the biggest?",
        "ar": "Compare them: which one looks the biggest?",
        "de": "Compare them: which one looks the biggest?"
      }
    }
  },
  "lp-35-ce-001": {
    "scenario": {
      "setup": {
        "fr": "Kitten knocks over a glass of water.",
        "ar": "Kitten knocks over a glass of water.",
        "de": "Kitten knocks over a glass of water."
      }
    },
    "challenge": {
      "fr": "What happens next?",
      "ar": "What happens next?",
      "de": "What happens next?"
    },
    "choices": [
      {
        "text": {
          "fr": "The floor gets wet",
          "ar": "The floor gets wet",
          "de": "The floor gets wet"
        },
        "consequence": {
          "fr": "Yes! When water spills, the floor gets wet!",
          "ar": "Yes! When water spills, the floor gets wet!",
          "de": "Yes! When water spills, the floor gets wet!"
        }
      },
      {
        "text": {
          "fr": "It starts raining",
          "ar": "It starts raining",
          "de": "It starts raining"
        },
        "consequence": {
          "fr": "Rain comes from clouds, not from a glass! Let's think about what the spilled water does.",
          "ar": "Rain comes from clouds, not from a glass! Let's think about what the spilled water does.",
          "de": "Rain comes from clouds, not from a glass! Let's think about what the spilled water does."
        }
      },
      {
        "text": {
          "fr": "Nothing happens",
          "ar": "Nothing happens",
          "de": "Nothing happens"
        },
        "consequence": {
          "fr": "Hmm, something always happens when water spills! Look at the floor.",
          "ar": "Hmm, something always happens when water spills! Look at the floor.",
          "de": "Hmm, something always happens when water spills! Look at the floor."
        }
      }
    ],
    "feedback": {
      "scaffoldHint": {
        "fr": "When water spills from a glass, where does it go?",
        "ar": "When water spills from a glass, where does it go?",
        "de": "When water spills from a glass, where does it go?"
      }
    }
  }
} as const satisfies Record<string, PuzzleQuestionLocaleOverrides>;
