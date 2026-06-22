import type { ScenarioQuestionLocaleOverrides } from './scenarioLocales';

export const logicArgumentationQuestionsLocaleOverrides = {
  'ld-arg-911-001-homework': {
    scenario: {
      text: {
        fr: "Your class is debating: 'Homework helps learning.' You agree with the claim and want to make a strong argument. You have one fact: students who do homework score 12% higher on tests on average.",
        ar: "Your class is debating: 'Homework helps learning.' You agree with the claim and want to make a strong argument. You have one fact: students who do homework score 12% higher on tests on average.",
        de: "Your class is debating: 'Homework helps learning.' You agree with the claim and want to make a strong argument. You have one fact: students who do homework score 12% higher on tests on average.",
      },
    },
    challenge: {
      fr: "Pick the strongest way to put your argument together. A strong argument has a CLAIM, EVIDENCE, and a WARRANT (the 'because' that links them).",
      ar: "Pick the strongest way to put your argument together. A strong argument has a CLAIM, EVIDENCE, and a WARRANT (the 'because' that links them).",
      de: "Pick the strongest way to put your argument together. A strong argument has a CLAIM, EVIDENCE, and a WARRANT (the 'because' that links them).",
    },
    reflectionGate: {
      questions: [
        {
          text: {
            fr: "Which part of an argument is the 'because' — the part that explains why the evidence proves the claim?",
            ar: "Which part of an argument is the 'because' — the part that explains why the evidence proves the claim?",
            de: "Which part of an argument is the 'because' — the part that explains why the evidence proves the claim?",
          },
        },
      ],
    },
    choices: [
      {
        action: {
          fr: "'Homework helps learning BECAUSE students who do it score 12% higher on tests, which shows extra practice builds skill.'",
          ar: "'Homework helps learning BECAUSE students who do it score 12% higher on tests, which shows extra practice builds skill.'",
          de: "'Homework helps learning BECAUSE students who do it score 12% higher on tests, which shows extra practice builds skill.'",
        },
        attemptResult: {
          step1: {
            text: {
              fr: "Strong argument! You named the claim, you used the evidence, AND you connected them with a warrant — 'extra practice builds skill'. All three parts are present.",
              ar: "Strong argument! You named the claim, you used the evidence, AND you connected them with a warrant — 'extra practice builds skill'. All three parts are present.",
              de: "Strong argument! You named the claim, you used the evidence, AND you connected them with a warrant — 'extra practice builds skill'. All three parts are present.",
            },
          },
          step2: {
            text: {
              fr: "The warrant is the secret. Without 'because', evidence and claim feel disconnected. With it, the argument lands.",
              ar: "The warrant is the secret. Without 'because', evidence and claim feel disconnected. With it, the argument lands.",
              de: "The warrant is the secret. Without 'because', evidence and claim feel disconnected. With it, the argument lands.",
            },
          },
          step3: {
            text: {
              fr: "You ARE a careful arguer. You build claims that hold together.",
              ar: "You ARE a careful arguer. You build claims that hold together.",
              de: "You ARE a careful arguer. You build claims that hold together.",
            },
          },
        },
      },
      {
        action: {
          fr: "'Homework helps learning. Students who do homework score 12% higher.'",
          ar: "'Homework helps learning. Students who do homework score 12% higher.'",
          de: "'Homework helps learning. Students who do homework score 12% higher.'",
        },
        attemptResult: {
          step1: {
            text: {
              fr: "You have a claim and evidence — but no warrant. The listener has to GUESS why the evidence proves the claim. That's a hidden step.",
              ar: "You have a claim and evidence — but no warrant. The listener has to GUESS why the evidence proves the claim. That's a hidden step.",
              de: "You have a claim and evidence — but no warrant. The listener has to GUESS why the evidence proves the claim. That's a hidden step.",
            },
          },
          step2: {
            text: {
              fr: "Add a 'because' that explains the link: 'because more practice builds skill', or 'because tests measure what was practised'.",
              ar: "Add a 'because' that explains the link: 'because more practice builds skill', or 'because tests measure what was practised'.",
              de: "Add a 'because' that explains the link: 'because more practice builds skill', or 'because tests measure what was practised'.",
            },
          },
          step3: {
            text: {
              fr: "You ARE building this skill. The C-E-W triplet (Claim-Evidence-Warrant) becomes automatic with practice.",
              ar: "You ARE building this skill. The C-E-W triplet (Claim-Evidence-Warrant) becomes automatic with practice.",
              de: "You ARE building this skill. The C-E-W triplet (Claim-Evidence-Warrant) becomes automatic with practice.",
            },
          },
        },
      },
      {
        action: {
          fr: "'Homework is good. Trust me.'",
          ar: "'Homework is good. Trust me.'",
          de: "'Homework is good. Trust me.'",
        },
        attemptResult: {
          step1: {
            text: {
              fr: "This is a claim with no evidence and no warrant. 'Trust me' is a request, not a reason. A listener has nothing to evaluate.",
              ar: "This is a claim with no evidence and no warrant. 'Trust me' is a request, not a reason. A listener has nothing to evaluate.",
              de: "This is a claim with no evidence and no warrant. 'Trust me' is a request, not a reason. A listener has nothing to evaluate.",
            },
          },
          step2: {
            text: {
              fr: "Notice the pattern: claim alone is opinion. Claim + evidence is fact-stating. Claim + evidence + warrant is an ARGUMENT.",
              ar: "Notice the pattern: claim alone is opinion. Claim + evidence is fact-stating. Claim + evidence + warrant is an ARGUMENT.",
              de: "Notice the pattern: claim alone is opinion. Claim + evidence is fact-stating. Claim + evidence + warrant is an ARGUMENT.",
            },
          },
          step3: {
            text: {
              fr: "You ARE noticing the difference now. The next time you argue, find your evidence first — then the 'because'.",
              ar: "You ARE noticing the difference now. The next time you argue, find your evidence first — then the 'because'.",
              de: "You ARE noticing the difference now. The next time you argue, find your evidence first — then the 'because'.",
            },
          },
        },
      },
    ],
  },
} as const satisfies Record<string, ScenarioQuestionLocaleOverrides>;
