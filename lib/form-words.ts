import type { FormKind, FormProblem } from "@/lib/form-model"

/* What the page says to the person who answers, beside the words of the form itself. Add a language by adding a list. */
const en = {
  next: "Next", send: "Send", back: "Back", start: "Start", skip: "Skip",
  lines: "Shift + Enter for a new line", keys: "Press a letter to pick",
  typeHere: "Type your answer", pick: "Pick one", many: "Pick as many as you like", upTo: "Pick up to {n}", order: "Tap them in order, the first one first",
  yes: "Yes", no: "No", agree: "I agree", dontAgree: "I don't agree", other: "Something else", yourOwn: "Type your own",
  file: "Choose a file", drop: "or drop it here. Up to 10 MB.", remove: "Remove {name}", tooBig: "That file is over 10 MB.", sending: "Sending the file",
  first: "First name", last: "Last name", email: "Email", phone: "Phone", company: "Company", street: "Street", city: "City", region: "State or region", postcode: "Postcode", country: "Country",
  progress: "{n} percent done", optional: "Optional", again: "Fill it in again", resumed: "We kept your answers from last time.", over: "Start over",
  notSent: "It was not sent. Your answers are still here, so try again.", of: "{n} of {max}", left: "{n} left",
  needed: "This one needs an answer.", emailWrong: "That email is not complete. It looks like name@example.com.", phoneWrong: "That is not a phone number. Use numbers, with + for the country.", linkWrong: "That is not a link. It looks like example.com.", numberWrong: "Type a number.", least: "It can't be lower than {n}.", most: "It can't be higher than {n}.", long: "{n} letters at most.", date: "That is not a date.", consent: "You need to agree to go on.", all: "Answer every line.", allRank: "Put every one in order.", fields: "Fill in every field.", otherWrong: "Type your own answer.", picks: "Pick {n} at most.",
  locale: "en-US", language: "Language", none: "None of these", atLeast: "Pick at least {n}",
  tickWrong: "Tick the box to go on.", signWrong: "Sign before you go on.", payWrong: "Pay before you go on.", gone: "That time is gone. Pick another one.", few: "Pick at least {n}.", shape: "It has to look like {n}.", early: "Not before {n}.", late: "Not after {n}.",
  draw: "Draw", typed: "Type", drawHere: "Draw your signature here. To use the keyboard, choose Type.", drawn: "Your signature", yourName: "Your full name", clear: "Clear", undo: "Undo",
  payNow: "Pay {n}", paying: "Paying", paid: "Paid {n}", cardEnd: "Card ending in {n}", cardNumber: "Card number", expires: "Expires", code: "Security code", cardName: "Name on the card", cardWrong: "Check the card number.", expiresWrong: "Check the date on the card.", codeWrong: "Type the 3 or 4 numbers.", nameWrong: "Type the name on the card.",
  payFailed: "Your card was not charged", payLost: "We don't know yet if this went through", payLostHelp: "The connection was lost. Check it here before you pay again, so you are not charged twice.", payCheck: "Check the payment", payTry: "This is only a try. No card is asked for.", payOff: "Payments are not turned on yet.", payBank: "Your bank wants you to approve this payment. Keep this page open.",
  earlier: "Earlier days", later: "Later days", day: "Day", time: "Time", noTimes: "Nothing is free in these days.", timesFailed: "The times did not load.", tryAgain: "Try again", zone: "On the clock of {zone}.", loadingTimes: "Loading the times",
  record: "Start recording", stop: "Stop", recording: "Recording, {n} left", redo: "Record again", noMic: "The microphone is blocked or not there. Allow it in your browser, or choose a file.", noCamera: "The camera is blocked or not there. Allow it in your browser, or choose a file.", orFile: "Or choose a file", yourRecording: "Your recording",
  right: "Right", wrong: "Not quite", rightOne: "The right answer: {n}", youSaid: "You said: {n}", score: "{n} of {max} right", yourAnswers: "Your answers",
  mailSubject: "Your answers: {form}", mailText: "Thank you. This is what you sent us.",
  shut: "This form is closed", locked: "This form has a password", lockedText: "Ask the person who sent you the link.", password: "Password", openIt: "Open the form", passwordWrong: "That is not the password. Try again.", soon: "This form opens on {n}", soonText: "Come back then. The link stays the same.", said: "You answered this form already", saidText: "Thank you. Each person can answer once.", saidMail: "There is an answer from this email address already.",
}
export type FormWords = typeof en

