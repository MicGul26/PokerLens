# PokerLens

A browser-based no-limit Texas Hold’em hand reviewer for two to nine players. No build, dependencies or server required.

## Run and publish

Open index.html in a browser or run `python3 -m http.server 8000` in the extracted directory. For GitHub Pages, commit the extracted files with index.html at the root of the main branch. In the repository's Settings → Pages, choose Deploy from a branch, main, /(root), then Save. Open the Pages link GitHub provides after deployment. Keep all the JavaScript and CSS files beside index.html.

## Review a hand

- Use the pencil for blinds, antes, a live UTG straddle and default stacks. Blank defaults allow unknown stacks. A blank seat inherits the default. Edit individual starting stacks before starting. During play, click the avatar to edit the setup and restart betting.
- Use the white D chip to move the dealer. Minus removes seats. Click an empty seat to restore it. New hands rotate the button after play.
- Select your cards and start. Use a seat chevron to queue a move before its turn. A queued call matches the eventual amount, including an all-in. Click a queued label to cancel. Illegal queued actions stop for input.
- Use the gold sparkle on your turn to highlight a suggestion. Raise amounts are total street amounts. Undo steps back one event. Tap + on any board slot at any time. Future cards are gray and excluded from analysis until dealt. Deal after the round finishes. Undo returns those cards to gray.
- Save adds a snapshot to local browser storage for this origin. Notes can include showdown results. Replay steps through the streets and actions. Edit copy lets you explore another line. History does not sync between browsers or domains.

## Edit and test

engine.js handles cents, betting, ranking, simulated equity and grades. app.js contains rendering, suggestions and interaction. art.js contains custom SVGs. style.css controls layout and colors. Run `node tests.cjs` for regression tests with a simulated UI and storage.

Grades use rough opening ranges and 1,800 random deals per equity estimate. They ignore opponent-specific ranges, rake and future action. No solver, side-pot payouts or automatic showdown settlement. The displayed pot tracks committed chips, including unmatched wagers. Use for retrospective review.

## Phone and hindsight review

On a phone, use the top-right menu for Analyzer, Hand history, Save hand and New hand. The stake shortcut opens game settings. Tap a portrait and choose Hole cards to remember one or both opponent cards. The separate Known cards panel estimates your share at earlier decisions, with known folded cards removed and unknown cards sampled. This never feeds into hints or grades. Replays retain the recorded hands in Known cards. The normal board and action log only reveal information as you step forward.

Entered hole cards appear next to each seat. Tap a card to edit it. Gold hints highlight Hand review and show the recommended action, amount and explanation. Following the recommendation earns Best. Different raise sizes can receive a different grade. A call shows additional chips paid and a raise shows the total on that street.
