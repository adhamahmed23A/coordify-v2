import Link from "next/link"
import { ArrowUp } from "lucide-react"

import { FadeUp } from "@/shared/components/animations/fade-up"
import { ThemeToggle } from "@/shared/components/theme-toggle"
import { GithubIcon } from "@/shared/icons/brands/github-icon"
import { Logo } from "@/shared/icons/logo"
import { buttonVariants } from "@/shared/ui/button"

import { FooterWordmark } from "./footer-wordmark"

const FOOTER_CONTENT = {
  home: { label: "Coordify home", href: "#" },
  tagline: "Requirements in, system design out. Your whole team on one live canvas.",
  github: { label: "Coordify on GitHub", href: "https://github.com/adhamahmed23A" },
  navLabel: "Footer",
  columns: [
    {
      id: "footer-product",
      title: "Product",
      links: [
        { label: "Features", href: "#features" },
        { label: "How it works", href: "#how-it-works" },
        { label: "Workspace", href: "#workspace" },
        { label: "Pricing", href: "#pricing" },
      ],
    },
    {
      id: "footer-account",
      title: "Account",
      links: [
        { label: "Sign in", href: "/auth/sign-in" },
        { label: "Get started", href: "/auth/sign-up" },
      ],
    },
  ],
  // A fixed year: with cacheComponents, reading the date while rendering would make the footer dynamic
  copyright: "© 2026 Coordify. A demo project.",
  backToTop: { label: "Back to top", href: "#" },
  wordmark: "Coordify",
} as const

/**
 * Landing footer (ADR-0039), rendered by the (marketing) layout after <main>.
 * Top: the brand (logo, tagline, GitHub) beside the link columns. Then a bar
 * with the copyright, the theme toggle and a back-to-top link. Last, the large
 * outlined wordmark, cut by the page's bottom edge.
 */
export function Footer() {
  const { home, tagline, github, navLabel, columns, copyright, backToTop, wordmark } = FOOTER_CONTENT

  return (
    // A flat surface change sets it apart from the last section (D11), instead of a border
    <footer className="mt-group flex w-full flex-col gap-group border-t px-page pt-section">
      <div className="grid grid-cols-2 gap-group lg:grid-cols-4">
        <FadeUp inView className="col-span-2 flex flex-col items-start gap-stack">
          <Link href={home.href} aria-label={home.label}>
            <Logo />
          </Link>
          <p className="max-w-80 text-base text-pretty text-muted-foreground">{tagline}</p>
          <a
            href={github.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={github.label}
            className={buttonVariants({ variant: "ghost", size: "icon", className: "text-muted-foreground" })}
          >
            <GithubIcon />
          </a>
        </FadeUp>

        <nav aria-label={navLabel} className="col-span-2 grid grid-cols-2 gap-group">
          {columns.map(({ id, title, links }, index) => (
            <FadeUp key={id} inView step={index + 1} className="flex flex-col gap-stack">
              <p id={id} className="text-caption font-medium">
                {title}
              </p>
              <ul aria-labelledby={id} className="flex flex-col gap-field">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link href={href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </FadeUp>
          ))}
        </nav>
      </div>

      <FadeUp
        inView
        step={columns.length + 1}
        className="flex items-center justify-between gap-inline border-t pt-stack text-caption text-muted-foreground"
      >
        <p>{copyright}</p>
        <div className="flex items-center gap-inline">
          <ThemeToggle />
          <Link href={backToTop.href} className={buttonVariants({ variant: "ghost", size: "sm", className: "text-muted-foreground" })}>
            {backToTop.label}
            <ArrowUp aria-hidden="true" />
          </Link>
        </div>
      </FadeUp>

      <FooterWordmark text={wordmark} />
    </footer>
  )
}
