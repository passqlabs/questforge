# QuestForge

A small, local-first learning game I built for my son.

He's 10, and a recent SEN assessment put a name to something we'd already noticed: the knowledge is in there, but retrieval is slow. Word-finding, verbal working memory and sustained attention are the bottlenecks. Reading and visual reasoning are genuine strengths. The advice that kept coming up was the same: short, frequent, multisensory practice is what builds automaticity, and automaticity, not effort, is what makes retrieval faster.

So I built him something that runs on that principle instead of a worksheet.

## The idea

QuestForge is a creature-collection quest game. Daily quests earn coins and collectible creatures that level up and evolve while they're your active champion, and themed seasons keep the roster fresh so there's always a reason to come back. It's iPad-first and deliberately playful, because the version he actually opens is the only version that helps.

## Design principles

These are non-negotiable, and they come straight from the assessment advice:

- **Reward engagement, never speed or correctness.** Having a go earns the reward. Getting it wrong costs nothing. The moment the game punishes a wrong answer or rewards being fast, it stops working for the brain it's built for.
- **Short, multisensory sessions.** Lots of small reps beat one long grind.
- **No punishment, and forgive missed days.** Streaks encourage, they don't shame.
- **Lean on his strengths.** Heavy on visuals, because that's where he's strong.

## Stack

React 18, TypeScript 5, Vite 6, Vitest for tests. State is local-first in IndexedDB, with no backend and no accounts by design. Your child's data stays on your device. Creature art is data-driven, with an emoji fallback when a sprite is missing so the game is always playable.

```bash
npm install
npm run dev      # local dev server
npm run build    # production build + typecheck
npm test         # run the test suite
```

## How it was built

This was built with a deliberate loop: brainstorm the design, write the plan, then build and review each piece with a fresh implementer and an independent reviewer. That review step earned its keep. It caught real bugs, including one where a migrated creature silently devolved.

## A note on privacy

This is a public, anonymised version. My son's name and the details of his assessment are not in this repository or its history. The clinical findings stay private. What's here is the build and the thinking behind it.
