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
  subtitle: `Math Madness FLEX · 12/11/26`, // EDIT (optional)
  kicker: `Cheese Escape Room`,      // small red tag above the title (start screen + projector)

  // Where students go. Shown on the projector page (/cheese/projector).
  siteUrl: `mc.uhsmathclub.org/cheese`,                         // EDIT

  timeLimitMinutes: 20,   // countdown shown at the top (students can keep going after it hits 0)
  cooldownSeconds: 15,    // after a wrong answer, that keypad locks for this many seconds (stops guessing)
  hintPenaltySeconds: 0,  // extra seconds added to a group's time for each hint they reveal (0 = no penalty)

  // ---------------------------------------------------------------
  // Intro (start screen)
  // ---------------------------------------------------------------
  intro: {
    // EDIT: the opening story
    story: `It's 11:58 PM. Brandon C. fell asleep in a booth after his third slice of cheesecake.
            When he woke up, the lights were off, the staff were gone, and every single door
            was locked. The morning crew arrives in <b>20 minutes</b>, and Brandon would really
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
      `One device per group. Pick a group name and type everyone's names.`,
      `Solve the rooms in <b>any order</b>. Each one gives you a clue.`,
      `Use the clues to open the front doors and get Brandon C. out.`,
      `Stuck? Hints unlock on their own after a few minutes in a room.`,
      `A wrong answer locks that keypad for a bit, so don't spam guesses >:(.`,
      `When you finish, screenshot the "YOU FINISHED!" screen (<b>Ctrl + Show windows</b>, Show windows is the key above 5) and submit it on Google Classroom.`,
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
      story: `Brandon's first plan: the back door in the kitchen. It doesn't budge... It's chained to the giant oven, and the oven's screen is flashing <b>ENTER TONIGHT'S BATCH COUNT</b>. A crumpled order ticket is stuck to the counter.`,
      // EDIT: problem
      problem: `The order ticket says tonight's batch used exactly <b>50 cups</b> of cream cheese.
                Each original cheesecake uses 4 cups, and each chocolate cheesecake uses 3 cups.
                The chef baked at least one of each kind.<br><br>
                How many different combinations (number of originals, number of chocolates)
                could the chef have baked?`,
      answerLabel: `Number of combinations`,
      answer: "h:1abe2197d0ab09",                                        // EDIT
      hints: [                                            // EDIT
        { after: 3, text: `Write it as an equation: 4a + 3b = 50, where a and b are both at least 1.` },
        { after: 6, text: `50 − 3b has to be divisible by 4. Try b = 2: then a = 11. Which other values of b work?` },
        { after: 9, text: `b can be 2, 6, 10 or 14. So, how many combos?` },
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
      problem: `A sign on the keypad says: <i>"Enter the GREATEST number of pieces you can cut a
                cheesecake into using 5 straight cuts."</i><br><br>
                Every cut is a straight line that goes all the way across the top of the cake, and
                you can't move the pieces between cuts. What's the most pieces Brandon can get?`,
      answerLabel: `Number of pieces`,
      answer: "h:ba3d66580d641",
      hints: [
        { after: 3, text: `Start small: 1 cut makes 2 pieces, 2 cuts make 4, and 3 cuts can make 7.` },
        { after: 6, text: `Each new cut can cross every earlier cut once. The 4th cut adds 4 new pieces, and the 5th adds 5.` },
        { after: 9, text: `1 + (1 + 2 + 3 + 4 + 5) = ?` },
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
      problem: `The menu's pages are numbered 1, 2, 3, … all the way to the last page. Printing all of
                the page numbers used <b>270 digits</b> in total. (For example, page 12 uses 2 digits.)<br><br>
                How many pages does the menu have?`,
      answerLabel: `Number of pages`,
      answer: "h:711c75073adc9",
      hints: [
        { after: 3, text: `Pages 1–9 use 9 digits.` },
        { after: 6, text: `Pages 10–99 use 90 × 2 = 180 digits. Every page after that uses 3 digits.` },
        { after: 9, text: `(270 − 189) ÷ 3 = 27 pages after page 99. Add them!` },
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
              <i>"Arrange the last slices nicely and the door will open."</i> Brandon is very
              tempted to just eat the evidence instead.`,
      problem: `There are 3 identical strawberry slices and 2 identical chocolate slices to line up in
                a single row. The lock only accepts arrangements where the two chocolate slices are
                <b>not</b> next to each other.<br><br>
                How many different arrangements work?`,
      answerLabel: `Number of arrangements`,
      answer: "h:29b0512e8d3cb",
      hints: [
        { after: 3, text: `Line up the 3 strawberry slices first: _ S _ S _ S _` },
        { after: 6, text: `There are 4 gaps. How many ways can you put the 2 chocolate slices into 2 different gaps?` },
        { after: 9, text: `In other words, from 4 gaps, choose 2 of them.` },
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
    solvedText: `YES LET'S GO I'M OUT!!! the morning crew just pulled into the parking lot. tysm, that would've been awkward`,
  },

  // ---------------------------------------------------------------
  // Finish screen (this is what groups screenshot)
  // ---------------------------------------------------------------
  finish: {
    heading: `YOU FINISHED!`,
    text: `Brandon escaped the Cheesecake Factory with seconds to spare. The morning crew suspects nothing.`,
    submitText: `Take a screenshot of this whole screen, paste it into a Google Doc, and submit the Doc on Google Classroom.`,
    screenshotHow: `To screenshot: press <b>Ctrl + Show windows</b> (□||). It's the key above 5 on your keyboard.`,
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
    goTo: `Go to`,
    steps: [
      `Get into your group. <b>One device per group.</b>`,
      `Type your group name and everyone's names, then press Start.`,
      `Solve the rooms, collect the clues, and get Brandon C. out.`,
      `Screenshot the <b>"YOU FINISHED!"</b> screen (<b>Ctrl + Show windows</b>, the key above 5) and submit it on Google Classroom.`,
    ],
    startButton: `Start the class timer`,
    timesUp: `Time's up! Finish your room.`,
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
    groupNamePlaceholder: `e.g. The Graham Crackers`,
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
    overtimeBanner: `The morning crew is pulling in! Time's up, but keep going: Brandon still needs out.`,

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

    // Reset (bottom of the page)
    resetLink: `Next group on this device? Reset`,
    resetTitle: `Reset this device?`,
    resetText: `This erases {group}'s progress on this device so a new group can start. If you just finished, take your screenshot first!`,
    resetThisGroup: `this group`,
    resetConfirm: `Type <b>RESET</b> to confirm`,
    resetButton: `Reset`,
    resetCancel: `Cancel`,
  },
};
