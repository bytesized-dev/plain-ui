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

  "photo-viewer": {
    avoid: [
      { text: "For many photos that someone scrolls through one by one.", use: "carousel" },
      { text: "For a single picture with text beside it.", use: "card" },
    ],
    examples: [
      { id: "ThreePhotos", title: "Three photos", text: "One row, with no names on the photos." },
      { id: "OtherWords", title: "Other words", text: "labels changes what is read out." },
    ],
    keyboard: [
      ["Tab", "Moves through the photos."],
      ["Enter / Space", "Opens the photo."],
      ["← / →", "Goes to the photo before or after."],
      ["Escape", "Closes it. The focus goes back to that photo on the wall."],
    ],
    a11y: [
      "The open photo is a dialog with the alt text as its name.",
      "The wall can't be reached while a photo is open.",
      "The dots say which photo it is, such as 2 of 6.",
    ],
    motion: [
      "The small photo itself grows, and the others step back.",
      "A photo follows the hand sideways and down, and keeps the speed of a throw.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "It fills its container up to 340px.",
      "On a phone it goes by touch: sideways for the next, down to close.",
    ],
    ai: [
      "Give every photo a real alt text.",
      "Hand over files of about 800px. The small ones on the wall use the same file.",
    ],
    related: ["carousel", "card", "dialog"],
  },

  "quiet-dial": {
    avoid: [
      { text: "For one time of day. Use an input for a time.", use: "input" },
      { text: "For other hours on every day of the week.", use: "table" },
    ],
    examples: [
      { id: "WholeHours", title: "Only whole hours", text: "step says how fine the times are." },
      { id: "SaveFails", title: "A save that fails", text: "onChange answers { error }, and the night turns back." },
    ],
    keyboard: [
      ["Tab", "Moves to the moon, then to the sun."],
      ["Arrow keys", "Move that end by one step."],
      ["Page Up / Page Down", "Move it by one hour."],
    ],
    a11y: [
      "Both ends are sliders that read out their time, such as 21:30.",
      "The length and both times are also there as text.",
    ],
    motion: [
      "The night and its stars turn with the hand.",
      "The end you hold grows a little and takes the accent.",
      "Nothing moves by itself.",
    ],
    responsive: [
      "It is round and fills its container up to 268px.",
      "Each end is large enough for a thumb.",
    ],
    ai: [
      "Save the time zone of the person with the times.",
      "The end can be before the start, because the night crosses midnight.",
    ],
    related: ["slider", "switch", "input"],
  },

  "swipe-row": {
    avoid: [
      { text: "For rows with more than two actions.", use: "dropdown-menu" },
      { text: "For many rows that someone sorts and selects.", use: "data-table" },
    ],
    examples: [
      { id: "OneMessage", title: "The last message", text: "When it is gone the box says that all is clear." },
      { id: "ActionFails", title: "An action that fails", text: "onAction answers { error }, and the message comes back." },
    ],
    keyboard: [
      ["Tab", "Moves through the two buttons of each message, then Undo."],
      ["Enter / Space", "Does it."],
    ],
    a11y: [
      "Each button says what it does and to which message.",
      "What was done is read out through a status line.",
      "Nothing needs a swipe.",
    ],
    motion: [
      "The row follows the finger. The sign behind it grows once letting go would do it.",
      "A quick flick counts as well.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "It fills its container up to 348px.",
      "The page still scrolls when the finger goes up or down.",
    ],
    ai: [
      "Do the real work in onAction and give onUndo a way back.",
      "Keep the two actions harmless. Nothing here should delete for good.",
    ],
    related: ["data-table", "toast", "dropdown-menu"],
  },

  "compare-photos": {
    avoid: [
      { text: "For photos that have nothing to do with each other.", use: "carousel" },
      { text: "For changes in text or code.", use: "diff-view" },
    ],
    examples: [
      { id: "OtherLabels", title: "Other words", text: "beforeLabel and afterLabel name the two sides." },
      { id: "StartsLow", title: "Mostly the second one", text: "defaultValue says where the edge starts." },
    ],
    keyboard: [
      ["Tab", "Moves to the edge."],
      ["← / →", "Move the edge."],
      ["Home / End", "Move it all the way."],
    ],
    a11y: [
      "The edge is a slider that reads out how much of the first picture shows.",
      "alt is read once, for both pictures.",
    ],
    motion: [
      "The edge bends with the speed of the hand and swings until it is straight.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "It fills its container up to 300px and keeps its shape.",
      "On a phone the page still scrolls when the finger goes up or down.",
    ],
    ai: [
      "Never use two photos that look edited to promise something that is not true.",
      "Export both at the same size.",
    ],
    related: ["slider", "diff-view", "carousel"],
  },

  "date-ribbon": {
    avoid: [
      { text: "For a single day.", use: "date-picker" },
      { text: "For dates that are far apart, such as a birthday.", use: "input" },
    ],
    examples: [
      { id: "NoPrice", title: "Without a price", text: "Leave out total and only the nights show." },
      { id: "OtherLanguage", title: "In another language", text: "locale writes the month and the days." },
    ],
    keyboard: [
      ["Tab", "Moves through the month buttons and one day."],
      ["Arrow keys", "Move to another day."],
      ["Enter / Space", "Begins the stay, and ends it on the second press."],
      ["Shift + Arrow keys", "Stretch the stay."],
    ],
    a11y: [
      "Each day is a button with its whole date as the name.",
      "The stay and the number of nights are read out.",
    ],
    motion: [
      "The ribbon springs from day to day, and a new week grows out of the edge it comes from.",
      "The number of nights follows the hand at once.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "It fills its container up to 340px, and a day is at least 40px high.",
      "On a phone the finger pulls the ribbon, so scroll the page beside it.",
    ],
    ai: [
      "Load the days that are taken from your server.",
      "The last day is the day of leaving, so nights is the difference between the two.",
    ],
    related: ["date-picker", "calendar", "input"],
  },

  "quick-add": {
    avoid: [
      { text: "For a form with several fields.", use: "dialog" },
      { text: "For actions on something that is already there.", use: "dropdown-menu" },
    ],
    examples: [
      { id: "TwoKinds", title: "Two kinds", text: "The menu is as high as what is in it." },
      { id: "AddFails", title: "A save that fails", text: "onAdd answers { error }. The form stays open with the words in it." },
    ],
    keyboard: [
      ["Enter / Space", "Opens the menu and picks a line."],
      ["↑ / ↓", "Move through the lines."],
      ["Enter", "In the form, saves. Shift + Enter makes a new line."],
      ["Escape", "Goes back to the menu, then closes it."],
    ],
    a11y: [
      "The focus goes from the button to the menu, to the field, and back to the button.",
      "What was added is read out.",
      "Parts that are not seen can't be reached.",
    ],
    motion: [
      "The button grows into the menu and the plus turns to close it.",
      "The line you picked moves up to be the head of the form.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "It is 304px wide at most and opens up and to the left. Put it at the bottom right.",
      "On a phone the keyboard opens with the form.",
    ],
    ai: [
      "Write a placeholder that shows a good example.",
      "Place it once on a page.",
    ],
    related: ["dropdown-menu", "dialog", "composer"],
  },

  "download-button": {
    avoid: [
      { text: "For a file that is there at once. Use a link.", use: "button" },
      { text: "For files that someone sends to you.", use: "upload-tray" },
    ],
    examples: [
      { id: "DownloadFails", title: "A download that fails", text: "It answers { error }, the water runs out and the reason shows." },
      { id: "OtherWords", title: "Other words", text: "labels changes the button." },
    ],
    keyboard: [
      ["Enter / Space", "Starts the download, and opens the file when it is there."],
      ["Tab", "Moves to Stop while it runs."],
    ],
    a11y: [
      "The start and the end are read out through a status line.",
      "While it runs the button keeps the focus and says that it is off.",
    ],
    motion: [
      "The surface of the water bends with the speed of the download.",
      "The button gives a little when the file has landed.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "It is 168px wide, and 272px while it runs.",
      "Long names are cut with dots.",
    ],
    ai: [
      "Read the size of the file from the server and never guess it.",
      "If the length of the answer is not known, do not use this button.",
    ],
    related: ["button", "progress", "upload-tray"],
  },

  "open-hours": {
    avoid: [
      { text: "For one stretch of time that crosses midnight.", use: "quiet-dial" },
      { text: "For days with a break in the middle.", use: "table" },
    ],
    examples: [
      { id: "WeekendOnly", title: "Only the weekend", text: "Days with open set to false begin closed." },
      { id: "SaveFails", title: "A save that fails", text: "onChange answers { error }, and the bars go back." },
    ],
    keyboard: [
      ["Tab", "Moves through each day: open or closed, then its two ends."],
      ["Arrow keys", "Move an end by one step."],
      ["Enter / Space", "On the letter, opens or closes the day."],
    ],
    a11y: [
      "Each end is a slider named after its day, such as Monday opens.",
      "Each letter is a switch with the whole day as its name.",
    ],
    motion: [
      "A day that closes draws its bar in to a dot.",
      "The bar follows the hand at once and has the accent only while it is held.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "It fills its container up to 344px.",
      "Near an end, a finger takes that end. In the middle it takes the whole bar.",
    ],
    ai: [
      "Save the time zone of the place with the hours.",
      "Translate labels.days as whole words. The first letter is used for the button.",
    ],
    related: ["quiet-dial", "switch", "slider"],
  },

  "verify-code": {
    avoid: [
      { text: "For a code that is part of a longer form.", use: "input-otp" },
      { text: "For a password.", use: "input" },
    ],
    examples: [
      { id: "FourDigits", title: "Four numbers", text: "digits says how long the code is. Any code is right here." },
      { id: "CodeExpired", title: "A code that is too old", text: "onVerify answers { error }, and the places are empty again." },
    ],
    keyboard: [
      ["0 to 9", "Types the code."],
      ["Backspace", "Takes the last number back."],
      ["Tab", "Moves to the button for a new code."],
    ],
    a11y: [
      "It is one real field with one name, so paste and codes from a message work.",
      "A wrong code and the success are read out.",
    ],
    motion: [
      "Each number drops into its place.",
      "A wrong code shakes the row once and clears it.",
      "When it is right the places close into one.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "Six places fit on a phone of 360px.",
      "On a phone the number keys open.",
    ],
    ai: [
      "Limit the tries on your server.",
      "Say in the answer what to do next, not only that it is wrong.",
    ],
    related: ["input-otp", "input", "form"],
  },

  "sync-pill": {
    avoid: [
      { text: "For a message that goes away by itself.", use: "toast" },
      { text: "For the state of a whole service.", use: "alert" },
    ],
    examples: [
      { id: "OneChange", title: "One change waits", text: "Press the pill to see it." },
      { id: "SendFails", title: "One that does not go through", text: "onSend answers { error }. The change stays and the reason shows." },
    ],
    keyboard: [
      ["Tab", "Moves to the pill."],
      ["Enter / Space", "Shows what waits, and hides it again."],
    ],
    a11y: [
      "The button says whether it is open.",
      "Offline, sending and all saved are read out.",
    ],
    motion: [
      "The pill grows into the list and back.",
      "Each change leaves upwards as it is sent, and the last one becomes a tick.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "It is as wide as its words, and 300px at most when it is open.",
      "Put it at the top or the bottom of the page.",
    ],
    ai: [
      "Send each change with an id, so your server can ignore one that arrives twice.",
    ],
    related: ["toast", "alert", "badge"],
  },

  "promo-code": {
    avoid: [
      { text: "For an order with many lines. Put the field in your own summary.", use: "input" },
      { text: "For a gift card with a balance.", use: "money-input" },
    ],
    examples: [
      { id: "NoPicture", title: "Without a picture", text: "Any code takes 10 euros off here." },
      { id: "CodeEnded", title: "A code that ended", text: "onApply answers { error }, and the code can be changed." },
    ],
    keyboard: [
      ["Enter", "Opens the field, and applies what is in it."],
      ["Escape", "Closes the field."],
      ["Tab", "Moves to Apply, or to the cross on a code."],
    ],
    a11y: [
      "The focus goes to the field when it opens, and back to the pill.",
      "What was saved, or why not, is read out.",
    ],
    motion: [
      "The pill opens into the field and closes around the code.",
      "The old price is crossed out and the total rolls to the new one.",
      "A wrong code shakes once.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "It fills its container up to 324px.",
    ],
    ai: [
      "Say why a code does not work, such as It ended on Friday.",
    ],
    related: ["input", "money-input", "badge"],
  },

  "hold-delete": {
    avoid: [
      { text: "For deleting something large, such as a whole account.", use: "alert-dialog" },
      { text: "For what can come back. Offer an undo.", use: "swipe-row" },
    ],
    examples: [
      { id: "LongerHold", title: "A longer hold", text: "hold is in milliseconds." },
      { id: "DeleteFails", title: "A delete that fails", text: "onDelete answers { error }, and the row comes back." },
    ],
    keyboard: [
      ["Tab", "Moves through the bins."],
      ["Hold Enter or Space", "Deletes the row. Let go early to keep it."],
    ],
    a11y: [
      "Each button says what it deletes and that it has to be held.",
      "What was deleted is read out, and the focus goes to the next row.",
    ],
    motion: [
      "The red follows the time you hold, so you always see how much is left.",
      "The row folds shut and the others close the gap.",
      "Under reduced motion the row has a flat red while it is held.",
    ],
    responsive: [
      "It fills its container up to 332px.",
      "Holding on a phone does not open the menu of the browser.",
    ],
    ai: [
      "Keep hold between 700 and 1500.",
      "Delete on the server in onDelete, not before.",
    ],
    related: ["alert-dialog", "swipe-row", "button"],
  },

  "undo-send": {
    avoid: [
      { text: "For what can be undone later as well.", use: "toast" },
      { text: "For a payment. Ask before it.", use: "alert-dialog" },
    ],
    examples: [
      { id: "TenSeconds", title: "Ten seconds", text: "seconds says how long there is." },
      { id: "SendFails", title: "It does not go out", text: "onSend answers { error } when the time is over." },
    ],
    keyboard: [
      ["Enter / Space", "Sends, and takes it back while the time runs."],
      ["Escape", "Takes it back."],
    ],
    a11y: [
      "The button says Undo while it runs, and the seconds are not read one by one.",
      "Sent and why it failed are read out.",
    ],
    motion: [
      "The edge of the pill is the timer.",
      "The words cross over in place as the pill changes its width.",
      "Under reduced motion the seconds are written and the edge stands still.",
    ],
    responsive: [
      "It is as wide as its words.",
    ],
    ai: [
      "Five to ten seconds is enough for most people.",
      "Keep the message editable until it was sent.",
    ],
    related: ["button", "toast", "composer"],
  },

  "invite-people": {
    avoid: [
      { text: "For a role for each person.", use: "table" },
      { text: "For words that are not people.", use: "tag-input" },
    ],
    examples: [
      { id: "Empty", title: "Nobody yet", text: "Type an email and press Enter." },
      { id: "OneBounced", title: "One that bounced", text: "onInvite answers the emails that could not be reached." },
    ],
    keyboard: [
      ["Enter", "Adds the email, or invites when the field is empty."],
      ["Backspace", "In an empty field, takes the last one out."],
      ["Tab", "Moves through the faces, the field and the button."],
    ],
    a11y: [
      "Each face is a button that says which email it takes out.",
      "Who could not be reached is written out and read.",
    ],
    motion: [
      "The words close into a round face that flies to the others.",
      "The faces open up under the pointer.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "It fills its container up to 336px.",
      "Many faces move closer together, so the field keeps its room.",
    ],
    ai: [
      "Never ask for a picture from another service by email without telling people.",
    ],
    related: ["tag-input", "avatar", "input"],
  },

  "response-bars": {
    avoid: [
      { text: "For a number over months.", use: "trend-chart" },
      { text: "For one value now.", use: "stat" },
    ],
    examples: [
      { id: "OnlyLook", title: "Only to look at", text: "Without onCheck there is no button." },
      { id: "CheckFails", title: "A check that does not run", text: "onCheck answers { error }, and the bars stay." },
    ],
    keyboard: [
      ["Tab", "Moves to the bars and to the button."],
      ["← / →", "On the bars, looks at the check before or after."],
      ["Home / End", "Goes to the first or the last."],
    ],
    a11y: [
      "The bars are a slider that reads out the time of each check.",
      "A slow check is also taller, so it never depends on its hue.",
    ],
    motion: [
      "A new bar pushes in and the others make room.",
      "The number follows the pointer at once.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "It fills its container, and the bars get thinner.",
      "On a phone a finger moves along the bars, and the page still scrolls.",
    ],
    ai: [
      "Check from your server, not from the browser of the visitor.",
    ],
    related: ["trend-chart", "stat", "badge"],
  },

  "vote-list": {
    avoid: [
      { text: "For one answer out of several.", use: "radio-group" },
      { text: "For numbers that nobody can change.", use: "trend-chart" },
    ],
    examples: [
      { id: "FirstVotes", title: "The first votes", text: "Everything begins at zero." },
      { id: "VoteFails", title: "A vote that fails", text: "onVote answers { error }, and the vote goes back." },
    ],
    keyboard: [
      ["Tab", "Moves through the ideas."],
      ["Enter / Space", "Votes, or takes the vote back."],
    ],
    a11y: [
      "Each idea is a button that says whether you voted.",
      "A new place is read out, such as Shared folders is number 1.",
    ],
    motion: [
      "The fill grows with the vote and the number rolls.",
      "An idea that climbs passes in front of the other.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "It fills its container up to 336px.",
      "Long titles are cut with dots.",
    ],
    ai: [
      "Count one vote for each person on your server.",
    ],
    related: ["radio-group", "toggle", "progress"],
  },

  "password-field": {
    avoid: [
      { text: "For signing in with a password that exists.", use: "input" },
      { text: "For a code from an email.", use: "verify-code" },
    ],
    examples: [
      { id: "OwnRules", title: "Your own rules", text: "rules can test anything." },
      { id: "OtherWords", title: "Other words", text: "labels changes the name and the levels." },
    ],
    keyboard: [
      ["Tab", "Moves from the field to Suggest and Show."],
      ["Enter / Space", "On a button, suggests a password or shows it."],
    ],
    a11y: [
      "The strength is written out and read, so it never depends on the bar.",
      "Show says whether the password can be seen.",
    ],
    motion: [
      "The beads run together as more rules are met.",
      "Letters of a suggested password tumble and settle.",
      "Under reduced motion everything is at its new place at once.",
    ],
    responsive: [
      "It fills its container up to 332px.",
      "The two buttons are large enough for a thumb.",
    ],
    ai: [
      "Check the password on your server too, also against known leaks.",
      "Ask for length before signs.",
    ],
    related: ["input", "verify-code", "form"],
  },
};
