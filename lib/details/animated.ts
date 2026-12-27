import type { Details } from "./types";

export const DETAILS: Record<string, Details> = {
  "key-reveal": {
    avoid: [
      { text: "For a value that is no secret, such as an ID or a link.", use: "copy-button" },
      { text: "For a password someone types. Use an input with a show button.", use: "input-group" },
      { text: "For a list of many keys. Show their names and last letters in a table and open one at a time.", use: "table" },
    ],
    examples: [
      { id: "ReadOnlyKey", title: "Only show and copy", text: "Without onRoll there is no New key button. It hides again after five seconds." },
      { id: "RollFails", title: "A new key that fails", text: "onRoll answers { error }, the old key stays and the reason shows under the buttons." },
    ],
    keyboard: [
      ["Tab", "Moves through show, New key and Copy."],
      ["Enter / Space", "Presses the button. New key asks once more, and a second press within four seconds makes it."],
    ],
    a11y: [
      "The tiles are left out for screen readers. Once the key is shown on purpose, all of it is read out through a status line.",
      "The tiles under a pointer are for the eye only. Show does the same for everyone.",
      "The show button says what it will do next, Show the key or Hide the key.",
      "While the key is hidden its letters are not on the page, apart from the last four.",
    ],
    motion: [
      "Each tile turns over in 300ms. Showing the key spreads from one corner, and tiles the pointer has left fall back in 520ms, so it leaves a trail.",
      "Copying sends a small wave of blue outlines over the tiles.",
      "A new key runs through random letters until it is there, then settles from the first tile to the last.",
      "Under reduced motion the tiles change at once, with no wave and no random letters.",
    ],
    responsive: [
      "Eight tiles in a row at every width, up to 360px wide. A longer key gets more rows.",
      "On a phone a touch turns the tiles under the finger, and the page still scrolls up and down.",
    ],
    ai: [
      "Never put a real secret in the code. Load it from your server for the person who may see it.",
      "Hand the answer of onRoll back as secret. Otherwise the old key shows again.",
      "Stop the old key on your server in onRoll, because the button says that it stops.",
      "Do not add a second copy button beside it.",
    ],
    related: ["copy-button", "input-group", "code-block", "button", "card"],
  },

  "setup-steps": {
    avoid: [
      { text: "For steps of one form or a checkout, where the page changes with each step.", use: "stepper" },
      { text: "For a record of what already happened.", use: "timeline" },
      { text: "For one share of a whole with no steps.", use: "progress" },
    ],
    examples: [
      { id: "StepsFromServer", title: "Kept by your app", text: "done comes from your own state, so a reload shows the same steps." },
      { id: "StepFails", title: "A step that fails", text: "onDo answers { error }, the ball stays where it is and the reason shows under the button." },
    ],
    keyboard: [
      ["Tab", "Moves through Previous step, Next step and the button of the step."],
      ["Enter / Space", "Presses the button. After the last step the focus goes to the closing words."],
    ],
    a11y: [
      "The stairs and the ball are left out for screen readers. The title, the text and the count say the same in words.",
      "The count, such as 2 of 5 done, is a status line, so it is read out when a step is done.",
      "Everything a click on a stair does, the two arrow buttons do as well.",
      "A button that can't be used now keeps the focus and says that it is off.",
    ],
    motion: [
      "The ball hops from stair to stair, and the stair gives a little under it. A long way takes quicker hops.",
      "Stairs dip under the mouse, and the ball jumps on the spot when it is pressed.",
      "When every step is done, the stairs become one level floor and the ball lands in the middle.",
      "Under reduced motion the ball and the stairs are at their new place at once.",
    ],
    responsive: [
      "It fills its container up to 360px. The stairs share the width, so three to six steps fit a phone.",
      "The buttons are large enough for a thumb.",
    ],
    ai: [
      "Do the real work in onDo and answer { error } when it fails. A step counts as done only when onDo ends well.",
      "If a step opens a page of its own, go there in onDo and control done from your server.",
      "Give each step a stable id. The ids are what done holds.",
      "Take the card away in onClose, and remember that on your server.",
    ],
    related: ["stepper", "progress", "timeline", "card", "empty-state"],
  },

  "upload-tray": {
    avoid: [
      { text: "For files that go with a form when it is sent.", use: "file-upload" },
      { text: "For files in a chat message.", use: "composer" },
      { text: "For a folder with hundreds of files to sort and search.", use: "data-table" },
    ],
    examples: [
      { id: "PicturesOnly", title: "Pictures only", text: "accept and maxSize leave out other files and say why, also on a drop." },
      { id: "FirstTryFails", title: "Try again", text: "Each file fails once. Its page stands out in red until it is tried again." },
    ],
    keyboard: [
      ["Tab", "Moves to Add files, then through the buttons of each file."],
      ["Enter / Space", "Opens the file chooser, or presses the button of the file."],
    ],
    a11y: [
      "The folder is left out for screen readers. The list under it has every file with its progress and its buttons.",
      "How many files have arrived is a status line. The percent of each file is not read out, because it changes all the time.",
      "Each button has the name of its file, such as Remove report.pdf.",
      "When a file is taken away, the focus moves to the button of the file beside it, or to Add files.",
    ],
    motion: [
      "A page drops in from above, its lines fill as the file uploads, and it slides down into the folder once it is there.",
      "A page that failed stands out in red. One that is taken away leaves upwards.",
      "The front of the folder leans open while files upload or are held over it.",
      "Under reduced motion the pages are at their new place at once.",
    ],
    responsive: [
      "It fills its container up to 360px. The list scrolls once it is longer than about four files.",
      "On a phone there is no drag and drop. A tap on the folder or on Add files opens the file chooser.",
    ],
    ai: [
      "Pass signal on to fetch or call abort on your request, or Stop only hides the file.",
      "When an app hides the page during an upload, signal stops it, and the file is sent again from the start when the page comes back.",
      "fetch gives no progress of an upload. Use XMLHttpRequest or the client of your storage for onProgress, or leave it out.",
      "Check the size and the type again on your server.",
      "Without onRemove a file that has arrived can't be taken away. Pass it only if your server can delete the file.",
    ],
    related: ["file-upload", "progress", "composer", "button", "card"],
  },
};
