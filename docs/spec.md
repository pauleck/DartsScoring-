# Darts Scoreboard: App Summary

A website that runs on a tablet mounted next to a dartboard. It keeps score for six games: **501**, **Horse Race**, **Clean Sweep**, **Cricket**, **Pie** and **Killer**.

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

- The picking screen shows a tall card for each family member with an animated cartoon. Tapping the game's picture and name at the top right opens its rules. Games all four can play also have an **All Players** button above the cards; 2-player games (501, Gridiron) do not

- Choose saved players or type a new name when starting a game
- Names are stored in an online database
- Players can be added, edited and removed on a Players screen, with a confirmation before deleting
- Deleting a player keeps their past results *(assumed)*
- Every dart of every game is collected on the tablet for stats later; the menu shows how many are saved
- 501 matches are also copied to an online database (Cloudflare D1): each match, its winner, how many darts each player threw, and every dart

## Hosting and data

- Website hosted on Cloudflare
- Players and results stored in a Cloudflare database (D1 proposed)
- The same players and results appear on any device that opens the site
- The game in progress is also kept on the tablet, so a refresh or Wi-Fi drop does not lose the score *(assumed)*
- The site will be on the public internet, so it needs a simple lock, such as a PIN entered once per device *(assumed)*

## Game 1: 501

### Rules

- Two players, single games. The first player picked throws first; Play again swaps
- Each player starts at 501 and counts down to exactly 0, three darts per turn
- Must finish on a double (the bullseye counts as a double)
- Going below 0, or leaving 1, is a bust: the score goes back to what it was before the turn

### One screen, every dart entered

- Left: the current player's score, very large, with a score graph (score left against darts thrown, both players) beside it and the three darts of this turn under them
- Right: tap the number hit. For a double or triple, tap **Double** or **Triple** first; it goes back to Single after each dart. **25**, **Bull 50** and **Miss** are one tap
- The score drops with every dart. Busts and wins are worked out automatically
- Tapping an empty dart box records a miss for it (and for any empty box before it)
- The round score sits under the current score. Three darts or a bust lock in by themselves after 1.5 seconds; tap the round score to lock in sooner. A win waits for a tap. **Undo dart** fixes the last dart, **Undo** the last turn

### Finishing

- From 170 down, when a three-dart finish exists, a yellow strip shows it (none for 169, 168, 166, 165, 163, 162 or 159) and it changes after every dart
- The next dart in the strip is a button: tap it if it was hit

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

- Games-room look: wooden wall, lamps and floor (`sweep-bg.jpg`, `sweep-floor.jpg`), a blue-ringed board and a card per player in their own color
- The number screen has no Miss button: darts not entered count (and are recorded) as misses
- A large dartboard in real colors for the current player. A bar by each number appears with every hit, and a finished slice goes black and loses its number, with only the outer wire around the board still showing
- The board only shows progress: tapping a slice does nothing. Scores go in through **Enter darts**
- The original number grid is kept in the code but not used (`SWEEP_LOOK`)
- A side list shows every player's total out of 60 with a progress bar

### Turn entry screen

- Choose Single, Double or Triple, then tap the number; it goes back to Single after each dart
- Includes Miss and Undo
- Places and the green leader update only when a round ends; each row also shows the hits from that player's latest turn
- **Miss all** records three misses in one tap (also in Horse Race and Cricket)
- **Graph** replays each player's total round by round at a quarter of a second per round, with the leader in green; it is also on the winner screen

## Game 4: Cricket

### Rules

- 2 to 4 players in a random order. Numbers in play: 15 to 20 and the bull
- No doubles or triples to choose: tap a number once for every hit (a triple is three taps, the inner bull two)
- Three hits close a number for that player. After that, each hit scores the number's value (bull 25)
- Once two players have closed a number it is locked for everyone: no more hits or points on it (`CLOSE_AT`). With two players, that means both of them
- The game ends only when all seven numbers are locked. Then the most points wins, whoever is throwing
- **Tie-break**: if the top scores are level, the players choose. **Bull-off**: three darts each at the bull, outer 1, inner 2, most hits wins, and again while still level. **Share the win**: no more darts

### One screen