const es: FormWords = {
  next: "Siguiente", send: "Enviar", back: "Atrás", start: "Empezar", skip: "Omitir",
  lines: "Mayús + Intro para otra línea", keys: "Pulsa una letra para elegir",
  typeHere: "Escribe tu respuesta", pick: "Elige una", many: "Elige todas las que quieras", upTo: "Elige hasta {n}", order: "Tócalas en orden, primero la primera",
  yes: "Sí", no: "No", agree: "Acepto", dontAgree: "No acepto", other: "Otra cosa", yourOwn: "Escribe la tuya",
  file: "Elige un archivo", drop: "o suéltalo aquí. Hasta 10 MB.", remove: "Quitar {name}", tooBig: "El archivo pesa más de 10 MB.", sending: "Enviando el archivo",
  first: "Nombre", last: "Apellidos", email: "Correo", phone: "Teléfono", company: "Empresa", street: "Calle", city: "Ciudad", region: "Provincia o estado", postcode: "Código postal", country: "País",
  progress: "{n} por ciento hecho", optional: "Opcional", again: "Rellenar otra vez", resumed: "Guardamos tus respuestas de la última vez.", over: "Empezar de nuevo",
  notSent: "No se envió. Tus respuestas siguen aquí, inténtalo otra vez.", of: "{n} de {max}", left: "Quedan {n}",
  needed: "Esta pregunta necesita respuesta.", emailWrong: "Ese correo no está completo. Es algo como nombre@example.com.", phoneWrong: "Eso no es un teléfono. Usa números, con + para el país.", linkWrong: "Eso no es un enlace. Es algo como example.com.", numberWrong: "Escribe un número.", least: "No puede ser menor que {n}.", most: "No puede ser mayor que {n}.", long: "Usa {n} letras como máximo.", date: "Eso no es una fecha.", consent: "Tienes que aceptar para seguir.", all: "Responde cada línea.", allRank: "Ordena todas.", fields: "Rellena todos los campos.", otherWrong: "Escribe tu respuesta.", picks: "Elige {n} como máximo.",
  locale: "es", language: "Idioma", none: "Ninguna de estas", atLeast: "Elige al menos {n}",
  tickWrong: "Marca la casilla para seguir.", signWrong: "Firma antes de seguir.", payWrong: "Paga antes de seguir.", gone: "Esa hora ya no está libre. Elige otra.", few: "Elige al menos {n}.", shape: "Tiene que ser como {n}.", early: "No antes del {n}.", late: "No después del {n}.",
  draw: "Dibujar", typed: "Escribir", drawHere: "Dibuja tu firma aquí. Con el teclado, elige Escribir.", drawn: "Tu firma", yourName: "Tu nombre completo", clear: "Borrar", undo: "Deshacer",
  payNow: "Pagar {n}", paying: "Pagando", paid: "Pagado: {n}", cardEnd: "Tarjeta que acaba en {n}", cardNumber: "Número de tarjeta", expires: "Caduca", code: "Código de seguridad", cardName: "Nombre en la tarjeta", cardWrong: "Revisa el número de tarjeta.", expiresWrong: "Revisa la fecha de la tarjeta.", codeWrong: "Escribe los 3 o 4 números.", nameWrong: "Escribe el nombre de la tarjeta.",
  payFailed: "No se cobró nada en tu tarjeta", payLost: "Aún no sabemos si se pagó", payLostHelp: "Se perdió la conexión. Compruébalo aquí antes de pagar otra vez, para no pagar dos veces.", payCheck: "Comprobar el pago", payTry: "Esto es solo una prueba. No se pide tarjeta.", payOff: "Los pagos aún no están activados.", payBank: "Tu banco quiere que apruebes el pago. Deja esta página abierta.",
  earlier: "Días anteriores", later: "Días siguientes", day: "Día", time: "Hora", noTimes: "No queda nada libre en estos días.", timesFailed: "Las horas no se cargaron.", tryAgain: "Intentar otra vez", zone: "Con la hora de {zone}.", loadingTimes: "Cargando las horas",
  record: "Empezar a grabar", stop: "Parar", recording: "Grabando, quedan {n}", redo: "Grabar otra vez", noMic: "El micrófono está bloqueado o no existe. Permítelo en tu navegador o elige un archivo.", noCamera: "La cámara está bloqueada o no existe. Permítela en tu navegador o elige un archivo.", orFile: "O elige un archivo", yourRecording: "Tu grabación",
  right: "Correcto", wrong: "No del todo", rightOne: "La respuesta correcta: {n}", youSaid: "Tu respuesta: {n}", score: "{n} de {max} correctas", yourAnswers: "Tus respuestas",
  mailSubject: "Tus respuestas: {form}", mailText: "Gracias. Esto es lo que nos enviaste.",
  shut: "Este formulario está cerrado", locked: "Este formulario tiene contraseña", lockedText: "Pídesela a quien te envió el enlace.", password: "Contraseña", openIt: "Abrir el formulario", passwordWrong: "Esa no es la contraseña. Inténtalo otra vez.", soon: "Este formulario se abre el {n}", soonText: "Vuelve ese día. El enlace no cambia.", said: "Ya respondiste a este formulario", saidText: "Gracias. Cada persona puede responder una vez.", saidMail: "Ya hay una respuesta con este correo.",
}

