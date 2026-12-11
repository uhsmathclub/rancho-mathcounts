/* =====================================================================
   puzzles.js — THE ONLY FILE YOU NEED TO EDIT
   ---------------------------------------------------------------------
   EVERY bit of text students see lives here: the story, problems,
   answers, hints, clues, buttons, labels, the finish screen, and the
   projector page. index.html and projector/index.html both read this file,
   so save it and refresh, and they update on their own.
   Look for lines marked  EDIT  . The buttons and labels are at the
   bottom, in "screenText".

   Quick rules so nothing breaks:
   - Text goes inside backticks `like this`. You can use basic HTML inside
     them: <b>bold</b>, <i>italic</i>, x<sup>2</sup>, a<sub>1</sub>, <br>.
   - Don't type ${ inside text (a dollar sign right before a curly brace).
     A plain $5 is fine.
   - Every item in a list ends with a comma. A missing comma is the #1
     reason the page shows "puzzles.js has a problem".
   - Answers: type the plain answer, like answer: "16". To accept more
     than one form, use a list: answer: ["3/4", "0.75"].
     Spaces and capitals are ignored, and 16, 16.0 and 016 all count.
   - The answers below are HIDDEN (the "h:..." codes) so students can't
     read them from the page source. To change one, just type the new
     plain answer over the code. Before uploading, run
     tools/hide-answers.html to hide any plain answers again.
     Never write the answers in a comment here: students can read comments.
   - Rooms with make() work out their own answer for each group, so they
     have no answer line and nothing to hide. Only the front doors do.
   - To test quickly, open index.html?test in your browser. Test mode adds
     a "Skip (test mode)" button to every room. Screenshots from test
     mode are marked TEST and don't count.
   ===================================================================== */

