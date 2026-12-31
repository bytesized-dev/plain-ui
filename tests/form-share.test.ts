import { describe, expect, it } from "vitest"

import { embedCode } from "@/components/parley/blocks/embed"
import { emptyContent } from "@/lib/form-model"
import { cardOf, hostOf, hostProblem, linkFrom, sayPlain, sourceKey } from "@/lib/form-share"

describe("the link of a form", () => {
  it("gives each place a key of its own", () => {
    expect(sourceKey("Shop door!", [{ key: "shop-door" }])).toBe("shop-door-2")
    expect(sourceKey("???", [])).toBe("link")
    expect(linkFrom("https://a.example/to/b", "shop-door")).toBe("https://a.example/to/b?_from=shop-door")
  })

  it("fills an empty card from the form", () => {
    const content = { ...emptyContent(), welcome: { title: "Hello", text: "Two minutes.", button: "Start" } }
    expect(cardOf("Mine", content)).toMatchObject({ title: "Hello", text: "Two minutes.", listed: false })
    expect(cardOf("Mine", { ...content, welcome: { title: "Hi {{name}}", button: "Start" } }).title).toBe("Hi")
    expect(sayPlain("Welcome, {{name}}!")).toBe("Welcome!")
    expect(cardOf("Mine", { ...content, welcome: null }, { text: " " })).toMatchObject({ title: "Mine", text: "0 questions." })
    expect(cardOf("Mine", content, { title: "Own", picture: "/sun.webp", listed: true })).toMatchObject({ title: "Own", picture: "/sun.webp", listed: true })
  })

  it("reads a web address and says what is wrong with it", () => {
    expect(hostOf(" HTTPS://Forms.Example.com./a?b ")).toBe("forms.example.com")
    expect(hostProblem("forms.example.com")).toBeUndefined()
    expect(hostProblem("example.com")).toContain("forms.example.com")
    expect(hostProblem("kiln.co.uk")).toContain("forms.kiln.co.uk")
    expect(hostProblem("forms.kiln.co.uk")).toBeUndefined()
    for (const bad of ["", "forms", "a b.example.com", "-a.example.com", "forms.example.1"]) expect(hostProblem(bad), bad).toBeTruthy()
  })

  it("opens by itself with a script that the link can't end", () => {
    const code = embedCode("corner", { link: 'https://a.example/</script><script>x"', name: "A", height: 600, button: "Go", color: "#2f2631", after: 5 })
    expect(code.match(/<\/script>/g)).toHaveLength(1)
    expect(code).toContain("5000")
    expect(embedCode("popup", { link: "https://a.example", name: "A", height: 600, button: "Go", color: "#2f2631" })).not.toContain("<script")
  })
})