const fr: FormWords = {
  next: "Suivant", send: "Envoyer", back: "Retour", start: "Commencer", skip: "Passer",
  lines: "Maj + Entrée pour une nouvelle ligne", keys: "Appuyez sur une lettre pour choisir",
  typeHere: "Écrivez votre réponse", pick: "Choisissez une réponse", many: "Choisissez-en autant que vous voulez", upTo: "Choisissez-en {n} au plus", order: "Touchez-les dans l'ordre, la première d'abord",
  yes: "Oui", no: "Non", agree: "J'accepte", dontAgree: "Je n'accepte pas", other: "Autre chose", yourOwn: "Écrivez la vôtre",
  file: "Choisir un fichier", drop: "ou déposez-le ici. 10 Mo au plus.", remove: "Retirer {name}", tooBig: "Ce fichier dépasse 10 Mo.", sending: "Envoi du fichier",
  first: "Prénom", last: "Nom", email: "E-mail", phone: "Téléphone", company: "Entreprise", street: "Rue", city: "Ville", region: "Région", postcode: "Code postal", country: "Pays",
  progress: "{n} pour cent terminé", optional: "Facultatif", again: "Remplir à nouveau", resumed: "Nous avons gardé vos réponses de la dernière fois.", over: "Recommencer",
  notSent: "L'envoi a échoué. Vos réponses sont toujours là, réessayez.", of: "{n} sur {max}", left: "Encore {n}",
  needed: "Cette question demande une réponse.", emailWrong: "Cet e-mail n'est pas complet. Exemple : nom@example.com.", phoneWrong: "Ce n'est pas un numéro. Utilisez des chiffres, avec + pour le pays.", linkWrong: "Ce n'est pas un lien. Exemple : example.com.", numberWrong: "Écrivez un nombre.", least: "Pas moins de {n}.", most: "Pas plus de {n}.", long: "{n} lettres au plus.", date: "Ce n'est pas une date.", consent: "Il faut accepter pour continuer.", all: "Répondez à chaque ligne.", allRank: "Classez-les toutes.", fields: "Remplissez tous les champs.", otherWrong: "Écrivez votre réponse.", picks: "Choisissez-en {n} au plus.",
  locale: "fr", language: "Langue", none: "Aucune de ces réponses", atLeast: "Choisissez-en au moins {n}",
  tickWrong: "Cochez la case pour continuer.", signWrong: "Signez avant de continuer.", payWrong: "Payez avant de continuer.", gone: "Cet horaire n’est plus libre. Choisissez-en un autre.", few: "Choisissez-en au moins {n}.", shape: "Le format attendu est {n}.", early: "Pas avant le {n}.", late: "Pas après le {n}.",
  draw: "Dessiner", typed: "Écrire", drawHere: "Dessinez votre signature ici. Au clavier, choisissez Écrire.", drawn: "Votre signature", yourName: "Votre nom complet", clear: "Effacer", undo: "Annuler",
  payNow: "Payer {n}", paying: "Paiement en cours", paid: "Payé : {n}", cardEnd: "Carte se terminant par {n}", cardNumber: "Numéro de carte", expires: "Expire", code: "Code de sécurité", cardName: "Nom sur la carte", cardWrong: "Vérifiez le numéro de carte.", expiresWrong: "Vérifiez la date de la carte.", codeWrong: "Écrivez les 3 ou 4 chiffres.", nameWrong: "Écrivez le nom sur la carte.",
  payFailed: "Votre carte n'a pas été débitée", payLost: "Nous ne savons pas encore si le paiement est passé", payLostHelp: "La connexion a été perdue. Vérifiez ici avant de payer à nouveau, pour ne pas payer deux fois.", payCheck: "Vérifier le paiement", payTry: "Ceci est un essai. Aucune carte n'est demandée.", payOff: "Les paiements ne sont pas encore activés.", payBank: "Votre banque vous demande d'approuver ce paiement. Gardez cette page ouverte.",
  earlier: "Jours précédents", later: "Jours suivants", day: "Jour", time: "Heure", noTimes: "Rien n'est libre ces jours-ci.", timesFailed: "Les horaires n'ont pas pu se charger.", tryAgain: "Réessayer", zone: "À l'heure de {zone}.", loadingTimes: "Chargement des horaires",
  record: "Enregistrer", stop: "Arrêter", recording: "Enregistrement, encore {n}", redo: "Recommencer l'enregistrement", noMic: "Le micro est bloqué ou absent. Autorisez-le dans votre navigateur, ou choisissez un fichier.", noCamera: "La caméra est bloquée ou absente. Autorisez-la dans votre navigateur, ou choisissez un fichier.", orFile: "Ou choisir un fichier", yourRecording: "Votre enregistrement",
  right: "Bonne réponse", wrong: "Pas tout à fait", rightOne: "La bonne réponse : {n}", youSaid: "Votre réponse : {n}", score: "{n} bonnes réponses sur {max}", yourAnswers: "Vos réponses",
  mailSubject: "Vos réponses : {form}", mailText: "Merci. Voici ce que vous nous avez envoyé.",
  shut: "Ce formulaire est fermé", locked: "Ce formulaire a un mot de passe", lockedText: "Demandez-le à la personne qui vous a envoyé le lien.", password: "Mot de passe", openIt: "Ouvrir le formulaire", passwordWrong: "Ce n'est pas le mot de passe. Réessayez.", soon: "Ce formulaire ouvre le {n}", soonText: "Revenez ce jour-là. Le lien ne change pas.", said: "Vous avez déjà répondu à ce formulaire", saidText: "Merci. Chaque personne peut répondre une fois.", saidMail: "Il y a déjà une réponse avec cette adresse e-mail.",
}

