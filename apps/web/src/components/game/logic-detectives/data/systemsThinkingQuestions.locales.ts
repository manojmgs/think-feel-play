import type { ScenarioQuestionLocaleOverrides } from './scenarioLocales';

export const logicSystemsThinkingQuestionsLocaleOverrides = {
  "ld-sys-812-001": {
    "scenario": {
      "text": {
        "fr": "A farmer removes all wolves from a forest to protect the sheep. Six months later, the deer population explodes, the trees are eaten bare, and the river banks collapse from erosion. The farmer is surprised by these changes.",
        "ar": "A farmer removes all wolves from a forest to protect the sheep. Six months later, the deer population explodes, the trees are eaten bare, and the river banks collapse from erosion. The farmer is surprised by these changes.",
        "de": "A farmer removes all wolves from a forest to protect the sheep. Six months later, the deer population explodes, the trees are eaten bare, and the river banks collapse from erosion. The farmer is surprised by these changes."
      }
    },
    "challenge": {
      "fr": "Why did removing wolves cause the river banks to collapse? What does this teach us about systems?",
      "ar": "Why did removing wolves cause the river banks to collapse? What does this teach us about systems?",
      "de": "Why did removing wolves cause the river banks to collapse? What does this teach us about systems?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "Can you trace the full cause-chain: wolves removed → ??? → ??? → river banks collapse?",
            "ar": "Can you trace the full cause-chain: wolves removed → ??? → ??? → river banks collapse?",
            "de": "Can you trace the full cause-chain: wolves removed → ??? → ??? → river banks collapse?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Wolves hunted deer → fewer deer → trees grew → tree roots held banks. Without wolves, more deer ate trees → roots gone → banks eroded",
          "ar": "Wolves hunted deer → fewer deer → trees grew → tree roots held banks. Without wolves, more deer ate trees → roots gone → banks eroded",
          "de": "Wolves hunted deer → fewer deer → trees grew → tree roots held banks. Without wolves, more deer ate trees → roots gone → banks eroded"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Perfect systems thinking! You traced a multi-step cascade: removing one part affected the ENTIRE ecosystem.",
              "ar": "Perfect systems thinking! You traced a multi-step cascade: removing one part affected the ENTIRE ecosystem.",
              "de": "Perfect systems thinking! You traced a multi-step cascade: removing one part affected the ENTIRE ecosystem."
            }
          },
          "step2": {
            "text": {
              "fr": "This is a real story! Wolves were reintroduced to Yellowstone Park in 1995 and the rivers actually changed course — called a 'trophic cascade'.",
              "ar": "This is a real story! Wolves were reintroduced to Yellowstone Park in 1995 and the rivers actually changed course — called a 'trophic cascade'.",
              "de": "This is a real story! Wolves were reintroduced to Yellowstone Park in 1995 and the rivers actually changed course — called a 'trophic cascade'."
            }
          },
          "step3": {
            "text": {
              "fr": "Systems lesson: changing ONE part affects the WHOLE. Always trace the full chain before making changes to complex systems.",
              "ar": "Systems lesson: changing ONE part affects the WHOLE. Always trace the full chain before making changes to complex systems.",
              "de": "Systems lesson: changing ONE part affects the WHOLE. Always trace the full chain before making changes to complex systems."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Wolves ate fish from the river, so removing them allowed more fish and the banks got damaged",
          "ar": "Wolves ate fish from the river, so removing them allowed more fish and the banks got damaged",
          "de": "Wolves ate fish from the river, so removing them allowed more fish and the banks got damaged"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Wolves don't usually eat fish — they hunt deer and other land animals. Let's rethink the chain more carefully.",
              "ar": "Wolves don't usually eat fish — they hunt deer and other land animals. Let's rethink the chain more carefully.",
              "de": "Wolves don't usually eat fish — they hunt deer and other land animals. Let's rethink the chain more carefully."
            }
          },
          "step2": {
            "text": {
              "fr": "The key question: what do wolves hunt? And what happens to those animals when wolves are gone?",
              "ar": "The key question: what do wolves hunt? And what happens to those animals when wolves are gone?",
              "de": "The key question: what do wolves hunt? And what happens to those animals when wolves are gone?"
            }
          },
          "step3": {
            "text": {
              "fr": "Wolves → hunt deer → fewer deer eat trees → trees grow → roots hold river banks. Trace the indirect effects!",
              "ar": "Wolves → hunt deer → fewer deer eat trees → trees grow → roots hold river banks. Trace the indirect effects!",
              "de": "Wolves → hunt deer → fewer deer eat trees → trees grow → roots hold river banks. Trace the indirect effects!"
            }
          }
        }
      },
      {
        "action": {
          "fr": "This is just a coincidence — removing wolves cannot affect river banks",
          "ar": "This is just a coincidence — removing wolves cannot affect river banks",
          "de": "This is just a coincidence — removing wolves cannot affect river banks"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Systems can have long, indirect cause chains. Dismissing unexpected connections is dangerous in complex systems.",
              "ar": "Systems can have long, indirect cause chains. Dismissing unexpected connections is dangerous in complex systems.",
              "de": "Systems can have long, indirect cause chains. Dismissing unexpected connections is dangerous in complex systems."
            }
          },
          "step2": {
            "text": {
              "fr": "The wolf-river connection is real and scientifically documented. Try to trace: wolves gone → deer multiply → trees disappear → what happens to river banks?",
              "ar": "The wolf-river connection is real and scientifically documented. Try to trace: wolves gone → deer multiply → trees disappear → what happens to river banks?",
              "de": "The wolf-river connection is real and scientifically documented. Try to trace: wolves gone → deer multiply → trees disappear → what happens to river banks?"
            }
          },
          "step3": {
            "text": {
              "fr": "Systems thinking warns us: 'Every action has ripple effects.' Never assume a change will have only the effect you intended.",
              "ar": "Systems thinking warns us: 'Every action has ripple effects.' Never assume a change will have only the effect you intended.",
              "de": "Systems thinking warns us: 'Every action has ripple effects.' Never assume a change will have only the effect you intended."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Without wolves, the deer were calmer and stopped drinking from the river, drying the banks out",
          "ar": "Without wolves, the deer were calmer and stopped drinking from the river, drying the banks out",
          "de": "Without wolves, the deer were calmer and stopped drinking from the river, drying the banks out"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Interesting idea but not quite right. The main connection goes through the TREES, not the deer's drinking habits.",
              "ar": "Interesting idea but not quite right. The main connection goes through the TREES, not the deer's drinking habits.",
              "de": "Interesting idea but not quite right. The main connection goes through the TREES, not the deer's drinking habits."
            }
          },
          "step2": {
            "text": {
              "fr": "Actually: more deer → eat more trees → tree roots that held the river banks are gone → banks erode with rain and river flow.",
              "ar": "Actually: more deer → eat more trees → tree roots that held the river banks are gone → banks erode with rain and river flow.",
              "de": "Actually: more deer → eat more trees → tree roots that held the river banks are gone → banks erode with rain and river flow."
            }
          },
          "step3": {
            "text": {
              "fr": "Systems key insight: living things are connected in ways that are not always obvious. Trace ALL the links, not just the obvious ones.",
              "ar": "Systems key insight: living things are connected in ways that are not always obvious. Trace ALL the links, not just the obvious ones.",
              "de": "Systems key insight: living things are connected in ways that are not always obvious. Trace ALL the links, not just the obvious ones."
            }
          }
        }
      }
    ]
  },
  "ld-sys-812-002": {
    "scenario": {
      "text": {
        "fr": "A city builds a new highway to ease traffic jams. Within 2 years, MORE cars are on the road and traffic is worse than before. This is called 'induced demand'.",
        "ar": "A city builds a new highway to ease traffic jams. Within 2 years, MORE cars are on the road and traffic is worse than before. This is called 'induced demand'.",
        "de": "A city builds a new highway to ease traffic jams. Within 2 years, MORE cars are on the road and traffic is worse than before. This is called 'induced demand'."
      }
    },
    "challenge": {
      "fr": "Why did building MORE road capacity make traffic WORSE? What systems concept explains this?",
      "ar": "Why did building MORE road capacity make traffic WORSE? What systems concept explains this?",
      "de": "Why did building MORE road capacity make traffic WORSE? What systems concept explains this?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "This is a 'positive feedback loop' — where a solution creates more of the problem. Can you think of another example?",
            "ar": "This is a 'positive feedback loop' — where a solution creates more of the problem. Can you think of another example?",
            "de": "This is a 'positive feedback loop' — where a solution creates more of the problem. Can you think of another example?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "More roads → driving seems easier → more people buy cars and drive → roads fill up again → worse traffic",
          "ar": "More roads → driving seems easier → more people buy cars and drive → roads fill up again → worse traffic",
          "de": "More roads → driving seems easier → more people buy cars and drive → roads fill up again → worse traffic"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Brilliant systems thinking! This is a POSITIVE FEEDBACK LOOP: the 'solution' feeds back into the problem and amplifies it.",
              "ar": "Brilliant systems thinking! This is a POSITIVE FEEDBACK LOOP: the 'solution' feeds back into the problem and amplifies it.",
              "de": "Brilliant systems thinking! This is a POSITIVE FEEDBACK LOOP: the 'solution' feeds back into the problem and amplifies it."
            }
          },
          "step2": {
            "text": {
              "fr": "Systems thinkers call this 'shifting the burden' — the quick fix (more roads) makes the root cause (too many cars) worse.",
              "ar": "Systems thinkers call this 'shifting the burden' — the quick fix (more roads) makes the root cause (too many cars) worse.",
              "de": "Systems thinkers call this 'shifting the burden' — the quick fix (more roads) makes the root cause (too many cars) worse."
            }
          },
          "step3": {
            "text": {
              "fr": "Better intervention: address the root cause (reduce car dependency with public transit) rather than expanding capacity.",
              "ar": "Better intervention: address the root cause (reduce car dependency with public transit) rather than expanding capacity.",
              "de": "Better intervention: address the root cause (reduce car dependency with public transit) rather than expanding capacity."
            }
          }
        }
      },
      {
        "action": {
          "fr": "The highway design was bad and caused accidents that slowed traffic",
          "ar": "The highway design was bad and caused accidents that slowed traffic",
          "de": "The highway design was bad and caused accidents that slowed traffic"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "That is a possible cause in some cases, but the scenario is describing a well-documented systems phenomenon: induced demand.",
              "ar": "That is a possible cause in some cases, but the scenario is describing a well-documented systems phenomenon: induced demand.",
              "de": "That is a possible cause in some cases, but the scenario is describing a well-documented systems phenomenon: induced demand."
            }
          },
          "step2": {
            "text": {
              "fr": "The pattern is: more road space → driving becomes more attractive → MORE people decide to drive → the new space fills up.",
              "ar": "The pattern is: more road space → driving becomes more attractive → MORE people decide to drive → the new space fills up.",
              "de": "The pattern is: more road space → driving becomes more attractive → MORE people decide to drive → the new space fills up."
            }
          },
          "step3": {
            "text": {
              "fr": "Systems key: actions change what is POSSIBLE for others in the system, which changes their behaviour, which changes the system.",
              "ar": "Systems key: actions change what is POSSIBLE for others in the system, which changes their behaviour, which changes the system.",
              "de": "Systems key: actions change what is POSSIBLE for others in the system, which changes their behaviour, which changes the system."
            }
          }
        }
      }
    ]
  },
  "ld-sys-812-003": {
    "scenario": {
      "text": {
        "fr": "A child is working on school lunch queue system. The rule is clear and one clue is true.",
        "ar": "A child is working on school lunch queue system. The rule is clear and one clue is true.",
        "de": "A child is working on school lunch queue system. The rule is clear and one clue is true."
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
            "fr": "How does system change help you choose the answer?",
            "ar": "How does system change help you choose the answer?",
            "de": "How does system change help you choose the answer?"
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
              "fr": "First, notice the rule in this system change question.",
              "ar": "First, notice the rule in this system change question.",
              "de": "First, notice the rule in this system change question."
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
              "fr": "That gives the most reasonable answer for school lunch queue system.",
              "ar": "That gives the most reasonable answer for school lunch queue system.",
              "de": "That gives the most reasonable answer for school lunch queue system."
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
              "fr": "That gives the most reasonable answer for school lunch queue system.",
              "ar": "That gives the most reasonable answer for school lunch queue system.",
              "de": "That gives the most reasonable answer for school lunch queue system."
            }
          }
        }
      }
    ]
  },
  "ld-sys-812-004": {
    "scenario": {
      "text": {
        "fr": "A child is working on social media engagement feedback loop. The rule is clear and one clue is true.",
        "ar": "A child is working on social media engagement feedback loop. The rule is clear and one clue is true.",
        "de": "A child is working on social media engagement feedback loop. The rule is clear and one clue is true."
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
            "fr": "How does system change help you choose the answer?",
            "ar": "How does system change help you choose the answer?",
            "de": "How does system change help you choose the answer?"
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
              "fr": "First, notice the rule in this system change question.",
              "ar": "First, notice the rule in this system change question.",
              "de": "First, notice the rule in this system change question."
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
              "fr": "That gives the most reasonable answer for social media engagement feedback loop.",
              "ar": "That gives the most reasonable answer for social media engagement feedback loop.",
              "de": "That gives the most reasonable answer for social media engagement feedback loop."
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
              "fr": "That gives the most reasonable answer for social media engagement feedback loop.",
              "ar": "That gives the most reasonable answer for social media engagement feedback loop.",
              "de": "That gives the most reasonable answer for social media engagement feedback loop."
            }
          }
        }
      }
    ]
  },
  "ld-sys-812-005": {
    "scenario": {
      "text": {
        "fr": "A child is working on water cycle as a system. The rule is clear and one clue is true.",
        "ar": "A child is working on water cycle as a system. The rule is clear and one clue is true.",
        "de": "A child is working on water cycle as a system. The rule is clear and one clue is true."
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
            "fr": "How does system change help you choose the answer?",
            "ar": "How does system change help you choose the answer?",
            "de": "How does system change help you choose the answer?"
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
              "fr": "First, notice the rule in this system change question.",
              "ar": "First, notice the rule in this system change question.",
              "de": "First, notice the rule in this system change question."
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
              "fr": "That gives the most reasonable answer for water cycle as a system.",
              "ar": "That gives the most reasonable answer for water cycle as a system.",
              "de": "That gives the most reasonable answer for water cycle as a system."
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
              "fr": "That gives the most reasonable answer for water cycle as a system.",
              "ar": "That gives the most reasonable answer for water cycle as a system.",
              "de": "That gives the most reasonable answer for water cycle as a system."
            }
          }
        }
      }
    ]
  },
  "ld-sys-1215-001": {
    "scenario": {
      "text": {
        "fr": "The Arctic ice reflects sunlight back into space. As the ice melts due to warming, darker ocean water absorbs MORE heat, warming faster, melting MORE ice. Meanwhile, melting permafrost releases methane (a greenhouse gas), causing further warming.",
        "ar": "The Arctic ice reflects sunlight back into space. As the ice melts due to warming, darker ocean water absorbs MORE heat, warming faster, melting MORE ice. Meanwhile, melting permafrost releases methane (a greenhouse gas), causing further warming.",
        "de": "The Arctic ice reflects sunlight back into space. As the ice melts due to warming, darker ocean water absorbs MORE heat, warming faster, melting MORE ice. Meanwhile, melting permafrost releases methane (a greenhouse gas), causing further warming."
      }
    },
    "challenge": {
      "fr": "This describes multiple feedback loops. Which type of feedback loop makes the warming problem ACCELERATE over time?",
      "ar": "This describes multiple feedback loops. Which type of feedback loop makes the warming problem ACCELERATE over time?",
      "de": "This describes multiple feedback loops. Which type of feedback loop makes the warming problem ACCELERATE over time?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "What is a 'tipping point' in a system? At what point does ice melting become self-sustaining without human intervention?",
            "ar": "What is a 'tipping point' in a system? At what point does ice melting become self-sustaining without human intervention?",
            "de": "What is a 'tipping point' in a system? At what point does ice melting become self-sustaining without human intervention?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Reinforcing (positive) feedback loops — each step amplifies the next: warming → melts ice → darker ocean → more warming",
          "ar": "Reinforcing (positive) feedback loops — each step amplifies the next: warming → melts ice → darker ocean → more warming",
          "de": "Reinforcing (positive) feedback loops — each step amplifies the next: warming → melts ice → darker ocean → more warming"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Exactly right! REINFORCING loops amplify changes — each iteration makes the next iteration bigger.",
              "ar": "Exactly right! REINFORCING loops amplify changes — each iteration makes the next iteration bigger.",
              "de": "Exactly right! REINFORCING loops amplify changes — each iteration makes the next iteration bigger."
            }
          },
          "step2": {
            "text": {
              "fr": "Contrast with BALANCING (negative) loops, which self-correct: like a thermostat that reduces heating when a room gets warm enough.",
              "ar": "Contrast with BALANCING (negative) loops, which self-correct: like a thermostat that reduces heating when a room gets warm enough.",
              "de": "Contrast with BALANCING (negative) loops, which self-correct: like a thermostat that reduces heating when a room gets warm enough."
            }
          },
          "step3": {
            "text": {
              "fr": "These reinforcing loops create 'tipping points' — thresholds where the system becomes self-sustaining in its new state, even if we act.",
              "ar": "These reinforcing loops create 'tipping points' — thresholds where the system becomes self-sustaining in its new state, even if we act.",
              "de": "These reinforcing loops create 'tipping points' — thresholds where the system becomes self-sustaining in its new state, even if we act."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Balancing (negative) feedback loops — the system naturally corrects itself toward a stable temperature",
          "ar": "Balancing (negative) feedback loops — the system naturally corrects itself toward a stable temperature",
          "de": "Balancing (negative) feedback loops — the system naturally corrects itself toward a stable temperature"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Balancing loops RESIST change. But what we see here ACCELERATES change. The ice-albedo feedback is a reinforcing, not balancing, loop.",
              "ar": "Balancing loops RESIST change. But what we see here ACCELERATES change. The ice-albedo feedback is a reinforcing, not balancing, loop.",
              "de": "Balancing loops RESIST change. But what we see here ACCELERATES change. The ice-albedo feedback is a reinforcing, not balancing, loop."
            }
          },
          "step2": {
            "text": {
              "fr": "The Earth does have some natural cooling mechanisms (balancing loops), but the reinforcing loops in this scenario are currently dominating.",
              "ar": "The Earth does have some natural cooling mechanisms (balancing loops), but the reinforcing loops in this scenario are currently dominating.",
              "de": "The Earth does have some natural cooling mechanisms (balancing loops), but the reinforcing loops in this scenario are currently dominating."
            }
          },
          "step3": {
            "text": {
              "fr": "Key distinction: balancing loops → stabilise systems. Reinforcing loops → accelerate change (for better OR worse).",
              "ar": "Key distinction: balancing loops → stabilise systems. Reinforcing loops → accelerate change (for better OR worse).",
              "de": "Key distinction: balancing loops → stabilise systems. Reinforcing loops → accelerate change (for better OR worse)."
            }
          }
        }
      }
    ]
  },
  "ld-sys-1215-002": {
    "scenario": {
      "text": {
        "fr": "A child is working on antibiotic resistance as a co-evolutionary system. The rule is clear and one clue is true.",
        "ar": "A child is working on antibiotic resistance as a co-evolutionary system. The rule is clear and one clue is true.",
        "de": "A child is working on antibiotic resistance as a co-evolutionary system. The rule is clear and one clue is true."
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
            "fr": "How does system change help you choose the answer?",
            "ar": "How does system change help you choose the answer?",
            "de": "How does system change help you choose the answer?"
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
              "fr": "First, notice the rule in this system change question.",
              "ar": "First, notice the rule in this system change question.",
              "de": "First, notice the rule in this system change question."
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
              "fr": "That gives the most reasonable answer for antibiotic resistance as a co-evolutionary system.",
              "ar": "That gives the most reasonable answer for antibiotic resistance as a co-evolutionary system.",
              "de": "That gives the most reasonable answer for antibiotic resistance as a co-evolutionary system."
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
              "fr": "That gives the most reasonable answer for antibiotic resistance as a co-evolutionary system.",
              "ar": "That gives the most reasonable answer for antibiotic resistance as a co-evolutionary system.",
              "de": "That gives the most reasonable answer for antibiotic resistance as a co-evolutionary system."
            }
          }
        }
      }
    ]
  },
  "ld-sys-1215-003": {
    "scenario": {
      "text": {
        "fr": "A child is working on social media algorithms and polarisation. The rule is clear and one clue is true.",
        "ar": "A child is working on social media algorithms and polarisation. The rule is clear and one clue is true.",
        "de": "A child is working on social media algorithms and polarisation. The rule is clear and one clue is true."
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
            "fr": "How does system change help you choose the answer?",
            "ar": "How does system change help you choose the answer?",
            "de": "How does system change help you choose the answer?"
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
              "fr": "First, notice the rule in this system change question.",
              "ar": "First, notice the rule in this system change question.",
              "de": "First, notice the rule in this system change question."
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
              "fr": "That gives the most reasonable answer for social media algorithms and polarisation.",
              "ar": "That gives the most reasonable answer for social media algorithms and polarisation.",
              "de": "That gives the most reasonable answer for social media algorithms and polarisation."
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
              "fr": "That gives the most reasonable answer for social media algorithms and polarisation.",
              "ar": "That gives the most reasonable answer for social media algorithms and polarisation.",
              "de": "That gives the most reasonable answer for social media algorithms and polarisation."
            }
          }
        }
      }
    ]
  },
  "ld-sys-1215-004": {
    "scenario": {
      "text": {
        "fr": "A child is working on economic supply-demand feedback loops. The rule is clear and one clue is true.",
        "ar": "A child is working on economic supply-demand feedback loops. The rule is clear and one clue is true.",
        "de": "A child is working on economic supply-demand feedback loops. The rule is clear and one clue is true."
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
            "fr": "How does system change help you choose the answer?",
            "ar": "How does system change help you choose the answer?",
            "de": "How does system change help you choose the answer?"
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
              "fr": "First, notice the rule in this system change question.",
              "ar": "First, notice the rule in this system change question.",
              "de": "First, notice the rule in this system change question."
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
              "fr": "That gives the most reasonable answer for economic supply-demand feedback loops.",
              "ar": "That gives the most reasonable answer for economic supply-demand feedback loops.",
              "de": "That gives the most reasonable answer for economic supply-demand feedback loops."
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
              "fr": "That gives the most reasonable answer for economic supply-demand feedback loops.",
              "ar": "That gives the most reasonable answer for economic supply-demand feedback loops.",
              "de": "That gives the most reasonable answer for economic supply-demand feedback loops."
            }
          }
        }
      }
    ]
  },
  "ld-sys-1215-005": {
    "scenario": {
      "text": {
        "fr": "A child is working on health system — patient load / hospital capacity. The rule is clear and one clue is true.",
        "ar": "A child is working on health system — patient load / hospital capacity. The rule is clear and one clue is true.",
        "de": "A child is working on health system — patient load / hospital capacity. The rule is clear and one clue is true."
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
            "fr": "How does system change help you choose the answer?",
            "ar": "How does system change help you choose the answer?",
            "de": "How does system change help you choose the answer?"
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
              "fr": "First, notice the rule in this system change question.",
              "ar": "First, notice the rule in this system change question.",
              "de": "First, notice the rule in this system change question."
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
              "fr": "That gives the most reasonable answer for health system — patient load / hospital capacity.",
              "ar": "That gives the most reasonable answer for health system — patient load / hospital capacity.",
              "de": "That gives the most reasonable answer for health system — patient load / hospital capacity."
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
              "fr": "That gives the most reasonable answer for health system — patient load / hospital capacity.",
              "ar": "That gives the most reasonable answer for health system — patient load / hospital capacity.",
              "de": "That gives the most reasonable answer for health system — patient load / hospital capacity."
            }
          }
        }
      }
    ]
  }
} as const satisfies Record<string, ScenarioQuestionLocaleOverrides>;
