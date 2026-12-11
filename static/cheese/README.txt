ESCAPE THE CHEESECAKE FACTORY
Math Club escape room for Math Madness FLEX (12/11/2026)
Last updated: 12/11/2026
=========================================================

Brandon C. fell asleep in a booth at the Cheesecake Factory and woke up locked
inside. Groups check in on the attendance app (mc.uhsmathclub.org/hello), which
sends them here. They solve the rooms in any order. Each room gives a clue, the
clues open the Front Doors, and the "YOU FINISHED!" screen gives them a time and a
code to enter back in the attendance app.

Every group gets its own numbers in the four rooms (picked when they press
Start), so copying another group's answers doesn't work.

Everything runs in the browser: no server, no database, no logins. It works from
any web host, from a subfolder (like mc.uhsmathclub.org/cheese), and even by
double-clicking index.html.


WHAT'S IN THIS FOLDER
---------------------
index.html               The game. This is what students open.
projector/index.html     Big screen for the board: check-in address, code and steps.
projector.html           Sends old links on to projector/. Never needs editing.
puzzles.js               ALL the text and content. The only file you edit.
tools/hide-answers.html  Hides the answers in puzzles.js before uploading (organizers only).
boring/                  The engine (game.js, lib.js, style.css). Never needs editing.
README.txt               This guide.

Keep everything together exactly as it is (same folders, same names).


PUTTING IT ONLINE
-----------------
Upload the whole folder so that index.html ends up at mc.uhsmathclub.org/cheese/
  Students go to:  mc.uhsmathclub.org/cheese
  Projector:       mc.uhsmathclub.org/cheese/projector
The projector shows siteUrl (the attendance app) and checkinCode from the top of
puzzles.js. Put the same code (CHEZ) in Dashboard!B1 of the attendance sheet.

Updating it later: just replace puzzles.js on the site. Students get the new
version as soon as they refresh. Their progress is kept.


SENDING IT / SENDING UPDATES
----------------------------
A zip is a snapshot. Editing the files after you unzip does NOT change the zip,
so after any edit, zip the folder again before sending it (or send only the
files you changed, usually just puzzles.js).
To zip the cheese folder:
  Chromebook: Files app, right-click the folder, "Zip selection"
  Windows:    right-click the folder, "Send to" > "Compressed (zipped) folder"
              (Windows 11: "Compress to ZIP file")
  Mac:        right-click the folder, "Compress"
Zip the folder itself (not the files inside it), so it unzips as one cheese folder.


EDITING (puzzles.js)
--------------------
Open puzzles.js in a plain text editor (Notepad, TextEdit in plain text mode,
VS Code, or the Text app on a Chromebook). NOT Word or Google Docs: they break it.
index.html and the projector page both read puzzles.js, so save it, refresh, and
both pages update. You never edit the .html files.

What's where in puzzles.js, top to bottom:
  title, subtitle, kicker   the name of the game and the small tag above it
  siteUrl                   the address shown on the projector (the attendance app)
  checkinCode               the attendance app's code, shown on the projector
  timeLimitMinutes   20     countdown (groups can keep going after 0:00)
  cooldownSeconds    15     a wrong answer locks that keypad this long (stops guessing)
  hintPenaltySeconds  0     extra seconds per hint, if hints should cost something
  intro                     opening story, phone contact name (phoneName), Brandon's texts, rules
  rooms                     one block per room (see below)
  door                      the Front Doors, the final lock (same fields as a room)
  finish                    the YOU FINISHED! screen, including how to screenshot
  wrongMessages             funny lines shown after a wrong answer
  projector                 the text on the projector page
  screenText                every button, label and small message
Leave gameId alone: the hidden answers depend on it.

