import { afterEach, describe, expect, it, vi } from "vitest"
import { pageElementIds } from "./editor/pageElements"

const mountEditor = vi.hoisted(() => vi.fn())

vi.mock("./editor/mountEditor", () => ({ mountEditor }))

type ClientPage = { hasBuffer: boolean; isDesktop: boolean }

const loadClientEntry = async ({ hasBuffer, isDesktop }: ClientPage) => {
  document.body.innerHTML = hasBuffer
    ? `<div id="${pageElementIds.staticBuffer}"></div>`
    : "<p>Not Found</p>"
  const matchMedia = vi.fn((query: string) => ({
    matches: isDesktop,
    media: query
  }))
  vi.stubGlobal("matchMedia", matchMedia)
  vi.resetModules()

  await import("./client")
  await vi.dynamicImportSettled()

  return matchMedia
}

describe("client entry", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    mountEditor.mockClear()
    document.body.innerHTML = ""
  })

  it("mounts the editor on desktops with a precise pointer", async () => {
    const matchMedia = await loadClientEntry({
      hasBuffer: true,
      isDesktop: true
    })

    expect(matchMedia).toHaveBeenCalledWith(
      "(pointer: fine) and (min-width: 768px)"
    )
    expect(mountEditor).toHaveBeenCalledOnce()
  })

  it("leaves phones and tablets with the static page", async () => {
    await loadClientEntry({ hasBuffer: true, isDesktop: false })

    expect(mountEditor).not.toHaveBeenCalled()
  })

  it("skips pages without the buffer, such as the 404 page", async () => {
    await loadClientEntry({ hasBuffer: false, isDesktop: true })

    expect(mountEditor).not.toHaveBeenCalled()
  })
})
