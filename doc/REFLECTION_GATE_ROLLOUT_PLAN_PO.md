# Reflection Gate Rollout Plan (PO + Child Psych lens)

**Scope of this doc**
- Decide *where* and *when* Reflection Gate should appear for different game types.
- Ensure it stays **non-judgmental**, **low-friction**, and **age-appropriate**.
- Ensure parent-side outcomes (At-Home Activities) are reliably produced, without blocking session saves.

References
- `doc/REFLECTION_GATE_SPECIFICATION_V1.1.md` (source of truth)
- Component: `src/components/game/ReflectionGate.tsx`
- Parent surface: `src/components/dashboard/widgets/AtHomeActivitiesWidget.tsx`

---

## 1) Product goals (what “good” looks like)

1. **Help stuck kids re-orient** without shame:
   - “What did you notice?” → “What could you try?”
   - Not “You’re wrong” / not punitive.

2. **Protect flow**:
   - Reflection Gate should *feel like a helpful pause*, not a penalty.
   - Must be skippable (per spec) for ages 8+.

3. **Create parent value**:
   - When appropriate (Premium pillars in V1.1), generate a **real-world activity** suggestion.
   - Suggestion must attach to the **current child profileId**.

4. **Consistency across games** with minimal future wiring:
   - Use a single trigger service/contract per game type.

---

## 2) Two different moments: “After win” vs “When stuck”

### A) After Win screen (celebration moment)
**Pros**
- Child is calm, receptive.
- Reflection is less emotionally loaded.
- Works for *all* games without complex instrumentation.

**Cons**
- Doesn’t help in the moment when they’re stuck.

**Recommendation**
- Use **After Win** reflection as the default baseline rollout for new games.


### B) When stuck / struggling (intervention moment)
**Pros**
- Highest learning value: reframe strategy at the exact point of friction.

**Cons / risks**
- Too frequent prompts feel like interruption.
- If it triggers while frustrated, child may skip or disengage.

**Recommendation**
- Use when-stuck triggers only when we have reliable signals, and enforce a “cooldown”.

---

## 3) Child psychology guardrails (non-negotiables)

Applies to all ages:
- **No blame language**.
- **Offer choice**: “Skip for now” / “Next”.
- **Validate effort**: “Taking time to think is a superpower.”

Age 3–7:
- **TTS mandatory** (per V1.1).
- Keep option count low if we ever add a simplified UI variant.

Age 8–10:
- Two-step (Notice → Strategy) is appropriate.
- Keep the gate **rare** and purposeful.

11–13 / 14–17:
- Can add “why might this help” later (spec suggests more steps).

---

## 4) Trigger rules by game type (recommended)

### Tower of Hanoi (Logic puzzle)
Signals we can measure:
- Count of moves vs optimal
- Repeated “back-and-forth” pattern (move A→B then B→A)
- Time since meaningful progress

**Recommended triggers**
1) **Post-win reflection** (baseline)
- Always eligible, but show at most 1x per session.

2) **Stuck reflection** (optional)
- Trigger if: 
  - `timeSinceLastProgress >= 45s` OR
  - `repeatedUndoMoves >= 3` OR
  - `moves >= optimalMoves * 1.8`
- Cooldown: don’t show again for 2 minutes.


### EQ narrative games (Think & Feel)
Signals:
- consecutive less-helpful choices (already defined in spec)

**Trigger**
- Use spec rule: 2–3 consecutive less-helpful choices.


### Logic Detective (question-based reasoning)
Signals:
- consecutive incorrect answers
- “fast clicking” (too short decision time)

**Trigger**
- Mirror spec: 2–3 consecutive less-helpful choices (incorrect/low-confidence pattern)

---

## 5) Technical contract (clean architecture)

### Standard inputs any game must provide to ReflectionGate
- `profileId` (string) – MUST be current child id
- `playerAge` (number)
- `subscriptionTier` (free|premium|school)
- `currentPillar` (SkillPillarId)
- `currentSubSkillId` (string, optional but preferred)
- `recentChoices` (optional, used for EQ games)

### Standard trigger interface (recommended)
Create a small service that decides "shouldShowReflectionGate" from normalized signals.

Example normalized signal shape:
```ts
export type ReflectionSignal = {
  gameId: string;
  pillar: SkillPillarId;
  profileId: string;
  age: number;
  tier: 'free' | 'premium' | 'school';
  // generic struggle signals:
  consecutiveFailures?: number;
  timeSinceProgressMs?: number;
  moveToOptimalRatio?: number;
};
```

This keeps per-game logic small and makes adding new games plug-and-play.

---

## 6) Parent outcome rules (Real-World Bridge)

Per V1.1:
- Only show Real-World suggestions for FIN/LIFE/TECH/CIVIC AND tier is premium/school.

PO note:
- We can still show Reflection Gate for LOGIC/EQ (free) for learning.
- But At-Home Activities will only populate for premium pillars unless we expand scope.

**Non-blocking requirement**
- Reflection Gate must never block session saving.
- Reflection events and suggestions are best-effort.

---

## 7) Rollout steps (sequenced)

1. **Baseline**: add post-win Reflection Gate to Tower of Hanoi, ThinkFeel, LogicDetective.
2. Add profileId propagation everywhere.
3. Add “stuck” triggers for puzzle games (Hanoi) with cooldown.
4. Expand parent activities to LOGIC/EQ (optional future product decision).

---

## 8) Risks + mitigations

- **Too frequent prompts** → enforce cooldown + max per session.
- **ProfileId mismatch** → treat `profileId` as required in any game wrapper.
- **Premium-only activity bridge** → parents may see no activities for logic games.

---

## 9) Open decisions (for next instruction)

- Should we allow At-Home Activities for LOGIC/EQ (free) as well, or keep premium-only?
- For Tower of Hanoi, choose initial stuck thresholds and cooldown.
- Confirm which game flows must ship first.
