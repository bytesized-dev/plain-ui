// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { prerender } from "react-dom/static"
import { afterEach, expect, expectTypeOf, test, vi } from "vitest"

import { later } from "@/lib/later"

afterEach(() => {
  cleanup()
  document.body.replaceChildren()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function Field({ label, ref }: { label: string; ref?: React.Ref<HTMLInputElement> }) {
  return <input ref={ref} aria-label={label} />
}
/** Its file comes when `arrive` is called, or never does. */
function file(Loading?: (props: { label: string; ref?: React.Ref<HTMLInputElement> }) => React.ReactNode) {
  const answers = { arrive: () => {}, fail: () => {} }
  const load = vi.fn(() => new Promise<typeof Field>((resolve, reject) => Object.assign(answers, { arrive: () => resolve(Field), fail: () => reject(new Error("no file")) })))
  return { load, Part: later(load, Loading), arrive: () => act(async () => answers.arrive()), fail: () => act(async () => answers.fail()) }
}
class Broken extends React.Component<{ children: React.ReactNode }, { broken?: boolean }> {
  state: { broken?: boolean } = {}
  static getDerivedStateFromError = () => ({ broken: true })
  render = () => (this.state.broken ? <button onClick={() => this.setState({ broken: false })}>Try again</button> : this.props.children)
}

test("shows as soon as the file is here, with no wait after its empty place", async () => {
  /* React keeps the clock it finds when it loads, so it loads again with one that stands still. No act: that skips the wait of React.lazy. */
  vi.useFakeTimers()
  vi.resetModules()
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", false)
  const React = await import("react")
  const { createRoot } = await import("react-dom/client")
  const { later } = await import("@/lib/later")
  const wait = async (Part: React.ComponentType) => {
    const box = document.createElement("div")
    const root = createRoot(box)
    root.render(<React.Suspense fallback="Waiting"><Part /></React.Suspense>)
    let ms = 0
    for (; ms < 2000 && !box.querySelector("input"); ms += 10) await vi.advanceTimersByTimeAsync(10)
    root.unmount()
    return ms
  }
  const Name = () => <input />
  expect(await wait(React.lazy(async () => ({ default: Name })))).toBeGreaterThan(200)
  expect(await wait(later(async () => Name))).toBeLessThan(50)
})

test("keeps its place until then, passes its props and its ref, and is there at once the next time", async () => {
  const { load, Part, arrive } = file(({ label }) => <p>Loading {label}</p>)
  const ref = React.createRef<HTMLInputElement>()
  const page = render(<Part label="Name" ref={ref} />)
  expect(page.container.textContent).toBe("Loading Name")
  await arrive()
  expect(ref.current).toBe(screen.getByLabelText("Name"))
  page.rerender(<Part label="Email" ref={ref} />)
  expect(ref.current).toBe(screen.getByLabelText("Email"))
  page.unmount()
  render(<Part label="Name" />)
  expect(screen.getByLabelText("Name")).toBeTruthy()
  expect(load).toHaveBeenCalledTimes(1)
})

test("takes a file with a default too, and keeps the types of the props", async () => {
  const Part = later(async () => ({ default: Field }))
  expectTypeOf<React.ComponentProps<typeof Part>>().toEqualTypeOf<React.ComponentProps<typeof Field>>()
  await act(async () => void render(<Part label="Name" />))
  expect(screen.getByLabelText("Name")).toBeTruthy()
})

test("a file that does not load goes to the error page, and trying again asks once more", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  const { load, Part, arrive, fail } = file()
  render(<Broken><Part label="Name" /></Broken>)
  await fail()
  fireEvent.click(screen.getByRole("button", { name: "Try again" }))
  expect(load).toHaveBeenCalledTimes(2)
  await arrive()
  expect(screen.getByLabelText("Name")).toBeTruthy()
})

test("asks once in strict mode, for two of them, and when it is gone before the file comes", async () => {
  const { load, Part, arrive } = file()
  const page = render(<React.StrictMode><Part label="Name" /><Part label="Email" /></React.StrictMode>)
  page.unmount()
  render(<Part label="Name" />)
  await arrive()
  expect(screen.getByLabelText("Name")).toBeTruthy()
  expect(load).toHaveBeenCalledTimes(1)
})

test("a page that is put away while the file comes shows the part when it is back", async () => {
  const { Part, arrive } = file()
  const Page = ({ mode }: { mode: "visible" | "hidden" }) => <React.Activity mode={mode}><Part label="Name" /></React.Activity>
  const page = render(<Page mode="visible" />)
  page.rerender(<Page mode="hidden" />)
  await arrive()
  page.rerender(<Page mode="visible" />)
  expect(screen.getByLabelText("Name")).toBeTruthy()
})

test("is in the page that the server draws, and stays there while the browser takes over", async () => {
  const errors = vi.spyOn(console, "error")
  const onServer = later(async () => Field)
  const { prelude } = await prerender(React.createElement(onServer, { label: "Name" }))
  const html = await new Response(prelude).text()
  expect(html).toContain("<input")
  const box = document.body.appendChild(document.createElement("div"))
  box.innerHTML = html
  const field = box.querySelector("input")
  const { load, Part, arrive } = file(() => <p>Loading</p>)
  const onRecoverableError = vi.fn()
  const App = ({ label }: { label: string }) => <Part label={label} />
  let root!: ReturnType<typeof hydrateRoot>
  await act(async () => void (root = hydrateRoot(box, <App label="Name" />, { onRecoverableError })))
  expect(box.querySelector("input")).toBe(field)
  await arrive()
  await act(async () => root.render(<App label="Email" />))
  expect(box.querySelector("input")).toBe(field)
  expect(field!.getAttribute("aria-label")).toBe("Email")
  expect(load).toHaveBeenCalledTimes(1)
  expect(onRecoverableError).not.toHaveBeenCalled()
  expect(errors).not.toHaveBeenCalled()
  act(() => root.unmount())
})

test("takes over a page of the server with the part that is given for it, and loads its own file anywhere else", async () => {
  const { load, Part } = file()
  const Given = later(load, undefined, () => <p>From the server</p>)
  const { prelude } = await prerender(<Given label="Name" />)
  const box = document.body.appendChild(document.createElement("div"))
  box.innerHTML = await new Response(prelude).text()
  let root!: ReturnType<typeof hydrateRoot>
  await act(async () => void (root = hydrateRoot(box, <Given label="Name" />)))
  expect(box.textContent).toBe("From the server")
  expect(load).not.toHaveBeenCalled()
  act(() => root.unmount())
  render(<><Given label="Name" /><Part label="Email" /></>)
  expect(load).toHaveBeenCalledTimes(2)
})
