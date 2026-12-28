import { sayTests, type FormContent } from "@/lib/form-model"

/*
 * Where the parts of a form stand on a map of all its paths: columns from left to
 * right, and lines that never go through a part. No React in here.
 */

export type FormMapPart = { id: string; is: "question" | "ending"; /** From 1 on. */ number: number; column: number; row: number; /** Nobody gets here. */ lost: boolean }
export type FormMapLine = { from: string; to: string; /** What leads this way, when it is not everyone. */ why: string[]; /** Every column and row it goes through, with both ends. */ stops: { column: number; row: number }[] }
export type FormMap = { parts: FormMapPart[]; lines: FormMapLine[]; columns: number; rows: number }

/** Each way from one part to another, with the reasons to take it. */
function waysIn(content: FormContent) {
  const { questions, endings, quiz } = content
  const ways = new Map<string, { from: string; to: string; why: string[]; always: boolean }>()
  const add = (from: string, to: string, why?: string) => {
    const way = ways.get(`${from} ${to}`) ?? { from, to, why: [], always: false }
    if (why) way.why.push(why)
    else way.always = true
    ways.set(`${from} ${to}`, way)
  }
  questions.forEach((question, at) => {
    const goes = (id?: string) => (id && (endings.some((one) => one.id === id) || questions.findIndex((one) => one.id === id) > at) ? id : undefined)
    for (const rule of question.rules ?? []) {
      const to = goes(rule.goTo)
      if (to) add(question.id, to, sayTests(content, rule.tests, rule.match).replaceAll(`answer ${at + 1} `, ""))
    }
    const next = goes(question.next) ?? questions[at + 1]?.id
    if (next) return add(question.id, next)
    if (quiz?.by === "picks") {
      const led = endings.filter((ending) => questions.some((one) => one.options?.some((option) => option.leads === ending.id)))
      if (led.length) for (const ending of led) add(question.id, ending.id, "picked most")
      else add(question.id, endings[0].id)
    } else if (quiz && endings.some((one) => one.from !== undefined)) {
      const first = endings.find((one) => one.from === undefined)
      if (first) add(question.id, first.id, "everyone below")
      for (const ending of endings) if (ending.from !== undefined) add(question.id, ending.id, quiz.by === "right" ? `${ending.from} right or more` : `${ending.from} points or more`)
    } else add(question.id, endings[0].id)
  })
  return [...ways.values()].map(({ always, ...way }) => ({ ...way, why: always ? [] : way.why }))
}

export function mapOf(content: FormContent): FormMap {
  const { questions, endings } = content
  const ways = waysIn(content)
  /* A question that nobody reaches still leads somewhere, but doesn't bring anyone there. */
  const met = new Set(questions.length ? [questions[0].id] : [])
  for (const question of questions) if (met.has(question.id)) for (const way of ways) if (way.from === question.id) met.add(way.to)

  const columnOf = new Map<string, number>()
  questions.forEach((question, at) => {
    const before = ways.filter((way) => way.to === question.id && columnOf.has(way.from)).map((way) => columnOf.get(way.from)! + 1)
    columnOf.set(question.id, before.length ? Math.max(...before) : at ? columnOf.get(questions[at - 1].id)! + 1 : 0)
  })
  const last = Math.max(-1, ...columnOf.values()) + 1
  for (const ending of endings) columnOf.set(ending.id, last)

  /* A line over more than one column gets a place of its own in each column it crosses. Lines to the same part share it. */
  const lane = (to: string, column: number) => `${to} ${column}`
  type Spot = { key: string; column: number; lane: boolean; from: Set<string> }
  const spots = new Map<string, Spot>()
  const spot = (key: string, column: number, isLane: boolean) => {
    if (!spots.has(key)) spots.set(key, { key, column, lane: isLane, from: new Set() })
    return spots.get(key)!
  }
  for (const [id, column] of columnOf) spot(id, column, false)
  const chains = ways.map((way) => {
    const keys = [way.from]
    for (let column = columnOf.get(way.from)! + 1; column < columnOf.get(way.to)!; column++) keys.push(spot(lane(way.to, column), column, true).key)
    keys.push(way.to)
    keys.slice(1).forEach((key, n) => spots.get(key)!.from.add(keys[n]))
    return { way, keys }
  })

  /* Each column from left to right: everything stands as near as it can to what leads to it. */
  const rowOf = new Map<string, number>()
  const place = [...questions, ...endings].map((one) => one.id)
  let rows = 0
  for (let column = 0; column <= last; column++) {
    const here = [...spots.values()].filter((one) => one.column === column).map((one) => {
      const from = [...one.from].map((key) => rowOf.get(key)!)
      return { ...one, wants: from.length ? from.reduce((sum, row) => sum + row, 0) / from.length : 0, at: place.indexOf(one.key.split(" ")[0]) }
    })
    here.sort((a, b) => a.wants - b.wants || Number(a.lane) - Number(b.lane) || a.at - b.at)
    let next = 0
    for (const one of here) {
      const row = Math.max(next, Math.floor(one.wants))
      rowOf.set(one.key, row)
      next = row + 1
    }
    rows = Math.max(rows, next)
  }

  return {
    parts: [
      ...questions.map((one, n) => ({ id: one.id, is: "question" as const, number: n + 1, column: columnOf.get(one.id)!, row: rowOf.get(one.id)!, lost: !met.has(one.id) })),
      ...endings.map((one, n) => ({ id: one.id, is: "ending" as const, number: n + 1, column: last, row: rowOf.get(one.id)!, lost: !met.has(one.id) })),
    ],
    lines: chains.map(({ way, keys }) => ({ ...way, stops: keys.map((key) => ({ column: spots.get(key)!.column, row: rowOf.get(key)! })) })),
    columns: last + 1,
    rows,
  }
}
