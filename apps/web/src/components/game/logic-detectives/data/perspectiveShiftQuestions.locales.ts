import type { ScenarioQuestionLocaleOverrides } from './scenarioLocales';

export const logicPerspectiveShiftQuestionsLocaleOverrides = {
  "ld-ps-810-001-broken-vase": {
    "scenario": {
      "text": {
        "fr": "Alex thinks the vase broke by accident — she was in the kitchen and heard a crash. Sam thinks someone broke it on purpose — he saw his sister looking guilty near the shelf just before. They are both describing the same broken vase.",
        "ar": "Alex thinks the vase broke by accident — she was in the kitchen and heard a crash. Sam thinks someone broke it on purpose — he saw his sister looking guilty near the shelf just before. They are both describing the same broken vase.",
        "de": "Alex thinks the vase broke by accident — she was in the kitchen and heard a crash. Sam thinks someone broke it on purpose — he saw his sister looking guilty near the shelf just before. They are both describing the same broken vase."
      }
    },
    "challenge": {
      "fr": "Can both Alex and Sam be making sense, even though they have different ideas about what happened?",
      "ar": "Can both Alex and Sam be making sense, even though they have different ideas about what happened?",
      "de": "Can both Alex and Sam be making sense, even though they have different ideas about what happened?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "What information did each person have that the other did not?",
            "ar": "What information did each person have that the other did not?",
            "de": "What information did each person have that the other did not?"
          }
        },
        {
          "text": {
            "fr": "What additional information would help you figure out who is right?",
            "ar": "What additional information would help you figure out who is right?",
            "de": "What additional information would help you figure out who is right?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Yes — they each saw different things, so they reached different but valid conclusions",
          "ar": "Yes — they each saw different things, so they reached different but valid conclusions",
          "de": "Yes — they each saw different things, so they reached different but valid conclusions"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Exactly right. Their different conclusions came from different evidence — not because one is lying.",
              "ar": "Exactly right. Their different conclusions came from different evidence — not because one is lying.",
              "de": "Exactly right. Their different conclusions came from different evidence — not because one is lying."
            }
          },
          "step2": {
            "text": {
              "fr": "This is perspective shift: the same event looks different depending on what information you have.",
              "ar": "This is perspective shift: the same event looks different depending on what information you have.",
              "de": "This is perspective shift: the same event looks different depending on what information you have."
            }
          },
          "step3": {
            "text": {
              "fr": "A good detective always asks: \"What information am I missing that might change my view?\"",
              "ar": "A good detective always asks: \"What information am I missing that might change my view?\"",
              "de": "A good detective always asks: \"What information am I missing that might change my view?\""
            }
          }
        }
      },
      {
        "action": {
          "fr": "No — one of them must be wrong because they have different ideas",
          "ar": "No — one of them must be wrong because they have different ideas",
          "de": "No — one of them must be wrong because they have different ideas"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Not quite. Two people can reach different conclusions without either being wrong — if they have different information.",
              "ar": "Not quite. Two people can reach different conclusions without either being wrong — if they have different information.",
              "de": "Not quite. Two people can reach different conclusions without either being wrong — if they have different information."
            }
          },
          "step2": {
            "text": {
              "fr": "Think about what Alex knew (a crash sound) versus what Sam knew (a guilty look). Neither person is lying.",
              "ar": "Think about what Alex knew (a crash sound) versus what Sam knew (a guilty look). Neither person is lying.",
              "de": "Think about what Alex knew (a crash sound) versus what Sam knew (a guilty look). Neither person is lying."
            }
          },
          "step3": {
            "text": {
              "fr": "Different information → different conclusions. That is perspective shift.",
              "ar": "Different information → different conclusions. That is perspective shift.",
              "de": "Different information → different conclusions. That is perspective shift."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Only Alex is making sense — she heard the crash herself",
          "ar": "Only Alex is making sense — she heard the crash herself",
          "de": "Only Alex is making sense — she heard the crash herself"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Hearing a crash doesn't tell you whether it was an accident. Sam has extra information you don't have yet.",
              "ar": "Hearing a crash doesn't tell you whether it was an accident. Sam has extra information you don't have yet.",
              "de": "Hearing a crash doesn't tell you whether it was an accident. Sam has extra information you don't have yet."
            }
          },
          "step2": {
            "text": {
              "fr": "Sam saw something that Alex didn't see. His conclusion makes sense given his evidence.",
              "ar": "Sam saw something that Alex didn't see. His conclusion makes sense given his evidence.",
              "de": "Sam saw something that Alex didn't see. His conclusion makes sense given his evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "A good detective considers ALL available evidence — not just their own.",
              "ar": "A good detective considers ALL available evidence — not just their own.",
              "de": "A good detective considers ALL available evidence — not just their own."
            }
          }
        }
      }
    ]
  },
  "ld-ps-1113-001-school-uniforms": {
    "scenario": {
      "text": {
        "fr": "A school has just introduced mandatory uniforms. A parent, a teacher, and a student all have very different opinions about whether it is a good idea.",
        "ar": "A school has just introduced mandatory uniforms. A parent, a teacher, and a student all have very different opinions about whether it is a good idea.",
        "de": "A school has just introduced mandatory uniforms. A parent, a teacher, and a student all have very different opinions about whether it is a good idea."
      }
    },
    "challenge": {
      "fr": "What information does EACH person have that the others might not? Choose the answer that best explains all three perspectives.",
      "ar": "What information does EACH person have that the others might not? Choose the answer that best explains all three perspectives.",
      "de": "What information does EACH person have that the others might not? Choose the answer that best explains all three perspectives."
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "What information does each person have that shapes their view?",
            "ar": "What information does each person have that shapes their view?",
            "de": "What information does each person have that shapes their view?"
          }
        },
        {
          "text": {
            "fr": "If you could give each person one piece of information that would change their view, what would it be?",
            "ar": "If you could give each person one piece of information that would change their view, what would it be?",
            "de": "If you could give each person one piece of information that would change their view, what would it be?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Parent: worries about cost and fairness. Teacher: sees less bullying about clothes. Student: loses personal expression.",
          "ar": "Parent: worries about cost and fairness. Teacher: sees less bullying about clothes. Student: loses personal expression.",
          "de": "Parent: worries about cost and fairness. Teacher: sees less bullying about clothes. Student: loses personal expression."
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Sharp thinking! Each person has different stakes — financial, professional, and personal identity.",
              "ar": "Sharp thinking! Each person has different stakes — financial, professional, and personal identity.",
              "de": "Sharp thinking! Each person has different stakes — financial, professional, and personal identity."
            }
          },
          "step2": {
            "text": {
              "fr": "Their different information explains their different opinions — no one is simply 'right' or 'wrong'.",
              "ar": "Their different information explains their different opinions — no one is simply 'right' or 'wrong'.",
              "de": "Their different information explains their different opinions — no one is simply 'right' or 'wrong'."
            }
          },
          "step3": {
            "text": {
              "fr": "Perspective shift is a superpower — you can understand people you disagree with.",
              "ar": "Perspective shift is a superpower — you can understand people you disagree with.",
              "de": "Perspective shift is a superpower — you can understand people you disagree with."
            }
          }
        }
      },
      {
        "action": {
          "fr": "The parent and student are wrong — the teacher is the expert on what is best for school",
          "ar": "The parent and student are wrong — the teacher is the expert on what is best for school",
          "de": "The parent and student are wrong — the teacher is the expert on what is best for school"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Expertise in teaching is real — but it doesn't mean the teacher's perspective covers everything that matters.",
              "ar": "Expertise in teaching is real — but it doesn't mean the teacher's perspective covers everything that matters.",
              "de": "Expertise in teaching is real — but it doesn't mean the teacher's perspective covers everything that matters."
            }
          },
          "step2": {
            "text": {
              "fr": "The parent knows about family budget constraints. The student knows what identity means to them. These are real data points.",
              "ar": "The parent knows about family budget constraints. The student knows what identity means to them. These are real data points.",
              "de": "The parent knows about family budget constraints. The student knows what identity means to them. These are real data points."
            }
          },
          "step3": {
            "text": {
              "fr": "A complete decision would consider all three perspectives — not just one.",
              "ar": "A complete decision would consider all three perspectives — not just one.",
              "de": "A complete decision would consider all three perspectives — not just one."
            }
          }
        }
      }
    ]
  },
  "ld-ps-810-002": {
    "scenario": {
      "text": {
        "fr": "A child is working on different view practice. The rule is clear and one clue is true.",
        "ar": "A child is working on different view practice. The rule is clear and one clue is true.",
        "de": "A child is working on different view practice. The rule is clear and one clue is true."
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
            "fr": "How does different view help you choose the answer?",
            "ar": "How does different view help you choose the answer?",
            "de": "How does different view help you choose the answer?"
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
              "fr": "First, notice the rule in this different view question.",
              "ar": "First, notice the rule in this different view question.",
              "de": "First, notice the rule in this different view question."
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
              "fr": "That gives the most reasonable answer for different view practice.",
              "ar": "That gives the most reasonable answer for different view practice.",
              "de": "That gives the most reasonable answer for different view practice."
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
              "fr": "That gives the most reasonable answer for different view practice.",
              "ar": "That gives the most reasonable answer for different view practice.",
              "de": "That gives the most reasonable answer for different view practice."
            }
          }
        }
      }
    ]
  },
  "ld-ps-810-003": {
    "scenario": {
      "text": {
        "fr": "A child is working on different view practice. The rule is clear and one clue is true.",
        "ar": "A child is working on different view practice. The rule is clear and one clue is true.",
        "de": "A child is working on different view practice. The rule is clear and one clue is true."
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
            "fr": "How does different view help you choose the answer?",
            "ar": "How does different view help you choose the answer?",
            "de": "How does different view help you choose the answer?"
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
              "fr": "First, notice the rule in this different view question.",
              "ar": "First, notice the rule in this different view question.",
              "de": "First, notice the rule in this different view question."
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
              "fr": "That gives the most reasonable answer for different view practice.",
              "ar": "That gives the most reasonable answer for different view practice.",
              "de": "That gives the most reasonable answer for different view practice."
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
              "fr": "That gives the most reasonable answer for different view practice.",
              "ar": "That gives the most reasonable answer for different view practice.",
              "de": "That gives the most reasonable answer for different view practice."
            }
          }
        }
      }
    ]
  },
  "ld-ps-810-004": {
    "scenario": {
      "text": {
        "fr": "A child is working on different view practice. The rule is clear and one clue is true.",
        "ar": "A child is working on different view practice. The rule is clear and one clue is true.",
        "de": "A child is working on different view practice. The rule is clear and one clue is true."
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
            "fr": "How does different view help you choose the answer?",
            "ar": "How does different view help you choose the answer?",
            "de": "How does different view help you choose the answer?"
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
              "fr": "First, notice the rule in this different view question.",
              "ar": "First, notice the rule in this different view question.",
              "de": "First, notice the rule in this different view question."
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
              "fr": "That gives the most reasonable answer for different view practice.",
              "ar": "That gives the most reasonable answer for different view practice.",
              "de": "That gives the most reasonable answer for different view practice."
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
              "fr": "That gives the most reasonable answer for different view practice.",
              "ar": "That gives the most reasonable answer for different view practice.",
              "de": "That gives the most reasonable answer for different view practice."
            }
          }
        }
      }
    ]
  },
  "ld-ps-810-005": {
    "scenario": {
      "text": {
        "fr": "A child is working on different view practice. The rule is clear and one clue is true.",
        "ar": "A child is working on different view practice. The rule is clear and one clue is true.",
        "de": "A child is working on different view practice. The rule is clear and one clue is true."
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
            "fr": "How does different view help you choose the answer?",
            "ar": "How does different view help you choose the answer?",
            "de": "How does different view help you choose the answer?"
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
              "fr": "First, notice the rule in this different view question.",
              "ar": "First, notice the rule in this different view question.",
              "de": "First, notice the rule in this different view question."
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
              "fr": "That gives the most reasonable answer for different view practice.",
              "ar": "That gives the most reasonable answer for different view practice.",
              "de": "That gives the most reasonable answer for different view practice."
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
              "fr": "That gives the most reasonable answer for different view practice.",
              "ar": "That gives the most reasonable answer for different view practice.",
              "de": "That gives the most reasonable answer for different view practice."
            }
          }
        }
      }
    ]
  }
} as const satisfies Record<string, ScenarioQuestionLocaleOverrides>;
