from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(r"C:\Users\Manoj.Singh\IdeaProjects\pequeMente")
DATA_DIR = ROOT / "apps" / "web" / "src" / "components" / "game" / "logic-detectives" / "data"
SETS_FILE = DATA_DIR / "sets" / "index.ts"

CONCEPTS = {
    "LOGIC_CONDITIONAL": {
        "en": "if-then reasoning",
        "hi": "अगर-तो तर्क",
        "es": "razonamiento si-entonces",
        "cognitive": ["conditional-reasoning"],
        "logical": ["if-then", "rule-application"],
        "background": "bg/indoor/classroom/classroom_empty",
        "character": "char/humans/emotions/child_thinking",
    },
    "LOGIC_DEDUCTIVE": {
        "en": "deductive reasoning",
        "hi": "निगमनात्मक तर्क",
        "es": "razonamiento deductivo",
        "cognitive": ["deductive-reasoning"],
        "logical": ["rule-application"],
        "background": "bg/indoor/classroom/classroom_empty",
        "character": "char/humans/emotions/child_thinking",
    },
    "LOGIC_CRITICAL": {
        "en": "critical thinking",
        "hi": "आलोचनात्मक सोच",
        "es": "pensamiento crítico",
        "cognitive": ["argument-evaluation"],
        "logical": ["evidence-checking"],
        "background": "bg/indoor/classroom/classroom_empty",
        "character": "char/humans/emotions/child_thinking",
    },
    "LOGIC_STRATEGIC": {
        "en": "strategic thinking",
        "hi": "रणनीतिक सोच",
        "es": "pensamiento estratégico",
        "cognitive": ["decision-making"],
        "logical": ["trade-off-analysis"],
        "background": "bg/indoor/classroom/classroom_empty",
        "character": "char/humans/emotions/child_thinking",
    },
    "LOGIC_FORMAL": {
        "en": "formal logic",
        "hi": "औपचारिक तर्क",
        "es": "lógica formal",
        "cognitive": ["symbolic-reasoning"],
        "logical": ["validity-checking"],
        "background": "bg/indoor/classroom/classroom_empty",
        "character": "char/humans/emotions/child_thinking",
    },
    "LOGIC_HYPOTHESIS": {
        "en": "hypothesis testing",
        "hi": "परिकल्पना जाँच",
        "es": "comprobación de hipótesis",
        "cognitive": ["scientific-thinking"],
        "logical": ["testable-guess"],
        "background": "bg/indoor/lab/science_lab",
        "character": "char/humans/emotions/child_thinking",
    },
    "LOGIC_INDUCTIVE": {
        "en": "inductive reasoning",
        "hi": "आगमनात्मक तर्क",
        "es": "razonamiento inductivo",
        "cognitive": ["pattern-recognition"],
        "logical": ["generalization"],
        "background": "bg/indoor/classroom/classroom_empty",
        "character": "char/humans/emotions/child_thinking",
    },
    "LOGIC_METACOGNITION": {
        "en": "thinking about thinking",
        "hi": "सोच के बारे में सोचना",
        "es": "pensar sobre el pensamiento",
        "cognitive": ["self-monitoring"],
        "logical": ["reflection"],
        "background": "bg/indoor/classroom/classroom_empty",
        "character": "char/humans/emotions/child_thinking",
    },
    "LOGIC_SYSTEMS": {
        "en": "systems thinking",
        "hi": "प्रणालीगत सोच",
        "es": "pensamiento sistémico",
        "cognitive": ["cause-effect-network"],
        "logical": ["feedback-loops"],
        "background": "bg/outdoor/playground",
        "character": "char/humans/emotions/child_thinking",
    },
    "LOGIC_SORTING": {
        "en": "sorting",
        "hi": "छँटाई",
        "es": "clasificación",
        "cognitive": ["classification"],
        "logical": ["grouping"],
        "background": "bg/indoor/classroom/classroom_empty",
        "character": "char/humans/emotions/child_thinking",
    },
    "LOGIC_SEQUENCING": {
        "en": "sequencing",
        "hi": "क्रमबद्ध करना",
        "es": "secuenciación",
        "cognitive": ["ordering"],
        "logical": ["temporal-order"],
        "background": "bg/indoor/classroom/classroom_empty",
        "character": "char/humans/emotions/child_thinking",
    },
    "LOGIC_PERSPECTIVE_SHIFT": {
        "en": "perspective shifting",
        "hi": "दृष्टिकोण बदलना",
        "es": "cambio de perspectiva",
        "cognitive": ["perspective-taking"],
        "logical": ["evidence-evaluation"],
        "background": "bg/indoor/living-room",
        "character": "char/humans/emotions/child_thinking",
    },
}

