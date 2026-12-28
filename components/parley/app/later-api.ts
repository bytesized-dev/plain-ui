import type { ParleyApi } from "@/components/parley/app/api"

/** An api that is fetched on its first call, so a page does not wait for its code and its sample data. */
export function laterApi(fetchApi: () => Promise<ParleyApi>): ParleyApi {
  let api: Promise<ParleyApi> | undefined
  /* A fetch that failed is tried again with the next call. */
  const get = () => (api ??= fetchApi().catch((error) => ((api = undefined), Promise.reject(error))))
  const watch: NonNullable<ParleyApi["watch"]> = (onChange) => {
    let stop: (() => void) | undefined
    let over = false
    get().then((found) => !over && (stop = found.watch?.(onChange)), () => {})
    return () => {
      over = true
      stop?.()
    }
  }
  const call =
    (name: keyof ParleyApi) =>
    async (...given: unknown[]) => {
      const found = await get()
      return (found[name] as (...given: unknown[]) => unknown).apply(found, given)
    }
  return new Proxy({ watch } as ParleyApi, { get: (own, name: keyof ParleyApi) => own[name] ?? call(name) })
}
