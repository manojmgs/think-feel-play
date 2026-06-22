import type { ScenarioQuestionLocaleOverrides } from './scenarioLocales';

export const logicScenarios14to17AdvancedLocaleOverrides = {
  "ld-strat-1215-002": {
    "scenario": {
      "text": {
        "fr": "Two rival schools both invest heavily in sports coaching every year, trying to win the regional trophy. If BOTH cut spending, both save money and the trophy result stays the same (neither gains advantage). If ONE cuts and the other doesn't, the spender wins easily. If BOTH keep spending, both waste money and the result is still a coin flip. Neither school can see what the other decides before committing.",
        "ar": "Two rival schools both invest heavily in sports coaching every year, trying to win the regional trophy. If BOTH cut spending, both save money and the trophy result stays the same (neither gains advantage). If ONE cuts and the other doesn't, the spender wins easily. If BOTH keep spending, both waste money and the result is still a coin flip. Neither school can see what the other decides before committing.",
        "de": "Two rival schools both invest heavily in sports coaching every year, trying to win the regional trophy. If BOTH cut spending, both save money and the trophy result stays the same (neither gains advantage). If ONE cuts and the other doesn't, the spender wins easily. If BOTH keep spending, both waste money and the result is still a coin flip. Neither school can see what the other decides before committing."
      }
    },
    "challenge": {
      "fr": "What does each school rationally choose, and why does this lead to a worse outcome for both than if they had cooperated?",
      "ar": "What does each school rationally choose, and why does this lead to a worse outcome for both than if they had cooperated?",
      "de": "What does each school rationally choose, and why does this lead to a worse outcome for both than if they had cooperated?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "The prisoner's dilemma appears in arms races, advertising wars, and environmental agreements. What condition would need to change to make cooperation the rational choice?",
            "ar": "The prisoner's dilemma appears in arms races, advertising wars, and environmental agreements. What condition would need to change to make cooperation the rational choice?",
            "de": "The prisoner's dilemma appears in arms races, advertising wars, and environmental agreements. What condition would need to change to make cooperation the rational choice?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Each school keeps spending — because 'keep spending' is the dominant strategy regardless of what the other does, even though mutual reduction would leave both better off",
          "ar": "Each school keeps spending — because 'keep spending' is the dominant strategy regardless of what the other does, even though mutual reduction would leave both better off",
          "de": "Each school keeps spending — because 'keep spending' is the dominant strategy regardless of what the other does, even though mutual reduction would leave both better off"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Correct — this is the prisoner's dilemma. Check each school's logic: IF the other keeps spending, you must keep spending or lose easily. IF the other cuts, you should keep spending to win easily. 'Keep spending' wins in BOTH scenarios → it's the dominant strategy for each.",
              "ar": "Correct — this is the prisoner's dilemma. Check each school's logic: IF the other keeps spending, you must keep spending or lose easily. IF the other cuts, you should keep spending to win easily. 'Keep spending' wins in BOTH scenarios → it's the dominant strategy for each.",
              "de": "Correct — this is the prisoner's dilemma. Check each school's logic: IF the other keeps spending, you must keep spending or lose easily. IF the other cuts, you should keep spending to win easily. 'Keep spending' wins in BOTH scenarios → it's the dominant strategy for each."
            }
          },
          "step2": {
            "text": {
              "fr": "The tragedy: both schools acting individually rationally produce a COLLECTIVELY irrational outcome. Mutual cut = both save money (best joint outcome). Mutual spend = both waste money (Nash equilibrium = stable but suboptimal).",
              "ar": "The tragedy: both schools acting individually rationally produce a COLLECTIVELY irrational outcome. Mutual cut = both save money (best joint outcome). Mutual spend = both waste money (Nash equilibrium = stable but suboptimal).",
              "de": "The tragedy: both schools acting individually rationally produce a COLLECTIVELY irrational outcome. Mutual cut = both save money (best joint outcome). Mutual spend = both waste money (Nash equilibrium = stable but suboptimal)."
            }
          },
          "step3": {
            "text": {
              "fr": "Nash equilibrium = a state where no player benefits by changing strategy ALONE. Only a BINDING AGREEMENT (external enforcement) escapes the trap. This is why international treaties, regulations, and contracts exist.",
              "ar": "Nash equilibrium = a state where no player benefits by changing strategy ALONE. Only a BINDING AGREEMENT (external enforcement) escapes the trap. This is why international treaties, regulations, and contracts exist.",
              "de": "Nash equilibrium = a state where no player benefits by changing strategy ALONE. Only a BINDING AGREEMENT (external enforcement) escapes the trap. This is why international treaties, regulations, and contracts exist."
            }
          }
        }
      },
      {
        "action": {
          "fr": "Each school should cut spending — if both are rational, they'll both realise cooperation is best and act accordingly",
          "ar": "Each school should cut spending — if both are rational, they'll both realise cooperation is best and act accordingly",
          "de": "Each school should cut spending — if both are rational, they'll both realise cooperation is best and act accordingly"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Mutual cooperation IS the best joint outcome — but 'both being rational' doesn't guarantee it. Cutting is risky: if the other keeps spending, you lose badly.",
              "ar": "Mutual cooperation IS the best joint outcome — but 'both being rational' doesn't guarantee it. Cutting is risky: if the other keeps spending, you lose badly.",
              "de": "Mutual cooperation IS the best joint outcome — but 'both being rational' doesn't guarantee it. Cutting is risky: if the other keeps spending, you lose badly."
            }
          },
          "step2": {
            "text": {
              "fr": "The flaw: each school knows the other is also tempted to defect. That mutual suspicion drives both toward the safe-but-suboptimal choice of spending.",
              "ar": "The flaw: each school knows the other is also tempted to defect. That mutual suspicion drives both toward the safe-but-suboptimal choice of spending.",
              "de": "The flaw: each school knows the other is also tempted to defect. That mutual suspicion drives both toward the safe-but-suboptimal choice of spending."
            }
          },
          "step3": {
            "text": {
              "fr": "Escape requires: (a) repeated interaction with memory, or (b) binding agreements, or (c) a third-party enforcer.",
              "ar": "Escape requires: (a) repeated interaction with memory, or (b) binding agreements, or (c) a third-party enforcer.",
              "de": "Escape requires: (a) repeated interaction with memory, or (b) binding agreements, or (c) a third-party enforcer."
            }
          }
        }
      }
    ]
  },
  "ld-strat-1215-003": {
    "scenario": {
      "text": {
        "fr": "A city introduces a new law: all taxis must charge a fixed low fare to help poorer residents afford transport. First-order effect: rides become cheaper. But taxi drivers' income falls. Many quit. Fewer taxis are available. Wait times triple. Poorer residents, who can't afford private cars, are the ones who end up waiting longest.",
        "ar": "A city introduces a new law: all taxis must charge a fixed low fare to help poorer residents afford transport. First-order effect: rides become cheaper. But taxi drivers' income falls. Many quit. Fewer taxis are available. Wait times triple. Poorer residents, who can't afford private cars, are the ones who end up waiting longest.",
        "de": "A city introduces a new law: all taxis must charge a fixed low fare to help poorer residents afford transport. First-order effect: rides become cheaper. But taxi drivers' income falls. Many quit. Fewer taxis are available. Wait times triple. Poorer residents, who can't afford private cars, are the ones who end up waiting longest."
      }
    },
    "challenge": {
      "fr": "What strategic thinking error did the city's policymakers make, and what framework would have helped them predict this outcome?",
      "ar": "What strategic thinking error did the city's policymakers make, and what framework would have helped them predict this outcome?",
      "de": "What strategic thinking error did the city's policymakers make, and what framework would have helped them predict this outcome?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "Think of another policy or rule you know that produced an unintended consequence. What second-order effect was missed, and how could it have been anticipated?",
            "ar": "Think of another policy or rule you know that produced an unintended consequence. What second-order effect was missed, and how could it have been anticipated?",
            "de": "Think of another policy or rule you know that produced an unintended consequence. What second-order effect was missed, and how could it have been anticipated?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "They stopped at first-order thinking — they saw 'cheaper fares → more affordable' but didn't ask 'and then what?' A second-order analysis would have traced driver incentives → supply reduction → wait times → impact on target group",
          "ar": "They stopped at first-order thinking — they saw 'cheaper fares → more affordable' but didn't ask 'and then what?' A second-order analysis would have traced driver incentives → supply reduction → wait times → impact on target group",
          "de": "They stopped at first-order thinking — they saw 'cheaper fares → more affordable' but didn't ask 'and then what?' A second-order analysis would have traced driver incentives → supply reduction → wait times → impact on target group"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Perfectly identified! First-order: what is the IMMEDIATE effect? Second-order: what happens NEXT as actors respond? Third-order: what happens after that?",
              "ar": "Perfectly identified! First-order: what is the IMMEDIATE effect? Second-order: what happens NEXT as actors respond? Third-order: what happens after that?",
              "de": "Perfectly identified! First-order: what is the IMMEDIATE effect? Second-order: what happens NEXT as actors respond? Third-order: what happens after that?"
            }
          },
          "step2": {
            "text": {
              "fr": "The framework missed: incentive analysis. Always ask 'how will the people AFFECTED by this rule change their behaviour?' Price controls create shortages when supply is elastic.",
              "ar": "The framework missed: incentive analysis. Always ask 'how will the people AFFECTED by this rule change their behaviour?' Price controls create shortages when supply is elastic.",
              "de": "The framework missed: incentive analysis. Always ask 'how will the people AFFECTED by this rule change their behaviour?' Price controls create shortages when supply is elastic."
            }
          },
          "step3": {
            "text": {
              "fr": "Second-order thinking checklist: (1) Who else is affected? (2) How will they respond? (3) Does that response undermine the original goal?",
              "ar": "Second-order thinking checklist: (1) Who else is affected? (2) How will they respond? (3) Does that response undermine the original goal?",
              "de": "Second-order thinking checklist: (1) Who else is affected? (2) How will they respond? (3) Does that response undermine the original goal?"
            }
          }
        }
      },
      {
        "action": {
          "fr": "The law was simply too low — if the fare cap were set at the right level, it would have worked fine",
          "ar": "The law was simply too low — if the fare cap were set at the right level, it would have worked fine",
          "de": "The law was simply too low — if the fare cap were set at the right level, it would have worked fine"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Calibration is a real solution — but the deeper strategic error was not modelling driver behaviour at all. Any price cap low enough to matter will affect driver supply.",
              "ar": "Calibration is a real solution — but the deeper strategic error was not modelling driver behaviour at all. Any price cap low enough to matter will affect driver supply.",
              "de": "Calibration is a real solution — but the deeper strategic error was not modelling driver behaviour at all. Any price cap low enough to matter will affect driver supply."
            }
          },
          "step2": {
            "text": {
              "fr": "A strategist asks: what is the MECHANISM by which the policy achieves its goal, and what COUNTER-MECHANISMS will respond? Adjusting numbers doesn't fix a broken mechanism.",
              "ar": "A strategist asks: what is the MECHANISM by which the policy achieves its goal, and what COUNTER-MECHANISMS will respond? Adjusting numbers doesn't fix a broken mechanism.",
              "de": "A strategist asks: what is the MECHANISM by which the policy achieves its goal, and what COUNTER-MECHANISMS will respond? Adjusting numbers doesn't fix a broken mechanism."
            }
          },
          "step3": {
            "text": {
              "fr": "Better solutions emerge from second-order thinking: subsidise drivers; increase supply through licensing; use means-tested vouchers for low-income users.",
              "ar": "Better solutions emerge from second-order thinking: subsidise drivers; increase supply through licensing; use means-tested vouchers for low-income users.",
              "de": "Better solutions emerge from second-order thinking: subsidise drivers; increase supply through licensing; use means-tested vouchers for low-income users."
            }
          }
        }
      }
    ]
  },
  "ld-strat-1215-004": {
    "scenario": {
      "text": {
        "fr": "A student group is planning a school fundraiser event. Everyone is excited and confident it will succeed. Their advisor suggests doing a 'pre-mortem': instead of asking 'how will this succeed?' they imagine it is six months in the future and the event FAILED badly. They then work backwards to identify what caused the failure.",
        "ar": "A student group is planning a school fundraiser event. Everyone is excited and confident it will succeed. Their advisor suggests doing a 'pre-mortem': instead of asking 'how will this succeed?' they imagine it is six months in the future and the event FAILED badly. They then work backwards to identify what caused the failure.",
        "de": "A student group is planning a school fundraiser event. Everyone is excited and confident it will succeed. Their advisor suggests doing a 'pre-mortem': instead of asking 'how will this succeed?' they imagine it is six months in the future and the event FAILED badly. They then work backwards to identify what caused the failure."
      }
    },
    "challenge": {
      "fr": "Why is the pre-mortem technique strategically MORE powerful than simply asking 'what could go wrong?' at the planning stage?",
      "ar": "Why is the pre-mortem technique strategically MORE powerful than simply asking 'what could go wrong?' at the planning stage?",
      "de": "Why is the pre-mortem technique strategically MORE powerful than simply asking 'what could go wrong?' at the planning stage?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "Think of a decision in your own life — a project, a relationship, a choice — where doing a pre-mortem beforehand might have changed what you did.",
            "ar": "Think of a decision in your own life — a project, a relationship, a choice — where doing a pre-mortem beforehand might have changed what you did.",
            "de": "Think of a decision in your own life — a project, a relationship, a choice — where doing a pre-mortem beforehand might have changed what you did."
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Imagining the failure as already real bypasses optimism bias — people generate far more specific, honest failure causes when 'explaining a past event' than when 'speculating about a future possibility'",
          "ar": "Imagining the failure as already real bypasses optimism bias — people generate far more specific, honest failure causes when 'explaining a past event' than when 'speculating about a future possibility'",
          "de": "Imagining the failure as already real bypasses optimism bias — people generate far more specific, honest failure causes when 'explaining a past event' than when 'speculating about a future possibility'"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Exactly right. When asked 'what COULD go wrong?', optimism bias kicks in. When asked 'what DID go wrong?', we shift to explanatory mode — producing more specific, realistic failure causes.",
              "ar": "Exactly right. When asked 'what COULD go wrong?', optimism bias kicks in. When asked 'what DID go wrong?', we shift to explanatory mode — producing more specific, realistic failure causes.",
              "de": "Exactly right. When asked 'what COULD go wrong?', optimism bias kicks in. When asked 'what DID go wrong?', we shift to explanatory mode — producing more specific, realistic failure causes."
            }
          },
          "step2": {
            "text": {
              "fr": "Inversion principle: instead of 'how do I succeed?', ask 'how did I fail?' — then avoid those failure paths.",
              "ar": "Inversion principle: instead of 'how do I succeed?', ask 'how did I fail?' — then avoid those failure paths.",
              "de": "Inversion principle: instead of 'how do I succeed?', ask 'how did I fail?' — then avoid those failure paths."
            }
          },
          "step3": {
            "text": {
              "fr": "Pre-mortem in practice: ask 'It's one year from now. This failed. What happened?' Write every cause you can imagine — then build your plan to address the most likely ones.",
              "ar": "Pre-mortem in practice: ask 'It's one year from now. This failed. What happened?' Write every cause you can imagine — then build your plan to address the most likely ones.",
              "de": "Pre-mortem in practice: ask 'It's one year from now. This failed. What happened?' Write every cause you can imagine — then build your plan to address the most likely ones."
            }
          }
        }
      },
      {
        "action": {
          "fr": "They are the same question phrased differently — asking what could go wrong and imagining failure should produce the same answers",
          "ar": "They are the same question phrased differently — asking what could go wrong and imagining failure should produce the same answers",
          "de": "They are the same question phrased differently — asking what could go wrong and imagining failure should produce the same answers"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Framing effects are real and powerful. The same information accessed through different question frames produces measurably different answers — cognitive science has demonstrated this.",
              "ar": "Framing effects are real and powerful. The same information accessed through different question frames produces measurably different answers — cognitive science has demonstrated this.",
              "de": "Framing effects are real and powerful. The same information accessed through different question frames produces measurably different answers — cognitive science has demonstrated this."
            }
          },
          "step2": {
            "text": {
              "fr": "'What could go wrong?' activates exploratory thinking about an open future — optimism bias filters aggressively. 'What went wrong?' activates retrospective explanation about a closed event.",
              "ar": "'What could go wrong?' activates exploratory thinking about an open future — optimism bias filters aggressively. 'What went wrong?' activates retrospective explanation about a closed event.",
              "de": "'What could go wrong?' activates exploratory thinking about an open future — optimism bias filters aggressively. 'What went wrong?' activates retrospective explanation about a closed event."
            }
          },
          "step3": {
            "text": {
              "fr": "Experiment: list 'things that could go wrong with my next exam.' Now imagine you failed badly — list what happened. The second list will be longer and more specific.",
              "ar": "Experiment: list 'things that could go wrong with my next exam.' Now imagine you failed badly — list what happened. The second list will be longer and more specific.",
              "de": "Experiment: list 'things that could go wrong with my next exam.' Now imagine you failed badly — list what happened. The second list will be longer and more specific."
            }
          }
        }
      }
    ]
  },
  "ld-strat-1215-005": {
    "scenario": {
      "text": {
        "fr": "Odysseus (from Greek mythology) knew the Sirens' song would make him want to jump into the sea. His PRESENT self knew his FUTURE self would be irrational in the moment. So he pre-committed: he had himself tied to the mast and ordered his crew to ignore his future pleas to be untied. His strategy worked. Modern behavioural science calls this a 'commitment device.'",
        "ar": "Odysseus (from Greek mythology) knew the Sirens' song would make him want to jump into the sea. His PRESENT self knew his FUTURE self would be irrational in the moment. So he pre-committed: he had himself tied to the mast and ordered his crew to ignore his future pleas to be untied. His strategy worked. Modern behavioural science calls this a 'commitment device.'",
        "de": "Odysseus (from Greek mythology) knew the Sirens' song would make him want to jump into the sea. His PRESENT self knew his FUTURE self would be irrational in the moment. So he pre-committed: he had himself tied to the mast and ordered his crew to ignore his future pleas to be untied. His strategy worked. Modern behavioural science calls this a 'commitment device.'"
      }
    },
    "challenge": {
      "fr": "What is the core strategic logic of a commitment device, and why is it often MORE effective than simply relying on willpower in the moment?",
      "ar": "What is the core strategic logic of a commitment device, and why is it often MORE effective than simply relying on willpower in the moment?",
      "de": "What is the core strategic logic of a commitment device, and why is it often MORE effective than simply relying on willpower in the moment?"
    },
    "reflectionGate": {
      "questions": [
        {
          "text": {
            "fr": "Design a commitment device for a real goal you have — studying, exercise, screen time, saving money. What structure would constrain your future self while still respecting your autonomy?",
            "ar": "Design a commitment device for a real goal you have — studying, exercise, screen time, saving money. What structure would constrain your future self while still respecting your autonomy?",
            "de": "Design a commitment device for a real goal you have — studying, exercise, screen time, saving money. What structure would constrain your future self while still respecting your autonomy?"
          }
        }
      ]
    },
    "choices": [
      {
        "action": {
          "fr": "Your present (rational) self uses your knowledge of your future (irrational) self's predictable weakness to pre-emptively remove the choice — so the future self's in-the-moment desire cannot override the present self's considered decision",
          "ar": "Your present (rational) self uses your knowledge of your future (irrational) self's predictable weakness to pre-emptively remove the choice — so the future self's in-the-moment desire cannot override the present self's considered decision",
          "de": "Your present (rational) self uses your knowledge of your future (irrational) self's predictable weakness to pre-emptively remove the choice — so the future self's in-the-moment desire cannot override the present self's considered decision"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Perfectly captured! The key insight: present-you and future-you have DIFFERENT preferences. The commitment device lets present-you win over future-you.",
              "ar": "Perfectly captured! The key insight: present-you and future-you have DIFFERENT preferences. The commitment device lets present-you win over future-you.",
              "de": "Perfectly captured! The key insight: present-you and future-you have DIFFERENT preferences. The commitment device lets present-you win over future-you."
            }
          },
          "step2": {
            "text": {
              "fr": "Why more effective than willpower: willpower depletes under stress and fatigue. A commitment device removes the option entirely — you can't eat junk food you haven't bought.",
              "ar": "Why more effective than willpower: willpower depletes under stress and fatigue. A commitment device removes the option entirely — you can't eat junk food you haven't bought.",
              "de": "Why more effective than willpower: willpower depletes under stress and fatigue. A commitment device removes the option entirely — you can't eat junk food you haven't bought."
            }
          },
          "step3": {
            "text": {
              "fr": "Real-world commitment devices: pension plans lock money away. Gym contracts create accountability. App blockers remove the choice to scroll. These all make the future-self's deviation costly.",
              "ar": "Real-world commitment devices: pension plans lock money away. Gym contracts create accountability. App blockers remove the choice to scroll. These all make the future-self's deviation costly.",
              "de": "Real-world commitment devices: pension plans lock money away. Gym contracts create accountability. App blockers remove the choice to scroll. These all make the future-self's deviation costly."
            }
          }
        }
      },
      {
        "action": {
          "fr": "It only works for extreme situations like Odysseus — for normal everyday decisions, just deciding to be disciplined is enough",
          "ar": "It only works for extreme situations like Odysseus — for normal everyday decisions, just deciding to be disciplined is enough",
          "de": "It only works for extreme situations like Odysseus — for normal everyday decisions, just deciding to be disciplined is enough"
        },
        "attemptResult": {
          "step1": {
            "text": {
              "fr": "Behavioural science shows the opposite: humans consistently overestimate future willpower. The gap between 'I'll definitely study tonight' and 'just 10 more minutes' is universal.",
              "ar": "Behavioural science shows the opposite: humans consistently overestimate future willpower. The gap between 'I'll definitely study tonight' and 'just 10 more minutes' is universal.",
              "de": "Behavioural science shows the opposite: humans consistently overestimate future willpower. The gap between 'I'll definitely study tonight' and 'just 10 more minutes' is universal."
            }
          },
          "step2": {
            "text": {
              "fr": "In everyday moments of temptation, the future-self that made the disciplined promise is absent. 'Deciding to be disciplined' is a promise from a different version of yourself.",
              "ar": "In everyday moments of temptation, the future-self that made the disciplined promise is absent. 'Deciding to be disciplined' is a promise from a different version of yourself.",
              "de": "In everyday moments of temptation, the future-self that made the disciplined promise is absent. 'Deciding to be disciplined' is a promise from a different version of yourself."
            }
          },
          "step3": {
            "text": {
              "fr": "Commitment devices are most valuable for ORDINARY decisions — studying, eating, screen time. Putting your phone in another room before bed defeats the midnight-scroll version of yourself.",
              "ar": "Commitment devices are most valuable for ORDINARY decisions — studying, eating, screen time. Putting your phone in another room before bed defeats the midnight-scroll version of yourself.",
              "de": "Commitment devices are most valuable for ORDINARY decisions — studying, eating, screen time. Putting your phone in another room before bed defeats the midnight-scroll version of yourself."
            }
          }
        }
      }
    ]
  }
} as const satisfies Record<string, ScenarioQuestionLocaleOverrides>;
