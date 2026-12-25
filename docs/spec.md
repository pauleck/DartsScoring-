# Darts Scoreboard: App Summary

A website that runs on a tablet mounted next to a dartboard. It keeps score for four games: **501**, **Horse Race**, **Clean Sweep** and **Cricket**.

Status: mockups drafted, awaiting review. Next step is code.

Mockups: https://claude.ai/artifact/2sA7hPZXN1bG7DhCiLPya6

Items marked *(assumed)* were not specified and need a yes or no.

## Display

- 11-inch tablet, landscape, wall-mounted beside the board
- Two viewing distances:
  - **At the throw line:** read-only, so the key number must be huge and high contrast
  - **At the board:** touch input, so buttons must be large
- Look: black background, white numbers, yellow highlights; minimal, with readability at a distance as the top priority
- Works in the browser on both iPad and Android tablets
- Screen stays awake during a game *(assumed)*

## Players

- Choose saved players or type a new name when starting a game
- Names are stored in an online database
- Players can be added, edited and removed on a Players screen, with a confirmation before deleting
- Deleting a player keeps their past results *(assumed)*
- Game results are saved from day one so stats can be added later *(assumed)*

## Hosting and data

- Website hosted on Cloudflare
- Players and results stored in a Cloudflare database (D1 proposed)
- The same players and results appear on any device that opens the site
- The game in progress is also kept on the tablet, so a refresh or Wi-Fi drop does not lose the score *(assumed)*
- The site will be on the public internet, so it needs a simple lock, such as a PIN entered once per device *(assumed)*

## Game 1: 501

### Rules

- Two players, single games
- The first player picked throws first *(assumed)*
- Each player starts at 501 and counts down to exactly 0
- Three darts per turn
- Must finish on a double (the bullseye counts as a double)
- Going below 0, or leaving 1, is a bust: the score returns to what it was before the turn *(assumed: standard rules)*

### Scoreboard screen

- Current player's remaining score: very large
- Other player's remaining score: smaller
- Suggested finish when one is possible, e.g. 57 left shows **17, D20**
- One large button to enter a score

### Score entry screen

1. Player walks up and taps the score button
2. A large number pad appears
3. Player adds up their three darts and types the total
4. App subtracts it and switches to the next player

Also on this screen:

- **Finished** button, for when the player wins the game
- **Bust** button *(assumed)*
- **Undo** for the last turn *(assumed)*
- Rejects impossible totals, e.g. anything above 180 *(assumed)*

### Finish suggestions

- Shown at 170 or below, when the score can be finished in three darts
- No three-dart finish exists for 169, 168, 166, 165, 163, 162 or 159
- Worked out at the start of each turn

### Dart helper (optional)

- A small number pad sits in the bottom corner of the finish screen
- The player types the points one dart scored (60 for a triple 20) and presses Enter
- The app shows what is left and a new finish for the remaining darts
- Del clears a digit, or removes the last dart if nothing is typed
- Totals one dart cannot score, such as 59, are rejected
- It is a guide only: the official score changes only through the score entry screen

## Game 2: Horse Race

Inspired by a game at Flight Club.

### Setup

- 1 to 8 players, each choosing or creating a name
- Players throw in a random order
- Each player is offered three random numbers from 1 to 20 and picks one; fresh numbers are dealt for each player, leaving out only those already taken
- The leading horse is green
- Each number has a horse on the track

### Rules

- Three darts per turn
- The track is 20 spaces: horses start at 0 and finish at 20
- Horses cannot move back past 0
- The first horse to reach 20 wins, and play continues for 2nd, 3rd and so on
- The race ends when all but one horse has finished; the last horse takes last place
- With one player, the race ends when that horse finishes *(assumed)*
- Extra spaces past 20 are ignored, so no exact finish is needed *(assumed)*
- A finished horse keeps its place, cannot be knocked back, and its player stops throwing *(assumed)*

| Dart hits | Your own number | Another player's number |
|---|---|---|
| Single | Your horse moves forward 1 | Their horse moves back 1 |
| Double | Your horse moves forward 2 | Their horse moves back 2 |
| Triple | Your horse moves forward 3 | Their horse moves back 3 |

Numbers nobody owns, and misses, do nothing.

### Race screen

- One lane per horse, with name and number
- Current player and their number clearly highlighted
- One large button to enter the turn

### Turn entry screen

A single total will not work here, because the app must know which numbers were hit. Proposed: show only the numbers in play, and tap single, double or triple for each dart that counted.

## Game 3: Clean Sweep

Working name.

### Rules

- 2 to 8 players in a random throwing order, three darts per turn
- Numbers in play: 1 to 20, no bull
- Each number must be hit 3 times: a single counts as 1, a double as 2, a triple as 3
- Extra hits on a finished number do nothing
- The first player to finish every number wins, and the game ends

### Progress board

- A large dartboard in real colors for the current player. Three bars by each number fill in with every hit, and a finished slice goes black and loses its number, with only the outer wire around the board still showing
- The original number grid is kept in the code but not used (`SWEEP_LOOK`)
- A side list shows every player's total out of 60 with a progress bar

### Turn entry screen

- Choose Single, Double or Triple, then tap the number; it goes back to Single after each dart
- Includes Miss and Undo
- Places and the green leader update only when a round ends; each row also shows the hits from that player's latest turn
- **Miss all** records three misses in one tap (also in Horse Race and Cricket)
- **Graph** replays each player's total round by round in 5 seconds, with the leader in green; it is also on the winner screen

## Game 4: Cricket

### Rules

- 2 to 8 players in a random throwing order, three darts per turn
- Numbers in play: 15 to 20 and the bull
- Three hits close a number: a single counts as 1, a double as 2, a triple as 3
- Outer bull counts as 1 hit, inner bull as 2; each is worth 25 points
- Once a player has closed a number, further hits score its value until every other player has closed it too
- One dart can both close a number and score with its extra hits
- To win, a player must close everything and have at least as many points as anyone else

### Board

- One row per player, with blocks for each number and large points totals
- For the current player: yellow numbers are still to close, white ones score points, crossed-out ones are closed by everyone

### Turn entry screen

- Tap single, double or triple under the number hit, or Miss
- Each button shows what it is worth: hits, points or both
- Includes Undo

## Open questions

1. 501: on a win, should the app ask how many darts were used? Accurate averages need it.
2. Horse Race: does the bullseye do anything?
3. Horse Race: with one player, race the clock or computer horses?
4. Any sounds, or a voice calling the scores?

## Out of scope for now

- 501 matches with legs and sets, or more than two players
- Following a live game from a second device
- Stats screens
- Other games, such as 301
- Automatic dart detection