VISIBLE_TO_ACTUAL = {
    "3-5": "3-5",
    "5-7": "5-7",
    "8-10": "8-12",
    "11-13": "8-12",
    "12-15": "12-15",
    "14-17": "12-15",
}

DIFFICULTY = {
    "3-5": "easy",
    "5-7": "easy",
    "8-10": "easy",
    "11-13": "medium",
    "12-15": "hard",
    "14-17": "hard",
}

PREFIXES = {
    "LOGIC_CLASSIFICATION": {"3-5": "lp-35-cls", "5-7": "lp-57-cls"},
    "LOGIC_PATTERNS": {"3-5": "lp-35-pat", "5-7": "lp-57-pat"},
    "LOGIC_COMPARING": {"3-5": "lp-35-cmp", "5-7": "lp-57-cmp"},
    "LOGIC_CAUSE_EFFECT": {"5-7": "lp-57-ce", "8-10": "lp-57-ce", "11-13": "lp-57-ce", "14-17": "lp-57-ce"},
    "LOGIC_CONDITIONAL": {"5-7": "lp-cond-57", "8-10": "ld-cond-812", "11-13": "ld-cond-812", "12-15": "ld-cond-1215", "14-17": "ld-cond-1215"},
    "LOGIC_DEDUCTIVE": {"8-10": "ld-ded-812", "11-13": "ld-ded-812", "12-15": "ld-ded-1215", "14-17": "ld-ded-1215"},
    "LOGIC_CRITICAL": {"8-10": "ld-crit-812", "11-13": "ld-crit-812", "12-15": "ld-crit-1215", "14-17": "ld-crit-1215"},
    "LOGIC_STRATEGIC": {"8-10": "ld-strat-812", "11-13": "ld-strat-812", "12-15": "ld-strat-1215", "14-17": "ld-strat-1215"},
    "LOGIC_FORMAL": {"8-10": "ld-form-812", "11-13": "ld-form-812", "12-15": "ld-form-1215", "14-17": "ld-form-1215"},
    "LOGIC_HYPOTHESIS": {"8-10": "ld-hyp-812", "11-13": "ld-hyp-812", "12-15": "ld-hyp-1215", "14-17": "ld-hyp-1215"},
    "LOGIC_INDUCTIVE": {"8-10": "ld-ind-812", "11-13": "ld-ind-812", "12-15": "ld-ind-1215", "14-17": "ld-ind-1215"},
    "LOGIC_METACOGNITION": {"8-10": "ld-meta-812", "11-13": "ld-meta-812", "12-15": "ld-meta-1215", "14-17": "ld-meta-1215"},
    "LOGIC_SYSTEMS": {"8-10": "ld-sys-812", "11-13": "ld-sys-812", "12-15": "ld-sys-1215", "14-17": "ld-sys-1215"},
    "LOGIC_SORTING": {"3-5": "lp-sort-35", "5-7": "lp-sort-57"},
    "LOGIC_SEQUENCING": {"3-5": "lp-seq-45", "5-7": "lp-seq-57"},
    "LOGIC_PERSPECTIVE_SHIFT": {"8-10": "ld-ps-810", "11-13": "ld-ps-1113", "14-17": "ld-ps-1417"},
}

TITLE = {
    "LOGIC_CONDITIONAL": "if-then rule",
    "LOGIC_DEDUCTIVE": "rule clue",
    "LOGIC_CRITICAL": "argument claim",
    "LOGIC_STRATEGIC": "trade-off decision",
    "LOGIC_FORMAL": "logic form",
    "LOGIC_HYPOTHESIS": "testable guess",
    "LOGIC_INDUCTIVE": "pattern evidence",
    "LOGIC_METACOGNITION": "thinking check",
    "LOGIC_SYSTEMS": "system change",
    "LOGIC_SORTING": "sorting group",
    "LOGIC_SEQUENCING": "sequence order",
    "LOGIC_PERSPECTIVE_SHIFT": "different view",
}

