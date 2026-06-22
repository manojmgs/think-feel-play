import type { ScenarioQuestionLocaleOverrides } from './scenarioLocales';

export const logicInductiveQuestionsLocaleOverrides = {
  "ld-ind-812-001": {
    "scenario": {
      "text": {
        "fr": "Every Monday for the past 6 weeks, it has been sunny in your city. Your friend says: 'I conclude that Mondays are always sunny here.' Is this a strong inductive conclusion?",
        "ar": "Every Monday for the past 6 weeks, it has been sunny in your city. Your friend says: 'I conclude that Mondays are always sunny here.' Is this a strong inductive conclusion?",
        "de": "Every Monday for the past 6 weeks, it has been sunny in your city. Your friend says: 'I conclude that Mondays are always sunny here.' Is this a strong inductive conclusion?"
      }
    },
    "challenge": {
      "fr": "How strong is this inductive conclusion? What would make it stronger or weaker?",
      "ar": "How strong is this inductive conclusion? What would make it stronger or weaker?",
      "de": "How strong is this inductive conclusion? What would make it stronger or weaker?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "What is the difference between 'always' and 'usually' in an inductive conclusion?",
            "ar": "What is the difference between 'always' and 'usually' in an inductive conclusion?",
            "de": "What is the difference between 'always' and 'usually' in an inductive conclusion?"
          }
        },
        {
          "text": {
            "fr": "How many weeks of data would make the conclusion more reliable? Why?",
            "ar": "How many weeks of data would make the conclusion more reliable? Why?",
            "de": "How many weeks of data would make the conclusion more reliable? Why?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Weak — 6 weeks is a small sample; the conclusion should say 'Mondays are usually sunny' not 'always'",
          "ar": "Weak — 6 weeks is a small sample; the conclusion should say 'Mondays are usually sunny' not 'always'",
          "de": "Weak — 6 weeks is a small sample; the conclusion should say 'Mondays are usually sunny' not 'always'"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Excellent inductive thinking! 6 weeks is a useful starting point, but claiming 'always' from a small sample overreaches.",
              "ar": "Excellent inductive thinking! 6 weeks is a useful starting point, but claiming 'always' from a small sample overreaches.",
              "de": "Excellent inductive thinking! 6 weeks is a useful starting point, but claiming 'always' from a small sample overreaches."
            }
          },
          "step2": {
            "text": {
              "fr": "Inductive conclusions are PROBABLE, not certain. More data = stronger conclusion. 'Always' requires far more evidence.",
              "ar": "Inductive conclusions are PROBABLE, not certain. More data = stronger conclusion. 'Always' requires far more evidence.",
              "de": "Inductive conclusions are PROBABLE, not certain. More data = stronger conclusion. 'Always' requires far more evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "The problem of induction: no matter how many sunny Mondays we observe, ONE rainy Monday disproves 'always'.",
              "ar": "The problem of induction: no matter how many sunny Mondays we observe, ONE rainy Monday disproves 'always'.",
              "de": "The problem of induction: no matter how many sunny Mondays we observe, ONE rainy Monday disproves 'always'."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Strong — 6 consistent observations is enough to conclude 'always'",
          "ar": "Strong — 6 consistent observations is enough to conclude 'always'",
          "de": "Strong — 6 consistent observations is enough to conclude 'always'"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Six is a useful start, but weather changes throughout the year. 6 weeks in summer vs. winter could give very different results.",
              "ar": "Six is a useful start, but weather changes throughout the year. 6 weeks in summer vs. winter could give very different results.",
              "de": "Six is a useful start, but weather changes throughout the year. 6 weeks in summer vs. winter could give very different results."
            }
          },
          "step2": {
            "text": {
              "fr": "Inductive reasoning never achieves 100% certainty. 'Strong induction' requires diverse, large samples.",
              "ar": "Inductive reasoning never achieves 100% certainty. 'Strong induction' requires diverse, large samples.",
              "de": "Inductive reasoning never achieves 100% certainty. 'Strong induction' requires diverse, large samples."
            }
          },
          "step3": {
            "text": {
              "fr": "A better claim: 'In the past 6 weeks, every Monday has been sunny. Mondays may tend to be sunny here.' More data needed for 'always'.",
              "ar": "A better claim: 'In the past 6 weeks, every Monday has been sunny. Mondays may tend to be sunny here.' More data needed for 'always'.",
              "de": "A better claim: 'In the past 6 weeks, every Monday has been sunny. Mondays may tend to be sunny here.' More data needed for 'always'."
            }
          }
        }
      },
      {
        "action": {
          "fr": "We cannot draw any conclusion at all from 6 weeks of data",
          "ar": "We cannot draw any conclusion at all from 6 weeks of data",
          "de": "We cannot draw any conclusion at all from 6 weeks of data"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Actually, 6 weeks IS enough to form a tentative conclusion — just not an absolute one like 'always'.",
              "ar": "Actually, 6 weeks IS enough to form a tentative conclusion — just not an absolute one like 'always'.",
              "de": "Actually, 6 weeks IS enough to form a tentative conclusion — just not an absolute one like 'always'."
            }
          },
          "step2": {
            "text": {
              "fr": "Induction allows PROBABLE conclusions. 'Mondays seem sunny here' is a legitimate inductive claim from 6 weeks.",
              "ar": "Induction allows PROBABLE conclusions. 'Mondays seem sunny here' is a legitimate inductive claim from 6 weeks.",
              "de": "Induction allows PROBABLE conclusions. 'Mondays seem sunny here' is a legitimate inductive claim from 6 weeks."
            }
          },
          "step3": {
            "text": {
              "fr": "Science itself depends on induction! Without some provisional conclusions from data, we could never form hypotheses.",
              "ar": "Science itself depends on induction! Without some provisional conclusions from data, we could never form hypotheses.",
              "de": "Science itself depends on induction! Without some provisional conclusions from data, we could never form hypotheses."
            }
          }
        }
      },
      {
        "action": {
          "fr": "It depends on whether the weather was checked by a reliable source",
          "ar": "It depends on whether the weather was checked by a reliable source",
          "de": "It depends on whether the weather was checked by a reliable source"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Source reliability matters — but the MAIN issue here is sample size and the word 'always' vs 'usually'.",
              "ar": "Source reliability matters — but the MAIN issue here is sample size and the word 'always' vs 'usually'.",
              "de": "Source reliability matters — but the MAIN issue here is sample size and the word 'always' vs 'usually'."
            }
          },
          "step2": {
            "text": {
              "fr": "Even with perfect data, 6 weeks still does not justify 'always'. This is the key insight about inductive limits.",
              "ar": "Even with perfect data, 6 weeks still does not justify 'always'. This is the key insight about inductive limits.",
              "de": "Even with perfect data, 6 weeks still does not justify 'always'. This is the key insight about inductive limits."
            }
          },
          "step3": {
            "text": {
              "fr": "Both source quality AND sample size matter in induction. This question primarily tests the sample size / 'always' issue.",
              "ar": "Both source quality AND sample size matter in induction. This question primarily tests the sample size / 'always' issue.",
              "de": "Both source quality AND sample size matter in induction. This question primarily tests the sample size / 'always' issue."
            }
          }
        }
      }
    ]
  },
  "ld-ind-812-002": {
    "scenario": {
      "text": {
        "fr": "Deepa visited three countries and found that all three had sunny weather. She concludes: 'Every country in the world has mostly sunny weather.' Her classmate, Ritu, says this is a hasty generalisation.",
        "ar": "Deepa visited three countries and found that all three had sunny weather. She concludes: 'Every country in the world has mostly sunny weather.' Her classmate, Ritu, says this is a hasty generalisation.",
        "de": "Deepa visited three countries and found that all three had sunny weather. She concludes: 'Every country in the world has mostly sunny weather.' Her classmate, Ritu, says this is a hasty generalisation."
      }
    },
    "challenge": {
      "fr": "Who is right — Deepa or Ritu? What is the problem with Deepa's inductive reasoning?",
      "ar": "Who is right — Deepa or Ritu? What is the problem with Deepa's inductive reasoning?",
      "de": "Who is right — Deepa or Ritu? What is the problem with Deepa's inductive reasoning?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "What makes a sample 'representative'? Why does it matter for inductive reasoning?",
            "ar": "What makes a sample 'representative'? Why does it matter for inductive reasoning?",
            "de": "What makes a sample 'representative'? Why does it matter for inductive reasoning?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Ritu is right — 3 countries is a tiny, non-representative sample for a claim about all countries",
          "ar": "Ritu is right — 3 countries is a tiny, non-representative sample for a claim about all countries",
          "de": "Ritu is right — 3 countries is a tiny, non-representative sample for a claim about all countries"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Exactly right! 3 out of ~195 countries is less than 2% of the world. The sample is too small and possibly not diverse.",
              "ar": "Exactly right! 3 out of ~195 countries is less than 2% of the world. The sample is too small and possibly not diverse.",
              "de": "Exactly right! 3 out of ~195 countries is less than 2% of the world. The sample is too small and possibly not diverse."
            }
          },
          "step2": {
            "text": {
              "fr": "A 'hasty generalisation' fallacy: drawing broad conclusions from a too-small or unrepresentative sample.",
              "ar": "A 'hasty generalisation' fallacy: drawing broad conclusions from a too-small or unrepresentative sample.",
              "de": "A 'hasty generalisation' fallacy: drawing broad conclusions from a too-small or unrepresentative sample."
            }
          },
          "step3": {
            "text": {
              "fr": "Also, Deepa may have visited only sunny countries (confirmation bias). A fair sample needs countries from different climates.",
              "ar": "Also, Deepa may have visited only sunny countries (confirmation bias). A fair sample needs countries from different climates.",
              "de": "Also, Deepa may have visited only sunny countries (confirmation bias). A fair sample needs countries from different climates."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Deepa is right — if three different countries have sunny weather, others probably do too",
          "ar": "Deepa is right — if three different countries have sunny weather, others probably do too",
          "de": "Deepa is right — if three different countries have sunny weather, others probably do too"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "This reasoning has a flaw. Countries in very different parts of the world (e.g., Iceland, Antarctica) have very little sun.",
              "ar": "This reasoning has a flaw. Countries in very different parts of the world (e.g., Iceland, Antarctica) have very little sun.",
              "de": "This reasoning has a flaw. Countries in very different parts of the world (e.g., Iceland, Antarctica) have very little sun."
            }
          },
          "step2": {
            "text": {
              "fr": "The quality of induction depends on sample SIZE (enough data) and sample DIVERSITY (covers different cases).",
              "ar": "The quality of induction depends on sample SIZE (enough data) and sample DIVERSITY (covers different cases).",
              "de": "The quality of induction depends on sample SIZE (enough data) and sample DIVERSITY (covers different cases)."
            }
          },
          "step3": {
            "text": {
              "fr": "Deepa visited 3 countries. To claim ALL countries are sunny, she would need a huge, geographically diverse sample.",
              "ar": "Deepa visited 3 countries. To claim ALL countries are sunny, she would need a huge, geographically diverse sample.",
              "de": "Deepa visited 3 countries. To claim ALL countries are sunny, she would need a huge, geographically diverse sample."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Both are partly right — 3 countries is small but it is a starting point for a hypothesis",
          "ar": "Both are partly right — 3 countries is small but it is a starting point for a hypothesis",
          "de": "Both are partly right — 3 countries is small but it is a starting point for a hypothesis"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Thoughtful! 3 countries could be the START of a hypothesis ('maybe many countries are sunny') but NOT enough for 'every country'.",
              "ar": "Thoughtful! 3 countries could be the START of a hypothesis ('maybe many countries are sunny') but NOT enough for 'every country'.",
              "de": "Thoughtful! 3 countries could be the START of a hypothesis ('maybe many countries are sunny') but NOT enough for 'every country'."
            }
          },
          "step2": {
            "text": {
              "fr": "The problem is specifically Deepa's claim of 'EVERY country'. That universal claim needs universal (or near-universal) evidence.",
              "ar": "The problem is specifically Deepa's claim of 'EVERY country'. That universal claim needs universal (or near-universal) evidence.",
              "de": "The problem is specifically Deepa's claim of 'EVERY country'. That universal claim needs universal (or near-universal) evidence."
            }
          },
          "step3": {
            "text": {
              "fr": "Ritu is more right here: the reasoning commits the hasty generalisation fallacy. But you are right that 3 can start an inquiry.",
              "ar": "Ritu is more right here: the reasoning commits the hasty generalisation fallacy. But you are right that 3 can start an inquiry.",
              "de": "Ritu is more right here: the reasoning commits the hasty generalisation fallacy. But you are right that 3 can start an inquiry."
            }
          }
        }
      }
    ]
  },
  "ld-ind-812-003": {
    "scenario": {
      "text": {
        "fr": "A child is working on scientific experiment observations. The rule is clear and one clue is true.",
        "ar": "A child is working on scientific experiment observations. The rule is clear and one clue is true.",
        "de": "A child is working on scientific experiment observations. The rule is clear and one clue is true."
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
            "fr": "How does pattern evidence help you choose the answer?",
            "ar": "How does pattern evidence help you choose the answer?",
            "de": "How does pattern evidence help you choose the answer?"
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
              "fr": "First, notice the rule in this pattern evidence question.",
              "ar": "First, notice the rule in this pattern evidence question.",
              "de": "First, notice the rule in this pattern evidence question."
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
              "fr": "That gives the most reasonable answer for scientific experiment observations.",
              "ar": "That gives the most reasonable answer for scientific experiment observations.",
              "de": "That gives the most reasonable answer for scientific experiment observations."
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
              "fr": "That gives the most reasonable answer for scientific experiment observations.",
              "ar": "That gives the most reasonable answer for scientific experiment observations.",
              "de": "That gives the most reasonable answer for scientific experiment observations."
            }
          }
        }
      }
    ]
  },
  "ld-ind-812-004": {
    "scenario": {
      "text": {
        "fr": "A child is working on historical patterns, predicting trends. The rule is clear and one clue is true.",
        "ar": "A child is working on historical patterns, predicting trends. The rule is clear and one clue is true.",
        "de": "A child is working on historical patterns, predicting trends. The rule is clear and one clue is true."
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
            "fr": "How does pattern evidence help you choose the answer?",
            "ar": "How does pattern evidence help you choose the answer?",
            "de": "How does pattern evidence help you choose the answer?"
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
              "fr": "First, notice the rule in this pattern evidence question.",
              "ar": "First, notice the rule in this pattern evidence question.",
              "de": "First, notice the rule in this pattern evidence question."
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
              "fr": "That gives the most reasonable answer for historical patterns, predicting trends.",
              "ar": "That gives the most reasonable answer for historical patterns, predicting trends.",
              "de": "That gives the most reasonable answer for historical patterns, predicting trends."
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
              "fr": "That gives the most reasonable answer for historical patterns, predicting trends.",
              "ar": "That gives the most reasonable answer for historical patterns, predicting trends.",
              "de": "That gives the most reasonable answer for historical patterns, predicting trends."
            }
          }
        }
      }
    ]
  },
  "ld-ind-812-005": {
    "scenario": {
      "text": {
        "fr": "A child is working on social phenomena, sampling diversity. The rule is clear and one clue is true.",
        "ar": "A child is working on social phenomena, sampling diversity. The rule is clear and one clue is true.",
        "de": "A child is working on social phenomena, sampling diversity. The rule is clear and one clue is true."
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
            "fr": "How does pattern evidence help you choose the answer?",
            "ar": "How does pattern evidence help you choose the answer?",
            "de": "How does pattern evidence help you choose the answer?"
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
              "fr": "First, notice the rule in this pattern evidence question.",
              "ar": "First, notice the rule in this pattern evidence question.",
              "de": "First, notice the rule in this pattern evidence question."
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
              "fr": "That gives the most reasonable answer for social phenomena, sampling diversity.",
              "ar": "That gives the most reasonable answer for social phenomena, sampling diversity.",
              "de": "That gives the most reasonable answer for social phenomena, sampling diversity."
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
              "fr": "That gives the most reasonable answer for social phenomena, sampling diversity.",
              "ar": "That gives the most reasonable answer for social phenomena, sampling diversity.",
              "de": "That gives the most reasonable answer for social phenomena, sampling diversity."
            }
          }
        }
      }
    ]
  },
  "ld-ind-1215-001": {
    "scenario": {
      "text": {
        "fr": "A study finds: 'Cities with more ice cream shops have higher crime rates.' A journalist writes: 'Ice cream causes crime.' A statistician disagrees.",
        "ar": "A study finds: 'Cities with more ice cream shops have higher crime rates.' A journalist writes: 'Ice cream causes crime.' A statistician disagrees.",
        "de": "A study finds: 'Cities with more ice cream shops have higher crime rates.' A journalist writes: 'Ice cream causes crime.' A statistician disagrees."
      }
    },
    "challenge": {
      "fr": "Why does the statistician disagree? What logical error did the journalist make?",
      "ar": "Why does the statistician disagree? What logical error did the journalist make?",
      "de": "Why does the statistician disagree? What logical error did the journalist make?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "Can you think of a 'third variable' that might explain BOTH the ice cream shops AND the higher crime?",
            "ar": "Can you think of a 'third variable' that might explain BOTH the ice cream shops AND the higher crime?",
            "de": "Can you think of a 'third variable' that might explain BOTH the ice cream shops AND the higher crime?"
          }
        },
        {
          "text": {
            "fr": "What type of study would be needed to establish that ice cream actually CAUSES crime?",
            "ar": "What type of study would be needed to establish that ice cream actually CAUSES crime?",
            "de": "What type of study would be needed to establish that ice cream actually CAUSES crime?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Correlation ≠ causation. A third variable (e.g., hot weather or city size) likely explains both patterns",
          "ar": "Correlation ≠ causation. A third variable (e.g., hot weather or city size) likely explains both patterns",
          "de": "Correlation ≠ causation. A third variable (e.g., hot weather or city size) likely explains both patterns"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Sharp! Hot weather → more people outside → more ice cream AND more opportunity for crime. Neither causes the other.",
              "ar": "Sharp! Hot weather → more people outside → more ice cream AND more opportunity for crime. Neither causes the other.",
              "de": "Sharp! Hot weather → more people outside → more ice cream AND more opportunity for crime. Neither causes the other."
            }
          },
          "step2": {
            "text": {
              "fr": "This is called a 'confounding variable' — a hidden third factor that causes BOTH correlated things.",
              "ar": "This is called a 'confounding variable' — a hidden third factor that causes BOTH correlated things.",
              "de": "This is called a 'confounding variable' — a hidden third factor that causes BOTH correlated things."
            }
          },
          "step3": {
            "text": {
              "fr": "This is why science uses CONTROLLED EXPERIMENTS — to isolate variables and test true causation, not just correlation.",
              "ar": "This is why science uses CONTROLLED EXPERIMENTS — to isolate variables and test true causation, not just correlation.",
              "de": "This is why science uses CONTROLLED EXPERIMENTS — to isolate variables and test true causation, not just correlation."
            }
          }
        }
      },
      {
        "action": {
          "fr": "The journalist is right — the data clearly shows ice cream shops are linked to crime",
          "ar": "The journalist is right — the data clearly shows ice cream shops are linked to crime",
          "de": "The journalist is right — the data clearly shows ice cream shops are linked to crime"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "'Linked to' (correlated) is NOT the same as 'causes'. Two things can correlate without either causing the other.",
              "ar": "'Linked to' (correlated) is NOT the same as 'causes'. Two things can correlate without either causing the other.",
              "de": "'Linked to' (correlated) is NOT the same as 'causes'. Two things can correlate without either causing the other."
            }
          },
          "step2": {
            "text": {
              "fr": "Classic example: shoe size correlates with reading ability in children. But big shoes don't cause reading skills — age does both!",
              "ar": "Classic example: shoe size correlates with reading ability in children. But big shoes don't cause reading skills — age does both!",
              "de": "Classic example: shoe size correlates with reading ability in children. But big shoes don't cause reading skills — age does both!"
            }
          },
          "step3": {
            "text": {
              "fr": "The 'False Cause' fallacy (post hoc): assuming correlation = causation without ruling out confounders.",
              "ar": "The 'False Cause' fallacy (post hoc): assuming correlation = causation without ruling out confounders.",
              "de": "The 'False Cause' fallacy (post hoc): assuming correlation = causation without ruling out confounders."
            }
          }
        }
      }
    ]
  },
  "ld-ind-1215-002": {
    "scenario": {
      "text": {
        "fr": "For 300 years, scientists observed only white swans. They concluded: 'All swans are white.' In 1697, European explorers arrived in Australia and discovered black swans. The philosopher Karl Popper argued this is why scientific theories can never be proven — only DISPROVEN.",
        "ar": "For 300 years, scientists observed only white swans. They concluded: 'All swans are white.' In 1697, European explorers arrived in Australia and discovered black swans. The philosopher Karl Popper argued this is why scientific theories can never be proven — only DISPROVEN.",
        "de": "For 300 years, scientists observed only white swans. They concluded: 'All swans are white.' In 1697, European explorers arrived in Australia and discovered black swans. The philosopher Karl Popper argued this is why scientific theories can never be proven — only DISPROVEN."
      }
    },
    "challenge": {
      "fr": "What does the black swan discovery tell us about the limits of inductive reasoning in science?",
      "ar": "What does the black swan discovery tell us about the limits of inductive reasoning in science?",
      "de": "What does the black swan discovery tell us about the limits of inductive reasoning in science?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "Why does Popper say theories can be FALSIFIED but never VERIFIED? Do you agree or disagree?",
            "ar": "Why does Popper say theories can be FALSIFIED but never VERIFIED? Do you agree or disagree?",
            "de": "Why does Popper say theories can be FALSIFIED but never VERIFIED? Do you agree or disagree?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "No matter how many white swans we see, ONE black swan disproves the universal claim — induction can never guarantee certainty",
          "ar": "No matter how many white swans we see, ONE black swan disproves the universal claim — induction can never guarantee certainty",
          "de": "No matter how many white swans we see, ONE black swan disproves the universal claim — induction can never guarantee certainty"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "This is Popper's Falsificationism. Scientific knowledge is PROVISIONAL — always open to revision by new evidence.",
              "ar": "This is Popper's Falsificationism. Scientific knowledge is PROVISIONAL — always open to revision by new evidence.",
              "de": "This is Popper's Falsificationism. Scientific knowledge is PROVISIONAL — always open to revision by new evidence."
            }
          },
          "step2": {
            "text": {
              "fr": "This is actually a STRENGTH of science: it updates its conclusions when new evidence arrives, rather than clinging to old beliefs.",
              "ar": "This is actually a STRENGTH of science: it updates its conclusions when new evidence arrives, rather than clinging to old beliefs.",
              "de": "This is actually a STRENGTH of science: it updates its conclusions when new evidence arrives, rather than clinging to old beliefs."
            }
          },
          "step3": {
            "text": {
              "fr": "Inductive knowledge is the best we have — but always remember: our strongest conclusions are 'highly supported', not 'proven forever'.",
              "ar": "Inductive knowledge is the best we have — but always remember: our strongest conclusions are 'highly supported', not 'proven forever'.",
              "de": "Inductive knowledge is the best we have — but always remember: our strongest conclusions are 'highly supported', not 'proven forever'."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Scientists should have gathered more data before concluding — the mistake was not induction itself",
          "ar": "Scientists should have gathered more data before concluding — the mistake was not induction itself",
          "de": "Scientists should have gathered more data before concluding — the mistake was not induction itself"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Good practical thinking — but Popper's point is deeper: no amount of positive examples can PROVE a universal claim.",
              "ar": "Good practical thinking — but Popper's point is deeper: no amount of positive examples can PROVE a universal claim.",
              "de": "Good practical thinking — but Popper's point is deeper: no amount of positive examples can PROVE a universal claim."
            }
          },
          "step2": {
            "text": {
              "fr": "Even if scientists checked 1 million swans, they still could not PROVE all swans are white — they can only fail to disprove it.",
              "ar": "Even if scientists checked 1 million swans, they still could not PROVE all swans are white — they can only fail to disprove it.",
              "de": "Even if scientists checked 1 million swans, they still could not PROVE all swans are white — they can only fail to disprove it."
            }
          },
          "step3": {
            "text": {
              "fr": "This asymmetry is key: 1 black swan DISPROVES 'all white', but 1,000,000 white swans still don't PROVE 'all white'.",
              "ar": "This asymmetry is key: 1 black swan DISPROVES 'all white', but 1,000,000 white swans still don't PROVE 'all white'.",
              "de": "This asymmetry is key: 1 black swan DISPROVES 'all white', but 1,000,000 white swans still don't PROVE 'all white'."
            }
          }
        }
      }
    ]
  },
  "ld-ind-1215-003": {
    "scenario": {
      "text": {
        "fr": "A child is working on AI training data bias and inductive learning. The rule is clear and one clue is true.",
        "ar": "A child is working on AI training data bias and inductive learning. The rule is clear and one clue is true.",
        "de": "A child is working on AI training data bias and inductive learning. The rule is clear and one clue is true."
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
            "fr": "How does pattern evidence help you choose the answer?",
            "ar": "How does pattern evidence help you choose the answer?",
            "de": "How does pattern evidence help you choose the answer?"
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
              "fr": "First, notice the rule in this pattern evidence question.",
              "ar": "First, notice the rule in this pattern evidence question.",
              "de": "First, notice the rule in this pattern evidence question."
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
              "fr": "That gives the most reasonable answer for AI training data bias and inductive learning.",
              "ar": "That gives the most reasonable answer for AI training data bias and inductive learning.",
              "de": "That gives the most reasonable answer for AI training data bias and inductive learning."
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
              "fr": "That gives the most reasonable answer for AI training data bias and inductive learning.",
              "ar": "That gives the most reasonable answer for AI training data bias and inductive learning.",
              "de": "That gives the most reasonable answer for AI training data bias and inductive learning."
            }
          }
        }
      }
    ]
  },
  "ld-ind-1215-004": {
    "scenario": {
      "text": {
        "fr": "A child is working on medical trials and statistical induction. The rule is clear and one clue is true.",
        "ar": "A child is working on medical trials and statistical induction. The rule is clear and one clue is true.",
        "de": "A child is working on medical trials and statistical induction. The rule is clear and one clue is true."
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
            "fr": "How does pattern evidence help you choose the answer?",
            "ar": "How does pattern evidence help you choose the answer?",
            "de": "How does pattern evidence help you choose the answer?"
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
              "fr": "First, notice the rule in this pattern evidence question.",
              "ar": "First, notice the rule in this pattern evidence question.",
              "de": "First, notice the rule in this pattern evidence question."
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
              "fr": "That gives the most reasonable answer for medical trials and statistical induction.",
              "ar": "That gives the most reasonable answer for medical trials and statistical induction.",
              "de": "That gives the most reasonable answer for medical trials and statistical induction."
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
              "fr": "That gives the most reasonable answer for medical trials and statistical induction.",
              "ar": "That gives the most reasonable answer for medical trials and statistical induction.",
              "de": "That gives the most reasonable answer for medical trials and statistical induction."
            }
          }
        }
      }
    ]
  },
  "ld-ind-1215-005": {
    "scenario": {
      "text": {
        "fr": "A child is working on climate science and inductive predictions. The rule is clear and one clue is true.",
        "ar": "A child is working on climate science and inductive predictions. The rule is clear and one clue is true.",
        "de": "A child is working on climate science and inductive predictions. The rule is clear and one clue is true."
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
            "fr": "How does pattern evidence help you choose the answer?",
            "ar": "How does pattern evidence help you choose the answer?",
            "de": "How does pattern evidence help you choose the answer?"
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
              "fr": "First, notice the rule in this pattern evidence question.",
              "ar": "First, notice the rule in this pattern evidence question.",
              "de": "First, notice the rule in this pattern evidence question."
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
              "fr": "That gives the most reasonable answer for climate science and inductive predictions.",
              "ar": "That gives the most reasonable answer for climate science and inductive predictions.",
              "de": "That gives the most reasonable answer for climate science and inductive predictions."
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
              "fr": "That gives the most reasonable answer for climate science and inductive predictions.",
              "ar": "That gives the most reasonable answer for climate science and inductive predictions.",
              "de": "That gives the most reasonable answer for climate science and inductive predictions."
            }
          }
        }
      }
    ]
  }
} as const satisfies Record<string, ScenarioQuestionLocaleOverrides>;
