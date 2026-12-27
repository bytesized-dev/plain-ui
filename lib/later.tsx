"use client"

import * as React from "react"

type Part<Props> = React.ComponentType<Props>

const never = () => () => {}

/**
 * A part that comes in its own file, when it is first drawn. It takes the place of React.lazy, which
 * holds a part back for 0.3 s after the empty place was drawn, also when the file is already here.
 * This one shows as soon as the file is. `Loading` keeps its place until then, and gets the same props.
 * A file that does not load goes to the nearest error page, and drawing the part again asks once more.
 *
 * A page that the server draws has the part in it, and only React can take that over as it is. So there
 * it still is React.lazy, or `FromServer`, such as the same part with next/dynamic.
 */
export function later<Props extends object>(load: () => Promise<Part<Props> | { default: Part<Props> }>, Loading: Part<Props> = () => null, FromServer?: Part<Props>) {
  let here: Part<Props> | undefined
  let coming: Promise<Part<Props>> | undefined
  const get = () =>
    (coming ??= load().then(
      (file) => (here = "default" in file ? file.default : file),
      (error) => {
        coming = undefined
        throw error
      }
    ))
  const Drawn = FromServer ?? React.lazy(() => get().then((part) => ({ default: part })))

  return function Later(props: Props) {
    const [start] = React.useState(() => ({ onServer: false }))
    const onServer = React.useSyncExternalStore(never, () => start.onServer, () => (start.onServer = true))
    const [part, setPart] = React.useState(() => ({ is: here }))
    const [failed, setFailed] = React.useState<{ error: unknown }>()
    const missing = !onServer && !part.is
    /* Before the paint, so a file that is already here leaves no empty picture in between. */
    React.useLayoutEffect(() => {
      if (missing) get().then((is) => setPart({ is }), (error) => setFailed({ error }))
    }, [missing])
    if (failed) throw failed.error
    if (onServer) return <React.Suspense fallback={<Loading {...props} />}><Drawn {...props} /></React.Suspense>
    return part.is ? <part.is {...props} /> : <Loading {...props} />
  }
}