FILE_SPECS = {
    DATA_DIR / "conditionalQuestions.ts": {"replace": True, "append": []},
    DATA_DIR / "advancedReasoningQuestions.ts": {"replace": True, "append": []},
    DATA_DIR / "formalLogicQuestions.ts": {"replace": True, "append": []},
    DATA_DIR / "hypothesisQuestions.ts": {"replace": True, "append": []},
    DATA_DIR / "inductiveQuestions.ts": {"replace": True, "append": []},
    DATA_DIR / "metacognitionQuestions.ts": {"replace": True, "append": []},
    DATA_DIR / "systemsThinkingQuestions.ts": {"replace": True, "append": []},
    DATA_DIR / "sortingQuestions.ts": {"replace": False, "append": [("LOGIC_SORTING", "3-5", 4), ("LOGIC_SORTING", "3-5", 5)]},
    DATA_DIR / "sequencingQuestions.ts": {"replace": False, "append": [("LOGIC_SEQUENCING", "3-5", 3), ("LOGIC_SEQUENCING", "3-5", 4), ("LOGIC_SEQUENCING", "3-5", 5)]},
    DATA_DIR / "perspectiveShiftQuestions.ts": {"replace": False, "append": [("LOGIC_PERSPECTIVE_SHIFT", "8-10", 2), ("LOGIC_PERSPECTIVE_SHIFT", "8-10", 3), ("LOGIC_PERSPECTIVE_SHIFT", "8-10", 4), ("LOGIC_PERSPECTIVE_SHIFT", "8-10", 5)]},
}

QUESTION_RE = re.compile(
    r"^(?P<indent>\s*)// TODO: Q(?P<num>\d)/5 — (?P<skill>[A-Z_]+) (?P<band>[0-9-]+)(?: \(theme: (?P<theme>[^)]*)\))?\s*$",
    re.M,
)

SET_RE = re.compile(
    r"^(?P<indent>\s*)// TODO: Q(?P<num>\d)/5 — (?P<skill>[A-Z_]+) (?P<band>[0-9-]+)(?: \(theme: (?P<theme>[^)]*)\))?\s*$",
    re.M,
)


def js(value: str) -> str:
    return json.dumps(value, ensure_ascii=False)


def loc(en: str, hi: str, es: str) -> str:
    return f"{{ en: {js(en)}, hi: {js(hi)}, es: {js(es)} }}"


def id_for(skill: str, visible_band: str, qnum: int) -> str:
    prefix = PREFIXES[skill][visible_band]
    return f"{prefix}-{qnum:03d}"


