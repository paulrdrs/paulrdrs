import { pageElementIds } from "../editor/pageElements"
import { BufferPage } from "./BufferPage"
import { StaticBuffer } from "./StaticBuffer"
import { StatusLine } from "./StatusLine"

/**
 * Static HTML and CSS only: React renders it at build time and never runs in
 * the browser. On desktop, the client entry swaps the buffer for the editor.
 */
export const ProfilePage = () => {
  return (
    <BufferPage statusLine={<StatusLine />}>
      <div id={pageElementIds.staticBuffer}>
        <StaticBuffer />
      </div>
      <div id={pageElementIds.editor} />
    </BufferPage>
  )
}