const de: FormWords = {
  next: "Weiter", send: "Senden", back: "Zurück", start: "Los geht's", skip: "Überspringen",
  lines: "Umschalt + Enter für eine neue Zeile", keys: "Buchstaben drücken zum Wählen",
  typeHere: "Antwort eingeben", pick: "Eine auswählen", many: "Beliebig viele auswählen", upTo: "Bis zu {n} auswählen", order: "Der Reihe nach antippen, das Erste zuerst",
  yes: "Ja", no: "Nein", agree: "Ich stimme zu", dontAgree: "Ich stimme nicht zu", other: "Etwas anderes", yourOwn: "Eigene Antwort",
  file: "Datei auswählen", drop: "oder hier ablegen. Bis zu 10 MB.", remove: "{name} entfernen", tooBig: "Die Datei ist größer als 10 MB.", sending: "Datei wird gesendet",
  first: "Vorname", last: "Nachname", email: "E-Mail", phone: "Telefon", company: "Firma", street: "Straße", city: "Ort", region: "Bundesland oder Region", postcode: "Postleitzahl", country: "Land",
  progress: "{n} Prozent fertig", optional: "Freiwillig", again: "Noch einmal ausfüllen", resumed: "Wir haben deine Antworten vom letzten Mal behalten.", over: "Neu beginnen",
  notSent: "Es wurde nicht gesendet. Deine Antworten sind noch da, versuch es noch einmal.", of: "{n} von {max}", left: "Noch {n}",
  needed: "Diese Frage braucht eine Antwort.", emailWrong: "Die E-Mail ist nicht vollständig. Beispiel: name@example.com.", phoneWrong: "Das ist keine Telefonnummer. Nur Zahlen, mit + für das Land.", linkWrong: "Das ist kein Link. Beispiel: example.com.", numberWrong: "Gib eine Zahl ein.", least: "Nicht kleiner als {n}.", most: "Nicht größer als {n}.", long: "Höchstens {n} Zeichen.", date: "Das ist kein Datum.", consent: "Ohne Zustimmung geht es nicht weiter.", all: "Beantworte jede Zeile.", allRank: "Bring alle in eine Reihenfolge.", fields: "Fülle alle Felder aus.", otherWrong: "Gib deine Antwort ein.", picks: "Höchstens {n} auswählen.",
  locale: "de", language: "Sprache", none: "Nichts davon", atLeast: "Mindestens {n} auswählen",
  tickWrong: "Setz das Häkchen, um weiterzugehen.", signWrong: "Unterschreibe, bevor es weitergeht.", payWrong: "Bezahle, bevor es weitergeht.", gone: "Diese Zeit ist nicht mehr frei. Wähl eine andere.", few: "Mindestens {n} auswählen.", shape: "Es muss so aussehen: {n}.", early: "Nicht vor dem {n}.", late: "Nicht nach dem {n}.",
  draw: "Zeichnen", typed: "Tippen", drawHere: "Zeichne hier deine Unterschrift. Mit der Tastatur wähle Tippen.", drawn: "Deine Unterschrift", yourName: "Dein voller Name", clear: "Leeren", undo: "Rückgängig",
  payNow: "{n} bezahlen", paying: "Wird bezahlt", paid: "{n} bezahlt", cardEnd: "Karte mit der Endung {n}", cardNumber: "Kartennummer", expires: "Gültig bis", code: "Prüfnummer", cardName: "Name auf der Karte", cardWrong: "Prüfe die Kartennummer.", expiresWrong: "Prüfe das Datum auf der Karte.", codeWrong: "Gib die 3 oder 4 Ziffern ein.", nameWrong: "Gib den Namen auf der Karte ein.",
  payFailed: "Deine Karte wurde nicht belastet", payLost: "Wir wissen noch nicht, ob es geklappt hat", payLostHelp: "Die Verbindung ist abgebrochen. Prüfe es hier, bevor du noch einmal bezahlst, damit du nicht doppelt zahlst.", payCheck: "Zahlung prüfen", payTry: "Das ist nur ein Test. Es wird keine Karte verlangt.", payOff: "Zahlungen sind noch nicht eingeschaltet.", payBank: "Deine Bank möchte, dass du die Zahlung freigibst. Lass diese Seite offen.",
  earlier: "Frühere Tage", later: "Spätere Tage", day: "Tag", time: "Uhrzeit", noTimes: "An diesen Tagen ist nichts frei.", timesFailed: "Die Zeiten wurden nicht geladen.", tryAgain: "Noch einmal versuchen", zone: "Nach der Uhr in {zone}.", loadingTimes: "Zeiten werden geladen",
  record: "Aufnahme starten", stop: "Stoppen", recording: "Aufnahme läuft, noch {n}", redo: "Neu aufnehmen", noMic: "Das Mikrofon ist gesperrt oder fehlt. Erlaube es im Browser, oder wähle eine Datei.", noCamera: "Die Kamera ist gesperrt oder fehlt. Erlaube sie im Browser, oder wähle eine Datei.", orFile: "Oder wähle eine Datei", yourRecording: "Deine Aufnahme",
  right: "Richtig", wrong: "Nicht ganz", rightOne: "Die richtige Antwort: {n}", youSaid: "Deine Antwort: {n}", score: "{n} von {max} richtig", yourAnswers: "Deine Antworten",
  mailSubject: "Deine Antworten: {form}", mailText: "Danke. Das hast du uns geschickt.",
  shut: "Dieses Formular ist geschlossen", locked: "Dieses Formular hat ein Passwort", lockedText: "Frag die Person, die dir den Link geschickt hat.", password: "Passwort", openIt: "Formular öffnen", passwordWrong: "Das ist nicht das Passwort. Versuch es noch einmal.", soon: "Dieses Formular öffnet am {n}", soonText: "Komm dann wieder. Der Link bleibt gleich.", said: "Du hast dieses Formular schon ausgefüllt", saidText: "Danke. Jede Person kann einmal antworten.", saidMail: "Von dieser E-Mail-Adresse gibt es schon eine Antwort.",
}