def scenario_block(skill: str, visible_band: str, qnum: int, theme: str) -> str:
    concept = CONCEPTS[skill]
    actual_band = VISIBLE_TO_ACTUAL[visible_band]
    qid = id_for(skill, visible_band, qnum)
    title = TITLE[skill]
    theme_phrase = theme or title
    en = f"A child is working on {theme_phrase}. The rule is clear and one clue is true."
    hi = f"एक बच्चा {theme_phrase} पर काम कर रहा है। नियम स्पष्ट है और एक संकेत सच है।"
    es = f"Un niño trabaja en {theme_phrase}. La regla es clara y una pista es verdadera."
    challenge = (
        "What is the best logical choice?",
        "सबसे अच्छा तार्किक विकल्प कौन सा है?",
        "¿Cuál es la mejor opción lógica?",
    )
    reflection = (
        f"How does {title} help you choose the answer?",
        f"{title} तुम्हें उत्तर चुनने में कैसे मदद करता है?",
        f"¿Cómo te ayuda {title} a elegir la respuesta?",
    )
    steps = [
        (
            f"First, notice the rule in this {title} question.",
            f"पहले, इस {title} प्रश्न में नियम को ध्यान से देखो।",
            f"Primero, observa la regla en esta pregunta de {title}.",
            "vfx/think",
            "sfx/think",
        ),
        (
            f"Then match the true clue to that rule.",
            f"फिर उस नियम के साथ सच संकेत को मिलाओ।",
            f"Luego, relaciona la pista verdadera con esa regla.",
            "vfx/lightbulb",
            "sfx/insight",
        ),
        (
            f"That gives the most reasonable answer for {theme_phrase}.",
            f"यही {theme_phrase} के लिए सबसे उचित उत्तर देता है।",
            f"Eso da la respuesta más razonable para {theme_phrase}.",
            "vfx/detective",
            "sfx/complete",
        ),
    ]
    choice_texts = [
        (
            "Use the rule and the true clue to reach the conclusion.",
            "नियम और सच संकेत का उपयोग करके निष्कर्ष तक पहुँचो।",
            "Usa la regla y la pista verdadera para llegar a la conclusión.",
            "optimal",
            "✅",
            "A good choice follows the rule and the clue together.",
            "अच्छा विकल्प नियम और संकेत दोनों का पालन करता है।",
            "Una buena elección sigue juntos la regla y la pista.",
        ),
        (
            "Pick the answer that feels easiest.",
            "वह उत्तर चुनो जो सबसे आसान लगे।",
            "Elige la respuesta que se sienta más fácil.",
            "suboptimal",
            "🤔",
            "Easy is not always logical. Check the rule first.",
            "आसान हमेशा तार्किक नहीं होता। पहले नियम जाँचो।",
            "Lo fácil no siempre es lógico. Revisa primero la regla.",
        ),
        (
            "Guess without checking the clue.",
            "संकेत को जाँचे बिना अनुमान लगाओ।",
            "Adivina sin revisar la pista.",
            "suboptimal",
            "🟡",
            "Guessing skips the reasoning step.",
            "अनुमान लगाने से तर्क का कदम छूट जाता है।",
            "Adivinar omite el paso de razonamiento.",
        ),
        (
            "Ignore the rule and choose a different path.",
            "नियम को नज़रअंदाज़ करके दूसरा रास्ता चुनो।",
            "Ignora la regla y elige otro camino.",
            "risky",
            "⚠️",
            "Ignoring the rule changes the logic of the answer.",
            "नियम को नज़रअंदाज़ करने से उत्तर का तर्क बदल जाता है।",
            "Ignorar la regla cambia la lógica de la respuesta.",
        ),
    ]
    lines = [
        "  {",
        f"    id: {js(qid)},",
        f"    ageBand: {js(actual_band)},",
        f"    difficulty: {js(DIFFICULTY[visible_band])},",
        "    mainSkill: 'LOGIC',",
        f"    subSkill: {js(skill)},",
        "    domain: {",
        "      primary: 'critical-thinking',",
        "      secondary: [],",
        "      curriculum: { casel: null, commonCore: null, ngss: null, cefr: null },",
        "      skills: {",
        f"        cognitive: [{', '.join(js(v) for v in concept['cognitive'])}],",
        "        emotional: [],",
        f"        logical: [{', '.join(js(v) for v in concept['logical'])}],",
        "        mathematical: [],",
        "        scientific: [],",
        "        linguistic: [],",
        "      },",
        "    },",
        "    tokenConfig: {",
        "      earnPotential: { thoughtfulPlanning: 1, efficientSolution: 1, novelStrategy: 2 },",
        "      domainMultiplier: DOMAINS['critical-thinking'].tokenMultiplier,",
        "    },",
        "    scenario: {",
        f"      text: {loc(en, hi, es)},",
        "      visualAssets: {",
        f"        background: {js(concept['background'])},",
        f"        characters: {{ main: {js(concept['character'])} }},",
        "        objects: [],",
        "      },",
        "    },",
        f"    challenge: {loc(*challenge)},",
        "    rationalePrompt: { enabled: true, soft: true },",
        "    reflectionGate: {",
        "      triggersAfter: 3,",
        "      questions: [",
        "        {",
        f"          text: {loc(*reflection)},",
        "          required: true,",
        "          minLength: 12,",
        "        },",
        "      ],",
        "    },",
        "    choices: [",
    ]
    for i, spec in enumerate(choice_texts):
        action_en, action_hi, action_es, outcome, emoji, step1_en, step1_hi, step1_es = spec
        step2_en = {
            'optimal': 'The rule and clue fit together, so the conclusion follows.',
            'suboptimal': 'Check the rule before you choose; logic needs evidence.',
            'risky': 'A different path can change the meaning of the answer.',
        }[outcome]
        step2_hi = {
            'optimal': 'नियम और संकेत साथ मिलते हैं, इसलिए निष्कर्ष अनुसरण करता है।',
            'suboptimal': 'चुनने से पहले नियम जाँचो; तर्क को सबूत चाहिए।',
            'risky': 'अलग रास्ता उत्तर के अर्थ को बदल सकता है।',
        }[outcome]
        step2_es = {
            'optimal': 'La regla y la pista encajan, así que la conclusión sigue.',
            'suboptimal': 'Revisa la regla antes de elegir; la lógica necesita evidencia.',
            'risky': 'Otro camino puede cambiar el significado de la respuesta.',
        }[outcome]
        choice_id = chr(ord('a') + i)
        step_index = min(i, 2)
        lines.extend([
            "      {",
            f"        id: {js(choice_id)},",
            f"        action: {loc(action_en, action_hi, action_es)},",
            f"        emoji: {js(emoji)},",
            f"        outcome: {js(outcome)},",
            "        attemptResult: {",
            "          step1: {",
            f"            text: {loc(step1_en, step1_hi, step1_es)},",
            "            visual: 'vfx/think',",
            "            sound: 'sfx/think',",
            "          },",
            "          step2: {",
            f"            text: {loc(step2_en, step2_hi, step2_es)},",
            "            visual: 'vfx/lightbulb',",
            "            sound: 'sfx/insight',",
            "          },",
            "          step3: {",
            f"            text: {loc(steps[step_index][0], steps[step_index][1], steps[step_index][2])},",
            f"            visual: {js(steps[step_index][3])},",
            f"            sound: {js(steps[step_index][4])},",
            "          },",
            "        },",
            "      },",
        ])
    lines.extend([
        "    ],",
        "  },",
    ])
    return "\n".join(lines)