- The numbers across the top are the buttons: yellow still to close, green scores points, red with a padlock is locked for everyone, all the way down its column
- Marks: / for one hit, X for two, a circled X when closed. When a player starts scoring on a number, its mark becomes a mini dartboard that lights a segment for each scoring hit, with the count in the middle
- A closed number is green for a player while more hits there score points
- A yellow +1, +2, +3 on a number shows how often it was tapped this turn. It goes away for the next player
- **Undo hit** removes the last tap, **Undo** the last turn, and the big button moves on to the next player
- **Graph** replays everyone's points round by round, like Clean Sweep. The graph is one shared component (`raceGraph` and `GRAPHS`)
- Saved games keep each hit, not each dart, because the darts are not entered one by one

## Game 5: Pie

### Rules

- 1 to 4 players in a random order, three darts a turn
- Every round a random pie of five neighbouring numbers is served. Everybody throws at the same pie, and the next round's pie is always a different one
- The middle number is worth 5 points, the numbers beside it 4, the outer two 3. Doubles count twice and triples three times, so the best dart is 15
- Outside the pie, and the bull, count as a miss
- When a player reaches 200 points (`PIE_GOAL`), everyone finishes the round. Then the most points wins, even if somebody else got to 200 first
- If the top scores are level, everyone plays another round until one player is ahead

### One screen

- The big pie sits where it is on the real board: a pie around 3 points down, one around 6 points right. It always has the same size, and every piece is a button showing its points
- Same colors as a dartboard: black and cream, with red and green doubles and triples. The rings are drawn thicker than on a real board so they are easy to tap
- The three darts of the turn show their points in a column between the pie and the scores
- Pieces hit this turn get a yellow outline and a count
- A small whole dartboard sits in the empty corner. It spins to the new place when a round starts
- Everyone's bar fills up towards 200
- **Undo** takes back the last dart, or the last turn if no darts are entered, also after a win
- Every dart is saved with the round's pie, for stats later

### Wigan

Paul is from Wigan, famous for its pies. The menu shows a pie marked W being eaten, and the wording jokes about pie eaters.

## Game 6: Killer

Inspired by Killer at Flight Club.

### Setup

- 2 to 4 players in a random throwing order
- Each player is dealt a number spaced as far apart around the dartboard as possible (halves for 2 players, thirds for 3, quarters of the board for 4), revealed one by one with a spinning spotlight around the board

### Rules

- Everyone starts on 0 points; three darts a turn
- Single counts as 1 hit, Double as 2, Triple as 3
- Hit your own assigned number 3 times to become a Killer (even mid-turn, so remaining darts can attack right away)
- Hit your own number to score points (single 1, double 2, triple 3, up to 3). At 3 points you are a Killer
- A Killer hitting another player's number takes 1, 2 or 3 points off them. A player who drops below 3 is no longer a Killer, and one who would go below 0 is knocked out
- Knocked-out players stop throwing; the last player standing wins

### One screen

- Left: a circular dartboard with only the assigned slices lit in each player's color, split into 3 concentric segments, with each player's number, name, skull badge (once a Killer) and 3 life bars outside their slice; the current thrower's slice pops out larger
- Tap a player's name badge, or the inner, middle or outer band of their slice for 1, 2 or 3 hits. Segments show points; a Killer's slice flashes. Buttons sit in a left column (Menu, Undo, Miss, Next)

## Game 7: Park Tycoon (first draft)

