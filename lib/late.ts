import * as React from "react"

/**
 * Shows something only when a wait lasts. A spinner that is there for two pictures looks like a
 * mistake, and makes its button wide and small again, so a quick answer shows none.
 */
export function Late({ children }: { children: React.ReactNode }) {
  const [late, setLate] = React.useState(false)
  React.useEffect(() => {
    const timer = setTimeout(() => setLate(true), 150)
    return () => clearTimeout(timer)
  }, [])
  return late ? children : null
}
