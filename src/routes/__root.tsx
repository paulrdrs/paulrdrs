import {
  createRootRoute,
  HeadContent,
  Scripts,
  useLocation
} from "@tanstack/react-router"
import type { ReactNode } from "react"
import { NotFoundPage } from "../components/NotFoundPage"
import { savedEditsGateScript } from "../editor/savedEditsGate"
import { profile } from "../profile"
import stylesheetUrl from "../styles.css?url"

const siteUrl = "https://paulrdrs.com"

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: profile.name },
      { name: "description", content: profile.description },
      { property: "og:type", content: "profile" },
      { property: "og:title", content: profile.name },
      { property: "og:description", content: profile.description },
      { property: "og:url", content: siteUrl },
      {
        property: "og:image",
        content: `${siteUrl}${profile.portrait.socialSrc}`
      }
    ],
    links: [
      { rel: "canonical", href: siteUrl },
      { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "stylesheet", href: stylesheetUrl }
    ],
    scripts: [{ children: savedEditsGateScript }]
  }),
  notFoundComponent: NotFound,
  shellComponent: RootDocument
})

function NotFound() {
  const path = useLocation({ select: (location) => location.pathname })

  return <NotFoundPage path={path} />
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