def puzzle_block(skill: str, visible_band: str, qnum: int, theme: str) -> str:
    concept = CONCEPTS[skill]
    actual_band = VISIBLE_TO_ACTUAL[visible_band]
    qid = id_for(skill, visible_band, qnum)
    title = TITLE[skill]
    theme_phrase = theme or title
    setup = (
        f"A child hears a {title} rule about {theme_phrase}. One fact is true and the child must choose the next step.",
        f"एक बच्चा {theme_phrase} के बारे में {title} नियम सुनता है। एक तथ्य सच है और बच्चे को अगला कदम चुनना है।",
        f"Un niño escucha una regla de {title} sobre {theme_phrase}. Un hecho es verdadero y debe elegir el siguiente paso.",
    )
    challenge = (
        "What should happen next?",
        "अगला क्या होना चाहिए?",
        "¿Qué debe pasar después?",
    )
    hint = (
        f"Think about the rule in this {title} question.",
        f"इस {title} प्रश्न में नियम के बारे में सोचो।",
        f"Piensa en la regla en esta pregunta de {title}.",
    )
    choices = [
        (
            "Do the next logical step.",
            "अगला तार्किक कदम करो।",
            "Haz el siguiente paso lógico.",
            0,
            "✅",
            f"Yes — the rule says this is the next step for {theme_phrase}.",
            f"हाँ — नियम कहता है कि {theme_phrase} के लिए यह अगला कदम है।",
            f"Sí — la regla dice que este es el siguiente paso para {theme_phrase}.",
        ),
        (
            "Skip ahead too quickly.",
            "बहुत जल्दी आगे बढ़ जाओ।",
            "Avanza demasiado rápido.",
            2,
            "⏳",
            "Skipping breaks the order the rule asked for.",
            "कदम छोड़ने से नियम द्वारा माँगा गया क्रम टूट जाता है।",
            "Saltar pasos rompe el orden que pedía la regla.",
        ),
        (
            "Choose a different action that does not match the rule.",
            "ऐसी अलग क्रिया चुनो जो नियम से मेल नहीं खाती।",
            "Elige una acción diferente que no coincida con la regla.",
            3,
            "⚠️",
            "That answer ignores the rule and changes the result.",
            "वह उत्तर नियम को नज़रअंदाज़ करता है और परिणाम बदल देता है।",
            "Esa respuesta ignora la regla y cambia el resultado.",
        ),
    ]
    lines = [
        "  {",
        f"    id: {js(qid)},",
        f"    ageBand: {js(actual_band)},",
        "    difficulty: 'easy',",
        "    interactionType: 'scenario-choice',",
        "    scenario: {",
        f"      setup: {loc(*setup)},",
        f"      character: {js('Bear' if skill in ('LOGIC_SORTING', 'LOGIC_SEQUENCING') else 'Child')},",
        f"      visualAsset: {js(concept['background'])},",
        "    },",
        f"    challenge: {loc(*challenge)},",
        "    choices: [",
    ]
    for idx, spec in enumerate(choices):
        text_en, text_hi, text_es, rank, emoji, cons_en, cons_hi, cons_es = spec
        lines.extend([
            "      {",
            f"        id: {js(chr(ord('a') + idx))},",
            f"        text: {loc(text_en, text_hi, text_es)},",
            f"        emoji: {js(emoji)},",
            f"        qualityRank: {rank},",
            f"        consequence: {loc(cons_en, cons_hi, cons_es)},",
            "      },",
        ])
    lines.extend([
        "    ],",
        "    feedback: {",
        "      bestChoice: 'a',",
        f"      scaffoldHint: {loc(*hint)},",
        "    },",
        f"    subSkill: {js(skill)},",
        f"    tags: [{', '.join(js(v) for v in [skill.lower().replace('logic_', '').replace('_', '-'), title.replace(' ', '-').lower()])}],",
        "    optimalTimeSeconds: 15,",
        "  },",
    ])
    return "\n".join(lines)


