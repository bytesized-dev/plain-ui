import type { FormContent, FormTranslation } from "@/lib/form-model"
import { textsIn } from "@/lib/form-translate"

/* What the sample server can translate: the words of the class sign-up. */
const TEXTS: [en: string, es: string, fr: string, de: string][] = [
  ["Save your place", "Reserva tu plaza", "Réservez votre place", "Sichere dir deinen Platz"],
  ["Twelve places a class. We write back the same day.", "Doce plazas por clase. Te respondemos el mismo día.", "Douze places par cours. Nous répondons le jour même.", "Zwölf Plätze pro Kurs. Wir antworten am selben Tag."],
  ["Sign up", "Apuntarme", "M'inscrire", "Anmelden"],
  ["Who is coming?", "¿Quién viene?", "Qui vient ?", "Wer kommt?"],
  ["Which class?", "¿Qué clase?", "Quel cours ?", "Welcher Kurs?"],
  ["Saturday morning", "Sábado por la mañana", "Samedi matin", "Samstagvormittag"],
  ["Saturday afternoon", "Sábado por la tarde", "Samedi après-midi", "Samstagnachmittag"],
  ["Tuesday evening", "Martes por la noche", "Mardi soir", "Dienstagabend"],
  ["Thursday evening", "Jueves por la noche", "Jeudi soir", "Donnerstagabend"],
  ["Have you done this before, {{who}}?", "¿Lo has hecho antes, {{who}}?", "Avez-vous déjà essayé, {{who}} ?", "Hast du das schon einmal gemacht, {{who}}?"],
  ["Never", "Nunca", "Jamais", "Nie"],
  ["Once or twice", "Una o dos veces", "Une ou deux fois", "Ein- oder zweimal"],
  ["I do it often", "Lo hago a menudo", "J'en fais souvent", "Ich mache das oft"],
  ["Anything we should know?", "¿Algo que debamos saber?", "Quelque chose à nous dire ?", "Sollten wir etwas wissen?"],
  ["Such as an allergy, or a chair you need.", "Por ejemplo una alergia, o una silla que necesitas.", "Par exemple une allergie, ou une chaise qu'il vous faut.", "Zum Beispiel eine Allergie, oder ein Stuhl, den du brauchst."],
  ["Can we keep these details until the class is over?", "¿Podemos guardar estos datos hasta que termine la clase?", "Pouvons-nous garder ces informations jusqu'à la fin du cours ?", "Dürfen wir diese Angaben bis zum Ende des Kurses behalten?"],
  ["We use them for this class only, and delete them after it.", "Solo los usamos para esta clase, y después los borramos.", "Elles ne servent qu'à ce cours, puis nous les effaçons.", "Wir brauchen sie nur für diesen Kurs und löschen sie danach."],
  ["Your place is saved", "Tu plaza está reservada", "Votre place est réservée", "Dein Platz ist gesichert"],
  ["Look for our email. It says where to be and what to bring.", "Busca nuestro correo. Dice dónde es y qué traer.", "Regardez notre e-mail. Il dit où venir et quoi apporter.", "Schau nach unserer E-Mail. Darin steht, wo es ist und was du mitbringst."],
]

/** A text of the samples in each language, by the text it was written as. */
export const SAMPLE_WORDS: Record<string, Record<string, string>> = Object.fromEntries((["es", "fr", "de"] as const).map((language, n) => [language, Object.fromEntries(TEXTS.map((texts) => [texts[0], texts[n + 1]]))]))

/** What is known of a form in a language, as its translation. */
export const sampleTranslation = (content: FormContent, language: string): FormTranslation => Object.fromEntries(textsIn(content).flatMap(({ key, text }) => (SAMPLE_WORDS[language][text] ? [[key, { text: SAMPLE_WORDS[language][text], from: text }]] : [])))