Each room has:
  name, icon     shown on the map (icon is any emoji)
  story          what Brandon tries in that room (the funny part)
  problem        the math problem
  answerLabel    what kind of answer to type (e.g. "Number of pages")
  answer         the correct answer, in quotes: answer: "16"
                 more than one form allowed: answer: ["3/4", "0.75"]
                 (spaces and capitals don't matter; 16, 16.0 and 016 all count)
  make           (instead of answer) picks each group's own numbers. It returns
                 them by name plus "answer", and {name} anywhere in the room's
                 text becomes that group's number. All four rooms use it now.
  hints          each unlocks "after" that many minutes in the room (now 3, 6, 9)
  solvedText     Brandon's text once they solve it
  clue           what they collect for the Front Doors (a digit, or several like "27")
  clueText       how the clue is described

Rules so nothing breaks:
  - Text goes between backticks `like this`. Basic HTML works inside:
    <b>bold</b>, <i>italic</i>, x<sup>2</sup>, a<sub>1</sub>, <br> for a new line.
  - Don't type a backtick or ${ inside text. A plain $5 is fine.
  - Every item ends with a comma. A missing comma is the #1 cause of errors.
  - In screenText, words in {curly braces} get filled in by the game. Keep them.
  - Never write answers in a // comment. Students can read comments.
If something breaks, the page says "puzzles.js has a problem" and gives a line
number. Fix that line (or the one before it) and refresh.


ADDING ROOMS / CHANGING THE EXIT CODE
-------------------------------------
1. Copy one whole room block (from { to },) and paste it at "WANT MORE ROOMS?".
2. Give it a new id (letters and numbers only, different from every other room).
3. Fill in its story, problem, answer, hints, texts and clue.
4. Update the Front Doors:
   - problem: list the rooms in the order the code should be typed
   - answer:  every clue stuck together in that order (e.g. clues 3, 1, 4, 1, 5 -> "31415")
The map, clue list and room count all adjust on their own.


HIDING THE ANSWERS (do this before every upload)
------------------------------------------------
Only the Front Doors has a fixed answer now; the four rooms work out each group's
answer themselves (make), so there's nothing to hide in them.
Hidden answers look like answer: "h:1abe2197d0ab09". The game still accepts the
real answer, but nobody can read it from the page source.
1. Write or change answers as plain text (type right over the h: codes).
2. Open tools/hide-answers.html in a browser. The top box shows which answers
   are still visible.
3. Click "Choose file" and pick your puzzles.js.
4. Save the answer key it shows somewhere private. Hidden answers can't be
   turned back into plain ones.
5. Click "Download puzzles.js" and replace the old puzzles.js with it (same name,
   same place; rename it if your computer adds "(1)"). Refresh the tool page:
   everything should say Hidden ✓.
Test mode also warns you at the top if any answers are still visible.


TESTING
-------
Open index.html?test (or mc.uhsmathclub.org/cheese/?test). Test mode:
  - adds a "Skip (test mode)" button to every room
  - saves separately, so it never touches a real game
  - marks the finish screen TEST so it doesn't count
  - warns if any answers aren't hidden yet
Then do one real run without ?test: try a wrong answer (keypad locks), wait for a
hint, refresh mid-game (progress stays), and finish.


BEFORE FLEX CHECKLIST
---------------------
[ ] Real problems, answers, hints and clues are in puzzles.js
[ ] Front Doors problem and answer match the clues
[ ] Answers hidden (tools/hide-answers.html says all Hidden ✓)
[ ] Tested with ?test and once for real
[ ] Uploaded; mc.uhsmathclub.org/cheese opens on school wifi
[ ] Dashboard!B1 in the attendance sheet says CHEZ, and C1 links to this page
[ ] Projector page link ready for Mrs. Gastelum


DURING FLEX
-----------
- Mrs. Gastelum opens mc.uhsmathclub.org/cheese/projector on the board and can
  leave. It runs itself with no volunteers.
- Groups of 2 or 3 (not enforced), one Chromebook per group. They check in, type a
  group name and everyone's names, then press Start.
- Progress is saved on each Chromebook, so a refresh or closed tab is fine.
- There's no reset button. If a Chromebook really has to start over, an
  organizer adds #reset to the end of the address and types RESET.


CHECKING SUBMISSIONS
--------------------
Each finish screen shows the group name and members at the top, then the time,
hints used, wrong guesses, finish time, and a 6-character code. Groups enter
the time and code in the attendance app. The code just makes a made-up time
harder; nobody needs to check it. Fastest time wins, if you want a winner.


TROUBLESHOOTING
---------------
"puzzles.js has a problem"      Missing comma or backtick. Fix the line it names.
A right answer isn't accepted   It was probably hidden before you changed it. Type
                                the plain answer again and re-run hide-answers.
Front Doors won't open          The door answer must be the clues in order. If you
                                changed a clue, type the new code as a plain answer
                                over the door's h: code and re-run hide-answers.
Changes don't show up           Refresh. If it's online, make sure the new
                                puzzles.js was uploaded.
Group lost its progress         They switched Chromebooks. Progress only
                                lives on the Chromebook they started on.
Time hit 0:00                   Groups can keep going; the timer shows overtime.
A room's numbers look odd       Each group's numbers are picked at Start and kept
                                until #reset, so two groups seeing different
                                numbers is expected.