def append_blocks(text: str, skill: str, append_specs: list[tuple[str, str, int]]) -> str:
    if not append_specs:
        return text
    blocks = [scenario_block(skill, band, qnum, f"{TITLE[skill]} practice") if skill not in {'LOGIC_SORTING', 'LOGIC_SEQUENCING'} else puzzle_block(skill, band, qnum, f"{TITLE[skill]} practice") for skill, band, qnum in append_specs]
    marker = re.search(r"\n\];\s*$", text)
    if not marker:
        raise RuntimeError("Could not find array closing for append")
    insert_at = marker.start()
    return text[:insert_at] + "\n\n" + "\n\n".join(blocks) + "\n" + text[insert_at:]


def replace_question_todos(text: str, file_path: Path) -> str:
    def repl(match: re.Match[str]) -> str:
        skill = match.group("skill")
        band = match.group("band")
        num = int(match.group("num"))
        theme = (match.group("theme") or "").strip()
        if skill == "LOGIC_CONDITIONAL" and band == "5-7":
            return puzzle_block(skill, band, num, theme)
        return scenario_block(skill, band, num, theme)

    return QUESTION_RE.sub(repl, text)


def replace_set_todos(text: str) -> str:
    def repl(match: re.Match[str]) -> str:
        skill = match.group("skill")
        band = match.group("band")
        num = int(match.group("num"))
        prefix = PREFIXES[skill][band]
        return f"{match.group('indent')}{js(f'{prefix}-{num:03d}')},"

    return SET_RE.sub(repl, text)


def main() -> None:
    for file_path, spec in FILE_SPECS.items():
        text = file_path.read_text(encoding='utf-8')
        if spec["replace"]:
            text = replace_question_todos(text, file_path)
        for skill, band, qnum in spec["append"]:
            block = puzzle_block(skill, band, qnum, f"{TITLE[skill]} practice") if skill in {"LOGIC_SORTING", "LOGIC_SEQUENCING"} else scenario_block(skill, band, qnum, f"{TITLE[skill]} practice")
            text = re.sub(r"\n\];\s*$", f"\n\n{block}\n];\n", text)
        file_path.write_text(text, encoding='utf-8')

    set_text = SETS_FILE.read_text(encoding='utf-8')
    set_text = replace_set_todos(set_text)
    SETS_FILE.write_text(set_text, encoding='utf-8')


if __name__ == '__main__':
    main()