const LISTS: Record<string, FormWords> = { en, es, fr, de }
export const FORM_LANGUAGES = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
]

export type FormWord = Exclude<keyof FormWords, "locale" | "language" | "mailSubject" | "mailText">

/** The words of a language, with your own in place of ours where you wrote some. */
export const wordsFor = (language: string, own?: Record<string, string>): FormWords => ({ ...(LISTS[language] ?? en), ...(own && Object.fromEntries(Object.entries(own).filter(([key, text]) => key in en && text?.trim()))) })

/** The keys that pick yes and no: their first letters, or A and B when those are the same or are no letters. */
export function yesNoKeys({ yes, no }: Pick<FormWords, "yes" | "no">) {
  const keys = [yes, no].map((word) => word.trim().slice(0, 1).toUpperCase())
  return keys[0] !== keys[1] && keys.every((key) => /^\p{L}$/u.test(key)) ? keys : ["A", "B"]
}

/** The words by where they stand, for a page that changes them. A word of a kind of question is only asked for when the form has it. */
export const FORM_WORDS: { title: string; words: FormWord[]; kinds?: FormKind[]; quiz?: boolean }[] = [
  { title: "Buttons and hints", words: ["next", "send", "back", "start", "skip", "lines", "keys", "optional", "progress", "resumed", "over", "again", "tryAgain"] },
  { title: "Before the form", words: ["shut", "locked", "lockedText", "password", "openIt", "passwordWrong", "soon", "soonText", "said", "saidText", "saidMail"] },
  { title: "Questions to write in", words: ["typeHere", "of", "left"], kinds: ["text", "long", "email", "phone", "link", "number"] },
  { title: "Questions to pick from", words: ["pick", "many", "upTo", "atLeast", "order", "yes", "no", "other", "yourOwn", "none"], kinds: ["choice", "dropdown", "picture", "yesno", "rank", "grid"] },
  { title: "Agreeing and signing", words: ["agree", "dontAgree", "draw", "typed", "drawHere", "drawn", "yourName", "clear", "undo"], kinds: ["consent", "signature"] },
  { title: "Contact and address", words: ["first", "last", "email", "phone", "company", "street", "city", "region", "postcode", "country"], kinds: ["contact", "address"] },
  { title: "Files", words: ["file", "drop", "remove", "tooBig", "sending"], kinds: ["file", "voice", "video"] },
  { title: "Voice and video", words: ["record", "stop", "recording", "redo", "noMic", "noCamera", "orFile", "yourRecording"], kinds: ["voice", "video"] },
  { title: "Booking", words: ["earlier", "later", "day", "time", "noTimes", "timesFailed", "zone", "loadingTimes", "gone"], kinds: ["booking"] },
  { title: "Payment", words: ["payNow", "paying", "paid", "cardEnd", "cardNumber", "expires", "code", "cardName", "cardWrong", "expiresWrong", "codeWrong", "nameWrong", "payFailed", "payLost", "payLostHelp", "payCheck", "payTry", "payOff", "payBank", "payWrong"], kinds: ["payment"] },
  { title: "Quiz", words: ["right", "wrong", "rightOne", "youSaid", "score", "yourAnswers"], quiz: true },
  { title: "When something is missing or wrong", words: ["needed", "emailWrong", "phoneWrong", "linkWrong", "numberWrong", "least", "most", "long", "shape", "date", "early", "late", "consent", "tickWrong", "signWrong", "all", "allRank", "fields", "otherWrong", "picks", "few", "notSent"] },
]
/** What has to stay in a text, such as {n}, and is not in it any more. */
export const lostIn = (word: FormWord, text: string, language: string) => [...new Set(wordsFor(language)[word].match(/\{\w+\}/g))].filter((place) => !text.includes(place))

export const put = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all))

/** A day the way people write it in the language of the form. */
export const sayDay = (day: string, words: FormWords, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) => new Intl.DateTimeFormat(words.locale, options).format(new Date(`${day.slice(0, 10)}T${day.slice(11) || "12:00"}`))

/** Says what is wrong with an answer. */
export function sayProblem(problem: FormProblem, words: FormWords, isRank = false) {
  const text = { needed: words.needed, email: words.emailWrong, phone: words.phoneWrong, link: words.linkWrong, number: words.numberWrong, least: words.least, most: words.most, long: words.long, date: words.date, consent: words.consent, all: isRank ? words.allRank : words.all, fields: words.fields, other: words.otherWrong, picks: words.picks, few: words.few, shape: words.shape, early: words.early, late: words.late, tick: words.tickWrong, sign: words.signWrong, pay: words.payWrong, gone: words.gone }[problem.key]
  const { n = "" } = problem
  return put(text, { n: problem.key === "early" || problem.key === "late" ? sayDay(String(n), words) : n })
}