- 2 to 4 players in a random order, three darts a turn, £750 each
- A ring of 20 squares, one per dart number: 20 is Pass Go (£100, double £150, treble £200; bottom left), 5 is Jail (top left), numbered clockwise, the other 18 are rides in six theme parks
- Race to buy: hits on an unowned ride add up (single 1, double 2, triple 3) and stay as player-colored dots. The first to 3 sees the title deed and can buy or pass; passing clears that player's dots. Buying clears everyone's
- Any hit on another player's ride: pay rent; a double adds 25% and a treble 50%. A whole park doubles it; houses replace the doubling with bigger rent
- Houses need the whole park. Then any hit on one of those rides shows its deed with the houses built so far and offers one more (a hotel after four). Sale: a double on your ride halves the price, a treble takes two thirds off (rounded to the pound), shown with an On sale sticker. Houses are built evenly: a ride can't get its next one until the others in the park have as many. The card's buttons are Back and Buy
- Duel: a double or treble on another player's ride, when they don't own that whole park and you have the price, offers Pass or Duel on a narrow card beside the board, with both players' money. The challenger throws three darts first, then the owner; each types their total on their own keypad, then Submit. The challenger must score more by 5, 10, 15, 20, 25 or 30 (cheapest park to dearest). Win: pay the owner the original price and the ride is yours. Pass or lose: rent plus 50%, whichever dart. The totals are saved on the turn as `duels` (still [owner, challenger])
- Bull draws Chance, 25 draws Community Chest (`TY_CARDS`), each deck shuffled once a game. Collect, pay, collect from or pay everyone, pay per house, or go to Jail. Not enough to pay: out
- Hitting 5 sends you to Jail and ends the turn. On a Jail turn the Jail picture with just Hit a 5 and Next takes the board's place; the scores stay on the right. A 5 gets you out, and the other darts that turn then count. After six darts (two turns) without a 5, pay £50 and you are free (not enough money: out)
- Not enough money for the rent: pay what you have and you are out; your rides go back on sale and your dots are cleared
- Last one standing wins. **Finish** ends early: richest (cash, rides, houses) wins
- Tapping a square throws a dart into it from in front of the screen, with flights in the player's color (`tyThrow`)
- The squares show what to aim at for the player throwing (`tyMark`): pale green to go for (a ride they have hits on, or a full set that can be built on), greyed with the owner's color strip to avoid, solid in their own color when theirs (a single house shows how many are built). Part hits show as a badge (1 or 2) on the square and on the card. Player boxes show just name and money, so the board gets the width. Pass Go and Jail are the family's pictures (`tycoon/passgo.webp`, `tycoon/jail.webp`)
- The Dartboard button swaps the board for a real dartboard (Back returns) in its normal colors; numbers that are bad to hit (someone else's ride, or 5) are plain black. An arc in the park's color outside each ride's number shows which belong together. Unowned numbers you have hits on show one circle with how many, yours have the part next to the bull in your color and show one house with the number built (a hotel picture for a hotel)
- When the turn is over the middle shows what it did and the money won or lost. Players who are out drop to the bottom of the list
- Every title deed card has the ride's photo beside it (`public/rides/`, credits in `photo-credits.md`)
- Press and hold (or right click) a ride to see its card and photo with only Close. Every card comes from `propertyCard(n, { buttons, … })`, which takes the buttons to show and whether each is active
- The ending: the park behind the fireworks, a wheel-and-laurel trophy (`tyTrophy`), confetti, a gold name and bankrupt badges
- Money moving flies as £ notes: bank (middle of the board) to player, player to bank, or player to player for rent, with the amount over each card (`tyAnimate`)
- Look: theme park at night (`tycoon-bg.jpg`) behind see-through panels, each side pinned to its own edge; layout no wider than 1700 design pixels; the player column is narrow and the board takes the rest
- Prices and rents are in `TY_PARKS`

## Game 8: Last Orders (higher or lower drinking duel)

- Last on the menu. Its screens sit on a New Year's Eve scene (city, clock tower showing the real time, party lights, champagne).

- 2 to 4 players; throwing order is random, and the first one is on the board.
- The player on the board picks a rival and calls Higher or Lower. Each throws 3 darts. Both final scores are typed on their own keypads (0 to 180) and Submit compares them.
- The winner stays on; the loser drinks 1 sip. +1 when a champion with 2 or more wins in a row wins again.
- A miss counts 0 on Higher and 25 on Lower; players add it into the score. A level score: both sip and throw again.
- The rival just picked can't be picked next (3 or more players).
- There is no finish button or winner screen: play until you have had enough, then press Menu.

## New Year's Eve

Small fireworks play behind Last Orders only, on any date (not on the menu or other games). Taps pass through; they are off with reduced motion.

A drone show flies by itself behind the Last Orders screens on any date: 700 drones lift off, spell Paul, Keelie, Aaron and Karis, make a champagne toast (plus Happy New Year and the year on Dec 31 and Jan 1), land, and start again. No taps; off with reduced motion.

## Endings (every game)

The winner's name drops in letter by letter, then the others slide in from last place up (`finale`). Fireworks go off behind for about 30 seconds, some in the game's own shape: X for Cricket, W for Pie, a horseshoe for Horse Race, a skull and crossbones for Killer, dartboards for all (`fireworks`). No motion when the device asks for less.

## Graph (shared by 501, Clean Sweep, Cricket and Pie)

One screen with two looks, over a pub background. A replay takes a quarter of a second for each round played; **Show** skips to the end.

- **Total**: a glowing line for each player's running total, ending in a name tag
- **Added**: a row for each player with a box for each round's score. A big round (60 in 501, 3 hits in Clean Sweep, 40 points in Cricket, 10 in Pie) glows and gets a Good Play badge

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
