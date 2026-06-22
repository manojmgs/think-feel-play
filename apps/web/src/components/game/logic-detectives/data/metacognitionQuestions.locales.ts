import type { ScenarioQuestionLocaleOverrides } from './scenarioLocales';

export const logicMetacognitionQuestionsLocaleOverrides = {
  "ld-meta-812-001": {
    "scenario": {
      "text": {
        "fr": "Kavya has been studying for a math test for 2 hours by re-reading her notes. She feels like she understands everything. But when she tests herself with practice problems, she gets most wrong. She is confused.",
        "ar": "Kavya has been studying for a math test for 2 hours by re-reading her notes. She feels like she understands everything. But when she tests herself with practice problems, she gets most wrong. She is confused.",
        "de": "Kavya has been studying for a math test for 2 hours by re-reading her notes. She feels like she understands everything. But when she tests herself with practice problems, she gets most wrong. She is confused."
      }
    },
    "challenge": {
      "fr": "What is the gap between Kavya's feeling of understanding and her actual understanding? What metacognitive insight could help her?",
      "ar": "What is the gap between Kavya's feeling of understanding and her actual understanding? What metacognitive insight could help her?",
      "de": "What is the gap between Kavya's feeling of understanding and her actual understanding? What metacognitive insight could help her?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "What is the difference between 'recognising something when you see it' and 'being able to do it yourself'? How does this apply to studying?",
            "ar": "What is the difference between 'recognising something when you see it' and 'being able to do it yourself'? How does this apply to studying?",
            "de": "What is the difference between 'recognising something when you see it' and 'being able to do it yourself'? How does this apply to studying?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "She is experiencing the 'illusion of knowing' — re-reading feels familiar but doesn't build ability to APPLY the knowledge",
          "ar": "She is experiencing the 'illusion of knowing' — re-reading feels familiar but doesn't build ability to APPLY the knowledge",
          "de": "She is experiencing the 'illusion of knowing' — re-reading feels familiar but doesn't build ability to APPLY the knowledge"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Brilliant metacognitive insight! Familiarity (feeling of knowing) and actual recall/application are DIFFERENT mental processes.",
              "ar": "Brilliant metacognitive insight! Familiarity (feeling of knowing) and actual recall/application are DIFFERENT mental processes.",
              "de": "Brilliant metacognitive insight! Familiarity (feeling of knowing) and actual recall/application are DIFFERENT mental processes."
            }
          },
          "step2": {
            "text": {
              "fr": "This is called 'metacognitive monitoring failure': Kavya's brain confused recognition with retrieval. She mistook fluency for mastery.",
              "ar": "This is called 'metacognitive monitoring failure': Kavya's brain confused recognition with retrieval. She mistook fluency for mastery.",
              "de": "This is called 'metacognitive monitoring failure': Kavya's brain confused recognition with retrieval. She mistook fluency for mastery."
            }
          },
          "step3": {
            "text": {
              "fr": "Better strategy: test yourself FIRST (retrieval practice). If you can't recall it without looking, you don't know it yet. Struggle = learning signal.",
              "ar": "Better strategy: test yourself FIRST (retrieval practice). If you can't recall it without looking, you don't know it yet. Struggle = learning signal.",
              "de": "Better strategy: test yourself FIRST (retrieval practice). If you can't recall it without looking, you don't know it yet. Struggle = learning signal."
            }
          }
        }
      },
      {
        "action": {
          "fr": "She should study longer — 2 hours is not enough for math",
          "ar": "She should study longer — 2 hours is not enough for math",
          "de": "She should study longer — 2 hours is not enough for math"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "More time with the WRONG strategy won't help. The problem is the METHOD, not the amount of time.",
              "ar": "More time with the WRONG strategy won't help. The problem is the METHOD, not the amount of time.",
              "de": "More time with the WRONG strategy won't help. The problem is the METHOD, not the amount of time."
            }
          },
          "step2": {
            "text": {
              "fr": "Re-reading creates familiarity but not mastery. Kavya needs ACTIVE retrieval — closing the book and trying to solve problems.",
              "ar": "Re-reading creates familiarity but not mastery. Kavya needs ACTIVE retrieval — closing the book and trying to solve problems.",
              "de": "Re-reading creates familiarity but not mastery. Kavya needs ACTIVE retrieval — closing the book and trying to solve problems."
            }
          },
          "step3": {
            "text": {
              "fr": "Metacognitive insight: always CHECK your understanding actively. Don't trust the feeling of familiarity — test yourself instead.",
              "ar": "Metacognitive insight: always CHECK your understanding actively. Don't trust the feeling of familiarity — test yourself instead.",
              "de": "Metacognitive insight: always CHECK your understanding actively. Don't trust the feeling of familiarity — test yourself instead."
            }
          }
        }
      },
      {
        "action": {
          "fr": "She should ask the teacher for simpler problems — the test material might be too hard",
          "ar": "She should ask the teacher for simpler problems — the test material might be too hard",
          "de": "She should ask the teacher for simpler problems — the test material might be too hard"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Maybe, but the first step should be understanding WHY she failed. The issue might be her study strategy, not the content difficulty.",
              "ar": "Maybe, but the first step should be understanding WHY she failed. The issue might be her study strategy, not the content difficulty.",
              "de": "Maybe, but the first step should be understanding WHY she failed. The issue might be her study strategy, not the content difficulty."
            }
          },
          "step2": {
            "text": {
              "fr": "Metacognitive self-assessment: 'Was my study method effective? How do I know when I actually understand something?'",
              "ar": "Metacognitive self-assessment: 'Was my study method effective? How do I know when I actually understand something?'",
              "de": "Metacognitive self-assessment: 'Was my study method effective? How do I know when I actually understand something?'"
            }
          },
          "step3": {
            "text": {
              "fr": "Changing strategy first: try practice problems → identify gaps → review → test again. This is active learning with self-monitoring.",
              "ar": "Changing strategy first: try practice problems → identify gaps → review → test again. This is active learning with self-monitoring.",
              "de": "Changing strategy first: try practice problems → identify gaps → review → test again. This is active learning with self-monitoring."
            }
          }
        }
      },
      {
        "action": {
          "fr": "She should give up on math — maybe it is not her strength",
          "ar": "She should give up on math — maybe it is not her strength",
          "de": "She should give up on math — maybe it is not her strength"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "This is a 'fixed mindset' response. The problem is not ability — it is study strategy. That can always be changed.",
              "ar": "This is a 'fixed mindset' response. The problem is not ability — it is study strategy. That can always be changed.",
              "de": "This is a 'fixed mindset' response. The problem is not ability — it is study strategy. That can always be changed."
            }
          },
          "step2": {
            "text": {
              "fr": "Metacognition teaches: when you are not learning, it is a SIGNAL to change your strategy — not evidence of inability.",
              "ar": "Metacognition teaches: when you are not learning, it is a SIGNAL to change your strategy — not evidence of inability.",
              "de": "Metacognition teaches: when you are not learning, it is a SIGNAL to change your strategy — not evidence of inability."
            }
          },
          "step3": {
            "text": {
              "fr": "Better: reflect on the strategy, not the self. 'My approach was ineffective' is more useful than 'I am bad at this'.",
              "ar": "Better: reflect on the strategy, not the self. 'My approach was ineffective' is more useful than 'I am bad at this'.",
              "de": "Better: reflect on the strategy, not the self. 'My approach was ineffective' is more useful than 'I am bad at this'."
            }
          }
        }
      }
    ]
  },
  "ld-meta-812-002": {
    "scenario": {
      "text": {
        "fr": "Rohan, who just started learning chess, confidently beats all his friends. He says: 'I am probably one of the best players in the school.' A week later he enters the school tournament and loses every single game.",
        "ar": "Rohan, who just started learning chess, confidently beats all his friends. He says: 'I am probably one of the best players in the school.' A week later he enters the school tournament and loses every single game.",
        "de": "Rohan, who just started learning chess, confidently beats all his friends. He says: 'I am probably one of the best players in the school.' A week later he enters the school tournament and loses every single game."
      }
    },
    "challenge": {
      "fr": "Why did Rohan overestimate his skill so dramatically? What metacognitive pattern explains this?",
      "ar": "Why did Rohan overestimate his skill so dramatically? What metacognitive pattern explains this?",
      "de": "Why did Rohan overestimate his skill so dramatically? What metacognitive pattern explains this?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "How can someone know what they DON'T know? What strategies help you identify the boundaries of your own knowledge?",
            "ar": "How can someone know what they DON'T know? What strategies help you identify the boundaries of your own knowledge?",
            "de": "How can someone know what they DON'T know? What strategies help you identify the boundaries of your own knowledge?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "The Dunning-Kruger effect — beginners lack the skill to recognise how much they don't yet know",
          "ar": "The Dunning-Kruger effect — beginners lack the skill to recognise how much they don't yet know",
          "de": "The Dunning-Kruger effect — beginners lack the skill to recognise how much they don't yet know"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Exactly! The Dunning-Kruger effect: beginners overestimate because they don't know enough to know what they don't know.",
              "ar": "Exactly! The Dunning-Kruger effect: beginners overestimate because they don't know enough to know what they don't know.",
              "de": "Exactly! The Dunning-Kruger effect: beginners overestimate because they don't know enough to know what they don't know."
            }
          },
          "step2": {
            "text": {
              "fr": "As skill increases, people become MORE aware of complexity and often temporarily feel LESS confident (knowing how much remains to learn).",
              "ar": "As skill increases, people become MORE aware of complexity and often temporarily feel LESS confident (knowing how much remains to learn).",
              "de": "As skill increases, people become MORE aware of complexity and often temporarily feel LESS confident (knowing how much remains to learn)."
            }
          },
          "step3": {
            "text": {
              "fr": "Metacognitive strategy: seek out challenges BEYOND your comfort zone to reveal the true boundaries of your knowledge.",
              "ar": "Metacognitive strategy: seek out challenges BEYOND your comfort zone to reveal the true boundaries of your knowledge.",
              "de": "Metacognitive strategy: seek out challenges BEYOND your comfort zone to reveal the true boundaries of your knowledge."
            }
          }
        }
      },
      {
        "action": {
          "fr": "His friends are bad players, so beating them gave Rohan false confidence",
          "ar": "His friends are bad players, so beating them gave Rohan false confidence",
          "de": "His friends are bad players, so beating them gave Rohan false confidence"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Partially right — his sample of comparison was limited. But the deeper issue is that he lacked awareness that his sample was too narrow.",
              "ar": "Partially right — his sample of comparison was limited. But the deeper issue is that he lacked awareness that his sample was too narrow.",
              "de": "Partially right — his sample of comparison was limited. But the deeper issue is that he lacked awareness that his sample was too narrow."
            }
          },
          "step2": {
            "text": {
              "fr": "This is the Dunning-Kruger pattern: not knowing how much you don't know. His friends being weak was part of it — but his self-assessment was also uncalibrated.",
              "ar": "This is the Dunning-Kruger pattern: not knowing how much you don't know. His friends being weak was part of it — but his self-assessment was also uncalibrated.",
              "de": "This is the Dunning-Kruger pattern: not knowing how much you don't know. His friends being weak was part of it — but his self-assessment was also uncalibrated."
            }
          },
          "step3": {
            "text": {
              "fr": "Both insights are valid! Good metacognition includes knowing: (1) the limits of your own knowledge, AND (2) the limits of your comparison sample.",
              "ar": "Both insights are valid! Good metacognition includes knowing: (1) the limits of your own knowledge, AND (2) the limits of your comparison sample.",
              "de": "Both insights are valid! Good metacognition includes knowing: (1) the limits of your own knowledge, AND (2) the limits of your comparison sample."
            }
          }
        }
      }
    ]
  },
  "ld-meta-812-003": {
    "scenario": {
      "text": {
        "fr": "A child is working on noticing and correcting a flawed reasoning pattern. The rule is clear and one clue is true.",
        "ar": "A child is working on noticing and correcting a flawed reasoning pattern. The rule is clear and one clue is true.",
        "de": "A child is working on noticing and correcting a flawed reasoning pattern. The rule is clear and one clue is true."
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
            "fr": "How does thinking check help you choose the answer?",
            "ar": "How does thinking check help you choose the answer?",
            "de": "How does thinking check help you choose the answer?"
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
              "fr": "First, notice the rule in this thinking check question.",
              "ar": "First, notice the rule in this thinking check question.",
              "de": "First, notice the rule in this thinking check question."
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
              "fr": "That gives the most reasonable answer for noticing and correcting a flawed reasoning pattern.",
              "ar": "That gives the most reasonable answer for noticing and correcting a flawed reasoning pattern.",
              "de": "That gives the most reasonable answer for noticing and correcting a flawed reasoning pattern."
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
              "fr": "That gives the most reasonable answer for noticing and correcting a flawed reasoning pattern.",
              "ar": "That gives the most reasonable answer for noticing and correcting a flawed reasoning pattern.",
              "de": "That gives the most reasonable answer for noticing and correcting a flawed reasoning pattern."
            }
          }
        }
      }
    ]
  },
  "ld-meta-812-004": {
    "scenario": {
      "text": {
        "fr": "A child is working on adjusting learning strategies after poor results. The rule is clear and one clue is true.",
        "ar": "A child is working on adjusting learning strategies after poor results. The rule is clear and one clue is true.",
        "de": "A child is working on adjusting learning strategies after poor results. The rule is clear and one clue is true."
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
            "fr": "How does thinking check help you choose the answer?",
            "ar": "How does thinking check help you choose the answer?",
            "de": "How does thinking check help you choose the answer?"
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
              "fr": "First, notice the rule in this thinking check question.",
              "ar": "First, notice the rule in this thinking check question.",
              "de": "First, notice the rule in this thinking check question."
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
              "fr": "That gives the most reasonable answer for adjusting learning strategies after poor results.",
              "ar": "That gives the most reasonable answer for adjusting learning strategies after poor results.",
              "de": "That gives the most reasonable answer for adjusting learning strategies after poor results."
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
              "fr": "That gives the most reasonable answer for adjusting learning strategies after poor results.",
              "ar": "That gives the most reasonable answer for adjusting learning strategies after poor results.",
              "de": "That gives the most reasonable answer for adjusting learning strategies after poor results."
            }
          }
        }
      }
    ]
  },
  "ld-meta-812-005": {
    "scenario": {
      "text": {
        "fr": "A child is working on distinguishing confusion from understanding. The rule is clear and one clue is true.",
        "ar": "A child is working on distinguishing confusion from understanding. The rule is clear and one clue is true.",
        "de": "A child is working on distinguishing confusion from understanding. The rule is clear and one clue is true."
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
            "fr": "How does thinking check help you choose the answer?",
            "ar": "How does thinking check help you choose the answer?",
            "de": "How does thinking check help you choose the answer?"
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
              "fr": "First, notice the rule in this thinking check question.",
              "ar": "First, notice the rule in this thinking check question.",
              "de": "First, notice the rule in this thinking check question."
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
              "fr": "That gives the most reasonable answer for distinguishing confusion from understanding.",
              "ar": "That gives the most reasonable answer for distinguishing confusion from understanding.",
              "de": "That gives the most reasonable answer for distinguishing confusion from understanding."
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
              "fr": "That gives the most reasonable answer for distinguishing confusion from understanding.",
              "ar": "That gives the most reasonable answer for distinguishing confusion from understanding.",
              "de": "That gives the most reasonable answer for distinguishing confusion from understanding."
            }
          }
        }
      }
    ]
  },
  "ld-meta-1215-001": {
    "scenario": {
      "text": {
        "fr": "Ananya has a strong belief that 'people are basically selfish'. She reads news articles and naturally notices stories that confirm this belief. She rarely notices stories about selfless kindness. A friend challenges her to do a 'balanced reading experiment': read 5 stories actively looking for selflessness.",
        "ar": "Ananya has a strong belief that 'people are basically selfish'. She reads news articles and naturally notices stories that confirm this belief. She rarely notices stories about selfless kindness. A friend challenges her to do a 'balanced reading experiment': read 5 stories actively looking for selflessness.",
        "de": "Ananya has a strong belief that 'people are basically selfish'. She reads news articles and naturally notices stories that confirm this belief. She rarely notices stories about selfless kindness. A friend challenges her to do a 'balanced reading experiment': read 5 stories actively looking for selflessness."
      }
    },
    "challenge": {
      "fr": "What cognitive bias is Ananya experiencing? How can the experiment help her apply metacognitive correction?",
      "ar": "What cognitive bias is Ananya experiencing? How can the experiment help her apply metacognitive correction?",
      "de": "What cognitive bias is Ananya experiencing? How can the experiment help her apply metacognitive correction?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "What does it mean to hold a belief 'with calibrated confidence'? How is that different from certainty or doubt?",
            "ar": "What does it mean to hold a belief 'with calibrated confidence'? How is that different from certainty or doubt?",
            "de": "What does it mean to hold a belief 'with calibrated confidence'? How is that different from certainty or doubt?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Confirmation bias — the experiment helps by forcing deliberate search for DISCONFIRMING evidence, recalibrating her mental model",
          "ar": "Confirmation bias — the experiment helps by forcing deliberate search for DISCONFIRMING evidence, recalibrating her mental model",
          "de": "Confirmation bias — the experiment helps by forcing deliberate search for DISCONFIRMING evidence, recalibrating her mental model"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Sharp! Confirmation bias: our minds naturally filter for evidence that matches existing beliefs. We SEE what we already believe.",
              "ar": "Sharp! Confirmation bias: our minds naturally filter for evidence that matches existing beliefs. We SEE what we already believe.",
              "de": "Sharp! Confirmation bias: our minds naturally filter for evidence that matches existing beliefs. We SEE what we already believe."
            }
          },
          "step2": {
            "text": {
              "fr": "The experiment forces metacognitive debiasing: deliberately looking for counter-examples. This is how to overcome unconscious filtering.",
              "ar": "The experiment forces metacognitive debiasing: deliberately looking for counter-examples. This is how to overcome unconscious filtering.",
              "de": "The experiment forces metacognitive debiasing: deliberately looking for counter-examples. This is how to overcome unconscious filtering."
            }
          },
          "step3": {
            "text": {
              "fr": "After the experiment, Ananya can hold her belief more accurately: 'Some people are selfish some of the time' rather than an absolute claim.",
              "ar": "After the experiment, Ananya can hold her belief more accurately: 'Some people are selfish some of the time' rather than an absolute claim.",
              "de": "After the experiment, Ananya can hold her belief more accurately: 'Some people are selfish some of the time' rather than an absolute claim."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Ananya's belief is correct — news does mostly show selfish behaviour",
          "ar": "Ananya's belief is correct — news does mostly show selfish behaviour",
          "de": "Ananya's belief is correct — news does mostly show selfish behaviour"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "News outlets do over-report negative events (negativity bias in media). But the question here is about Ananya's COGNITIVE PROCESS, not news accuracy.",
              "ar": "News outlets do over-report negative events (negativity bias in media). But the question here is about Ananya's COGNITIVE PROCESS, not news accuracy.",
              "de": "News outlets do over-report negative events (negativity bias in media). But the question here is about Ananya's COGNITIVE PROCESS, not news accuracy."
            }
          },
          "step2": {
            "text": {
              "fr": "The friend's experiment is valuable regardless: it trains Ananya to notice things she was FILTERING OUT — even if negative events are more common.",
              "ar": "The friend's experiment is valuable regardless: it trains Ananya to notice things she was FILTERING OUT — even if negative events are more common.",
              "de": "The friend's experiment is valuable regardless: it trains Ananya to notice things she was FILTERING OUT — even if negative events are more common."
            }
          },
          "step3": {
            "text": {
              "fr": "Metacognition: even when our beliefs are partly correct, we should ask — 'Am I seeing the full picture, or only the part that fits my existing view?'",
              "ar": "Metacognition: even when our beliefs are partly correct, we should ask — 'Am I seeing the full picture, or only the part that fits my existing view?'",
              "de": "Metacognition: even when our beliefs are partly correct, we should ask — 'Am I seeing the full picture, or only the part that fits my existing view?'"
            }
          }
        }
      }
    ]
  },
  "ld-meta-1215-002": {
    "scenario": {
      "text": {
        "fr": "A child is working on calibrating certainty in an argument. The rule is clear and one clue is true.",
        "ar": "A child is working on calibrating certainty in an argument. The rule is clear and one clue is true.",
        "de": "A child is working on calibrating certainty in an argument. The rule is clear and one clue is true."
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
            "fr": "How does thinking check help you choose the answer?",
            "ar": "How does thinking check help you choose the answer?",
            "de": "How does thinking check help you choose the answer?"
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
              "fr": "First, notice the rule in this thinking check question.",
              "ar": "First, notice the rule in this thinking check question.",
              "de": "First, notice the rule in this thinking check question."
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
              "fr": "That gives the most reasonable answer for calibrating certainty in an argument.",
              "ar": "That gives the most reasonable answer for calibrating certainty in an argument.",
              "de": "That gives the most reasonable answer for calibrating certainty in an argument."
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
              "fr": "That gives the most reasonable answer for calibrating certainty in an argument.",
              "ar": "That gives the most reasonable answer for calibrating certainty in an argument.",
              "de": "That gives the most reasonable answer for calibrating certainty in an argument."
            }
          }
        }
      }
    ]
  },
  "ld-meta-1215-003": {
    "scenario": {
      "text": {
        "fr": "A child is working on recognising when to revise a belief. The rule is clear and one clue is true.",
        "ar": "A child is working on recognising when to revise a belief. The rule is clear and one clue is true.",
        "de": "A child is working on recognising when to revise a belief. The rule is clear and one clue is true."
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
            "fr": "How does thinking check help you choose the answer?",
            "ar": "How does thinking check help you choose the answer?",
            "de": "How does thinking check help you choose the answer?"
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
              "fr": "First, notice the rule in this thinking check question.",
              "ar": "First, notice the rule in this thinking check question.",
              "de": "First, notice the rule in this thinking check question."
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
              "fr": "That gives the most reasonable answer for recognising when to revise a belief.",
              "ar": "That gives the most reasonable answer for recognising when to revise a belief.",
              "de": "That gives the most reasonable answer for recognising when to revise a belief."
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
              "fr": "That gives the most reasonable answer for recognising when to revise a belief.",
              "ar": "That gives the most reasonable answer for recognising when to revise a belief.",
              "de": "That gives the most reasonable answer for recognising when to revise a belief."
            }
          }
        }
      }
    ]
  },
  "ld-meta-1215-004": {
    "scenario": {
      "text": {
        "fr": "A child is working on epistemic humility in group settings. The rule is clear and one clue is true.",
        "ar": "A child is working on epistemic humility in group settings. The rule is clear and one clue is true.",
        "de": "A child is working on epistemic humility in group settings. The rule is clear and one clue is true."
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
            "fr": "How does thinking check help you choose the answer?",
            "ar": "How does thinking check help you choose the answer?",
            "de": "How does thinking check help you choose the answer?"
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
              "fr": "First, notice the rule in this thinking check question.",
              "ar": "First, notice the rule in this thinking check question.",
              "de": "First, notice the rule in this thinking check question."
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
              "fr": "That gives the most reasonable answer for epistemic humility in group settings.",
              "ar": "That gives the most reasonable answer for epistemic humility in group settings.",
              "de": "That gives the most reasonable answer for epistemic humility in group settings."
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
              "fr": "That gives the most reasonable answer for epistemic humility in group settings.",
              "ar": "That gives the most reasonable answer for epistemic humility in group settings.",
              "de": "That gives the most reasonable answer for epistemic humility in group settings."
            }
          }
        }
      }
    ]
  },
  "ld-meta-1215-005": {
    "scenario": {
      "text": {
        "fr": "A child is working on metacognitive monitoring during problem solving. The rule is clear and one clue is true.",
        "ar": "A child is working on metacognitive monitoring during problem solving. The rule is clear and one clue is true.",
        "de": "A child is working on metacognitive monitoring during problem solving. The rule is clear and one clue is true."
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
            "fr": "How does thinking check help you choose the answer?",
            "ar": "How does thinking check help you choose the answer?",
            "de": "How does thinking check help you choose the answer?"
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
              "fr": "First, notice the rule in this thinking check question.",
              "ar": "First, notice the rule in this thinking check question.",
              "de": "First, notice the rule in this thinking check question."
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
              "fr": "That gives the most reasonable answer for metacognitive monitoring during problem solving.",
              "ar": "That gives the most reasonable answer for metacognitive monitoring during problem solving.",
              "de": "That gives the most reasonable answer for metacognitive monitoring during problem solving."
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
              "fr": "That gives the most reasonable answer for metacognitive monitoring during problem solving.",
              "ar": "That gives the most reasonable answer for metacognitive monitoring during problem solving.",
              "de": "That gives the most reasonable answer for metacognitive monitoring during problem solving."
            }
          }
        }
      }
    ]
  }
} as const satisfies Record<string, ScenarioQuestionLocaleOverrides>;
