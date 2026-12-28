import { describe, expect, it } from "vitest"

import { sampleKits } from "@/components/parley/app/sample-kits"
import { coloursIn, kitState, looksFrom, readColours, themeOfKit, type FormKit } from "@/lib/form-kit"
import { mailHtml, mailOf } from "@/lib/form-mail"
import { contrast, emptyContent, hardToRead, START_THEME } from "@/lib/form-model"

const kit: FormKit = { id: "kit-1", name: "Studio", colours: ["#1f6a70"], updatedAt: "", theme: START_THEME }

describe("looks from one colour", () => {
  it("are easy to read, whatever the colour is", () => {
    for (const color of ["#ffff00", "#ffffff", "#000000", "#808080", "#ff6600", "#1f6a70", "#00ff88", "#7777ff"]) {
      const looks = looksFrom(color)
      expect(looks).toHaveLength(3)
      for (const look of looks) {
        expect(hardToRead(look), `${color} ${look.id}`).toEqual([])
        expect(contrast(look.button, look.page), `${color} ${look.id} button`).toBeGreaterThanOrEqual(3)
      }
    }
  })
  it("keep a colour that is easy to read as it is, and make none from half a colour", () => {
    expect(looksFrom("#1F6A70")[0].button).toBe("#1f6a70")
    expect(looksFrom("#1f6")).toEqual([])
  })
})

describe("a kit and a form", () => {
  it("says if a form has the look, an older one, or another", () => {
    const wears = { theme: themeOfKit(kit) }
    expect(kitState(wears, kit)).toBe("same")
    /* A name is not something people see. */
    expect(kitState(wears, { ...kit, name: "Studio two" })).toBe("same")
    expect(kitState(wears, { ...kit, theme: { ...kit.theme, button: "#000000" } })).toBe("old")
    expect(kitState(wears, { ...kit, theme: { ...kit.theme, logo: { src: "https://a.example/l.png", alt: "A" } } })).toBe("old")
    expect(kitState({ theme: START_THEME }, kit)).toBe("other")
    /* What is not set and what is set to nothing are the same, also after it was saved. */
    expect(kitState(wears, { ...kit, theme: { ...kit.theme, picture: undefined } })).toBe("same")
  })
  it("has samples that are easy to read", () => expect(sampleKits.flatMap((one) => hardToRead(one.theme))).toEqual([]))
})

describe("colours", () => {
  it("reads them out of a text, short ones too, each once", () => {
    expect(readColours("Main: #1F6A70, then #f60; again 1f6a70. Not #12345")).toEqual(["#1f6a70", "#ff6600"])
    expect(readColours("f60")).toEqual(["#ff6600"])
    expect(readColours("Teal 500 #1f6a70, facade, add rgb(31, 106, 112)")).toEqual(["#1f6a70"])
    expect(readColours("teal and red")).toEqual([])
  })
  it("finds the colours of a logo, the strong one first, without the paper and the soft edges", () => {
    const paint = (count: number, ...pixel: number[]) => Array.from({ length: count }, () => pixel).flat()
    const pixels = [...paint(500, 255, 255, 255, 255), ...paint(120, 40, 40, 40, 255), ...paint(100, 220, 60, 30, 255), ...paint(4, 130, 150, 90, 255), ...paint(300, 0, 0, 255, 20)]
    expect(coloursIn(pixels)).toEqual(["#dc3c1e", "#282828"])
    expect(coloursIn(paint(50, 0, 0, 0, 0))).toEqual([])
  })
})

describe("the logo in an email", () => {
  const html = (src: string) => mailHtml(mailOf({ kind: "news", content: { ...emptyContent(), theme: { ...START_THEME, logo: { src, alt: 'A "B"' } } }, name: "Form", by: "Studio", owner: "a@example.com" })!)
  it("stands in place of the name, and its words can't be read as code", () => {
    expect(html("https://a.example/logo.png")).toContain('<img src="https://a.example/logo.png" alt="A &#34;B&#34;"')
  })
  it("is left out when mail programs can't draw it", () => {
    for (const src of ["https://a.example/logo.svg?v=2", "data:image/svg+xml,abc"]) expect(html(src)).not.toContain("<img")
  })
  it("is left out when it is not the address of a picture", () => {
    expect(html("javascript:alert(1)")).not.toContain("<img")
    expect(html("javascript:alert(1)")).toContain("Studio")
  })
})