window.ESCAPE_CONFIG = {

  // ---------------------------------------------------------------
  // Game settings
  // ---------------------------------------------------------------

  // LEAVE THIS ALONE. Hidden answers are scrambled using it, so changing it
  // breaks every hidden answer (you'd have to retype them all as plain
  // answers and hide them again).
  gameId: "cheesecake-factory-2026",

  title: `Escape the Cheesecake Factory`,                      // EDIT (optional)
  subtitle: `FLEX Time [12/11/26]`, // EDIT (optional)
  kicker: `Rancho MATHCOUNTS`,      // small red tag above the title (start screen + projector)

  // Where students go. Shown on the projector page (/cheese/projector).
  // They first go to the attendance app at the hello page, when they're then redirected to the cheese page.
  siteUrl: `mc.uhsmathclub.org/hello`,                         // EDIT
  // The day code for the attendance app, shown big on the projector.
  // Type the same code into Dashboard!B1 in the spreadsheet.
  checkinCode: `CHEZ`,                                          // EDIT

  timeLimitMinutes: 20,   // countdown shown at the top (students can keep going after it hits 0)
  cooldownSeconds: 15,    // after a wrong answer, that keypad locks for this many seconds (stops guessing)
  hintPenaltySeconds: 0,  // extra seconds added to a group's time for each hint they reveal (0 = no penalty)

  // ---------------------------------------------------------------
  // Intro (start screen)
  // ---------------------------------------------------------------
  intro: {
    // EDIT: the opening story
    story: `It's 11:58 PM. Brandon C. fell asleep after his third slice of cheesecake.
            When he woke up, the lights were off, everyone was gone, and all the doors
            were locked. The morning crew arrives in <b>20 minutes</b>, and Brandon would really
            rather not explain...`,

    // EDIT: the contact name at the top of Brandon's texts
    phoneName: `Brandon C.`,

    // EDIT: texts from Brandon's phone (shown on the start screen and the map)
    texts: [
      `um funny story`,
      `i lowkey fell asleep and i got locked in the cheesecake factory`,
      `yo, who designed this place? everything has a lock with a math puzzle`,
      `oh no my phone's on 5% battery! come help quick!`,
    ],

    // Shown under the story on the start screen. Keep it short.
    rules: [
      `Groups of 2 or 3, one device per group. Pick a group name and type everyone's names.`,
      `Every group gets different numbers, so copying another group's answers won't work :)`,
      `Use the clues to open the front doors and get Brandon C. out.`,
      `When you finish, enter your time in the attendance app!`,
    ],
  },

  // ---------------------------------------------------------------
  // Rooms (solved in any order)
  // ---------------------------------------------------------------
  // For each room:
  //   id          short code, letters only, all different (used behind the scenes)
  //   name        shown on the map
  //   icon        any emoji (or leave as "")
  //   story       what Brandon tries in this room (the funny part)
  //   problem     the math problem that opens the lock
  //   answerLabel small label next to the answer box (say what units/format you want)
  //   answer      the answer (see the rules at the top of this file)
  //   make        (optional) picks this group's own numbers instead of a fixed answer.
  //               It returns the numbers by name, plus "answer"; each {name} in the
  //               room's text is replaced by that number. All four rooms below use it.
  //   hints       each hint unlocks "after" this many minutes since the group first opened the room
  //   solvedText  Brandon's text once the room is solved
  //   clue        what the group collects for the front doors (here: one digit of the exit code)
  //   clueText    how the clue is described when they find it
  //   image       (optional) a picture in this folder, like "images/kitchen.png"
  rooms: [

    // ---------- ROOM 1 ----------
    {
      id: "kitchen",
      name: `The Kitchen`,
      icon: "🍳",
      // EDIT: story
      story: `Brandon's first plan: the back door in the kitchen. It doesn't budge... It's chained to the giant oven, and the oven's screen is flashing <b>HOW MANY CHEESECAKES DID U MAKE YESTERDAY???</b>. A crumpled ticket is stuck to the counter.`,
      // EDIT: problem
      // Every group gets its own number of cups (200 to 300), so copying another
      // group's answer doesn't work. make() runs once when a group presses Start;
      // anything it returns fills in the {words in braces} in this room's text,
      // and "answer" is what the lock accepts. No hidden answer needed.
      make: function (random) {
        var cups = random(200, 300), bs = [];
        for (var b = 1; 3 * b < cups; b++) if ((cups - 3 * b) % 4 === 0) bs.push(b);
        return {
          cups: cups,
          b1: bs[0], a1: (cups - 3 * bs[0]) / 4, b2: bs[1], b3: bs[2], bLast: bs[bs.length - 1],
          answer: bs.length,
        };
      },
      problem: `The ticket says they used exactly <b>{cups} cups</b> of cream cheese.
                Each original cheesecake uses 4 cups, and each chocolate cheesecake uses 3 cups.
                The chef baked at least one of each kind.<br><br>
                How many different combinations (number of originals, number of chocolates)
                could the chef have baked?`,
      answerLabel: `Number of combinations`,
      hints: [                                            // EDIT
        { after: 3, text: `Write it as an equation: 4a + 3b = {cups}, where a and b are both at least 1.` },
        { after: 6, text: `{cups} − 3b has to be divisible by 4. Try b = {b1}: then a = {a1}. Which other values of b work?` },
        { after: 9, text: `b can be {b1}, {b2}, {b3}, … all the way up to {bLast}, going up by 4 each time. So, how many combos?` },
      ],
      solvedText: `the oven beeped and the chain fell off!! the back door just leads to the dumpsters, which are ALSO locked (and smells awful). but a sticky note fell out of the oven`,
      clue: "3",                                          // EDIT
      clueText: `A sticky note from the oven with a big <b>3</b> on it.`,
    },

    // ---------- ROOM 2 ----------
    {
      id: "fridge",
      name: `The Walk-In Fridge`,
      icon: "🧊",
      story: `Plan B: walk-in fridges have emergency exits, right? Brandon steps inside. The door
              somehow swings shut behind him! It's 34°F, he's wearing a t-shirt, and the keypad on the inside
              wants a number. On the shelf: one enormous cheesecake and a cake knife.`,
      // 10 to 20 cuts, different for every group.
      make: function (random) {
        var cuts = random(10, 20);
        return { cuts: cuts, answer: 1 + cuts * (cuts + 1) / 2 };
      },
      problem: `A sign on the keypad says: <i>"Enter the GREATEST number of pieces you can cut a
                cheesecake into using {cuts} straight cuts."</i><br><br>
                Every cut is a straight line that goes all the way across the top of the cake, and
                you can't move the pieces between cuts. What's the most pieces Brandon can get?`,
      answerLabel: `Number of pieces`,
      hints: [
        { after: 3, text: `Well we can just try a couple small cases. There are a bunch of circles in the walk-in fridge. 1 cut makes 2 pieces, 2 cuts make 4, and 3 cuts can make 7.` },
        { after: 6, text: `Each new cut can cross every earlier cut once. So the 4th cut adds 4 new pieces, the 5th adds 5, and so on.` },
        { after: 9, text: `1 + (1 + 2 + 3 + ⋯ + {cuts}) = ?` },
      ],
      solvedText: `FRIDGE DOOR IS OPEN. i can feel my toes again. there was a sticky note stuck to the thermostat`,
      clue: "1",
      clueText: `A frosty sticky note from the thermostat with a <b>1</b> on it.`,
    },

    // ---------- ROOM 3 ----------
    {
      id: "dining",
      name: `The Dining Room`,
      icon: "🍽️",
      story: `Brandon tries to climb out a dining room window. It doesn't open. (It's painted on.)
              On the host stand sits a menu thicker than his calculus textbook, with a note taped
              to it: <i>"Door code = number of pages in this menu."</i>`,
      // 150 to 999 pages, different for every group. Every page past 99 uses
      // 3 digits, so the digit count is always a multiple of 3.
      make: function (random) {
        var pages = random(150, 999);
        return { pages: pages, digits: 189 + 3 * (pages - 99), answer: pages };
      },
      problem: `The menu's pages are numbered 1, 2, 3, … all the way to the last page. Printing all of
                the page numbers used <b>{digits} digits</b> in total. (For example, page 12 uses 2 digits.)<br><br>
                How many pages does the menu have?`,
      answerLabel: `Number of pages`,
      hints: [
        { after: 3, text: `Pages 1–9 use 9 digits.` },
        { after: 6, text: `Pages 10–99 use 90 × 2 = 180 digits. Every page after that uses 3 digits.` },
        { after: 9, text: `So ({digits} − 189) ÷ 3 pages come after page 99. Add them!` },
      ],
      solvedText: `found the page count AND a free bread basket. yum yum! a sticky note fell out of the menu too`,
      clue: "8",
      clueText: `A sticky note tucked in the menu with an <b>8</b> on it.`,
    },

    // ---------- ROOM 4 ----------
    {
      id: "bakery",
      name: `The Bakery Case`,
      icon: "🍰",
      story: `The bakery display case controls the lock on the side door. A sign says
              <i>"Arrange the leftover slices nicely and the door will open."</i> There are a LOT of
              leftovers (slow night). Brandon is very tempted to just eat the evidence instead.`,
      // 100 to 200 strawberry slices (always 2 chocolate), different for every group.
      // All arrangements minus the ones where the chocolates touch:
      // (N + 2 choose 2) − (N + 1).
      make: function (random) {
        var n = random(100, 200);
        return { strawberry: n, spots: n + 2, touching: n + 1, answer: (n + 2) * (n + 1) / 2 - (n + 1) };
      },
      problem: `There are {strawberry} identical strawberry slices and 2 identical chocolate slices to line up in
                a single row. The lock only accepts arrangements where the two chocolate slices are
                <b>not</b> next to each other.<br><br>
                How many different arrangements work?`,
      answerLabel: `Number of arrangements`,
      hints: [
        { after: 3, text: `Forget the rule for a sec. There are {spots} spots in the row, and you just pick 2 of them for the chocolate slices.` },
        { after: 6, text: `Now count the bad ones, where the two chocolate slices touch. Glue them into one big slice. How many places can it go?` },
        { after: 9, text: `({spots} choose 2) − {touching} = ?` },
      ],
      solvedText: `display case clicked open. found a sticky note on the tray. no, i didn't eat a slice, hehe`,
      clue: "0",
      clueText: `A sticky note on the cheesecake tray with a <b>0</b> on it.`,
    },

    // ---------- WANT MORE ROOMS? ----------
    // Copy one whole room (from { to },) and paste it here. Give it a new id
    // (letters/numbers only, no repeats). Add as many rooms as you want.
    // A clue can be more than one digit, like "27".
    // Then update the front doors below: the order in the problem text, and
    // the answer = every clue stuck together in that order.

  ],

  // ---------------------------------------------------------------
  // The final lock (opens after every room above is solved)
  // ---------------------------------------------------------------
  door: {
    id: "door",
    name: `The Front Doors`,
    icon: "🚪",
    story: `Brandon reaches the front doors. Freedom is RIGHT THERE. He can see the parking lot.
            The keypad has a row of blanks, and he's been collecting sticky notes all night.`,
    problem: `The keypad says: <i>"Enter your clues in this order: Kitchen, Fridge, Dining Room,
              Bakery."</i>`,
    answerLabel: `Exit code`,
    answer: "h:1e7c22b431ba55",                                       // EDIT if you change the clues
    hints: [
      { after: 2, text: `Read the clues listed above, in the order the keypad asks for! Your answer should be a 4-digit number.` },
      { after: 4, text: `This number is divisible by 5 and 6, but not 7.` },
    ],
    solvedText: `YES LET'S GO I'M OUT!!! the morning crew just pulled into the parking lot. tysm, that would've been awkward... at the pizza party next week on 12/15, I'll slide your group some cheese treats`,
  },

  // ---------------------------------------------------------------
  // Finish screen (this is what groups screenshot)
  // ---------------------------------------------------------------
  finish: {
    heading: `YOU FINISHED!`,
    text: `Brandon escaped the Cheesecake Factory :))) No one suspects anything.`,
    submitText: `Go back to the attendance app (<a href="https://mc.uhsmathclub.org/hello/" target="_blank">mc.uhsmathclub.org/hello/</a>) and enter your time and code.`,
    screenshotHow: `Remember to stay quiet afterward! Be respectful of other teams :)`,
  },

  // Random messages shown after a wrong answer.
  wrongMessages: [
    `The keypad buzzes. Brandon sighs dramatically.`,
    `Nope. Somewhere in the dark, a rat is judging you.`,
    `Wrong code! Brandon hears footsteps… nevermind, that's just the ice machine.`,
    `The lock doesn't budge. Brandon considers just moving in here now.`,
    `Not quite. Brandon's phone is at 3% battery. No pressure.`,
  ],

  // ---------------------------------------------------------------
  // Projector page (/cheese/projector, for the board)
  // The title, kicker, site URL and time limit come from the top of this file.
  // ---------------------------------------------------------------
  projector: {
    goTo: `Check in at`,
    codeLabel: `Code`,
    steps: [
      `Get in groups of 2 or 3. <b>One device per group.</b>`,
      `Check in with the code above. It'll send you to the escape room.`,
      `Solve the clues and let Brandon C. out.`,
      `Go back to the attendance app and enter your time and code.`,
    ],
  },

  // ---------------------------------------------------------------
  // Buttons, labels and little messages (EDIT any of these)
  // Words in {curly braces} get filled in by the game. Keep them as-is,
  // but you can move them around in the sentence.
  // ---------------------------------------------------------------
  screenText: {
    // Top bar (while playing)
    roomsSolved: `Rooms solved: {solved}/{total}`,
    timeLeft: `Time left {time}`,
    overtime: `Overtime +{time}`,

    // Start screen
    storyLabel: `The situation`,
    rulesLabel: `How it works`,
    groupNameLabel: `Group name`,
    groupNamePlaceholder: ``,
    membersLabel: `Everyone in your group (one name per line)`,
    membersPlaceholder: `First and last names`,
    startButton: `Start the clock and help Brandon C.`,
    needGroupName: `Please type a group name.`,
    needMembers: `Please type everyone's names so you get credit.`,

    // Map
    mapTitle: `Brandon's floor plan`,
    mapSubtitle: `Pick any room. Solve all {total} to unlock the front doors.`,
    statusNotStarted: `Not started`,
    statusInProgress: `In progress`,
    statusSolved: `Solved · Clue: <b>{clue}</b>`,
    doorLockedOne: `Locked · solve 1 more room`,
    doorLockedMany: `Locked · solve {left} more rooms`,
    doorUnlocked: `Unlocked! Enter the exit code`,
    cluesLabel: `Clues collected`,
    overtimeBanner: `The morning crew is arriving! Time's up, but keep going: Brandon still needs out.`,

    // Inside a room
    backToMap: `← Back to the map`,
    roomStoryLabel: `What Brandon finds`,
    lockLabel: `The lock`,
    answerLabel: `Your answer`,          // used when a room has no answerLabel
    answerPlaceholder: `Type your answer`,
    tryButton: `Try it`,
    cooldown: `Keypad locked for {seconds}s…`,
    unlocked: `✓ Unlocked!`,
    clueFoundLabel: `Clue found`,
    nextToMap: `Back to the map →`,
    nextToDoor: `Go to the front doors →`,

    // Front doors
    doorNotReady: `The front doors are locked tight. Brandon needs every clue first. Rooms left:`,
    stickyNotesLabel: `Brandon's sticky notes`,

    // Hints
    hintsLabel: `Hints`,
    hintShown: `<b>Hint {n}:</b> {text}`,
    hintReveal: `Reveal hint {n}`,
    hintPenalty: ` (+{seconds}s to your time)`,
    hintLocked: `Hint {n} unlocks in {time}`,
    hintWaiting: `Hint {n} is ready. Reveal hint {prev} first.`,

    // Finish screen table
    tableGroup: `Group`,
    tableMembers: `Members`,
    tableTime: `Time`,
    tableHints: `Hints used`,
    tablePenalty: ` (+{seconds}s included)`,
    tableWrong: `Wrong guesses`,
    tableFinished: `Finished`,
    tableCode: `Code`,
    lastStep: `Last step:`,

    // Reset. There's no button for it on the page anymore; an organizer can
    // still open the game with #reset at the end of the address.
    resetTitle: `Reset this device?`,
    resetText: `This erases {group}'s progress on this device so a new group can start. If you just finished, take your screenshot first!`,
    resetThisGroup: `this group`,
    resetConfirm: `Type <b>RESET</b> to confirm`,
    resetButton: `Reset`,
    resetCancel: `Cancel`,
  },
};
