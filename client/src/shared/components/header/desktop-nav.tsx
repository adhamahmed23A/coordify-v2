import { Logo } from "@/shared/icons/logo"
import {  buttonVariants } from "@/shared/ui/button"
import Link from "next/link"
import { ThemeToggle } from "../theme-toggle"
import { MobileNav } from "./mobile-nav"

const DESKTOP_NAV_CONTENT={
links:[
  { label: "Features", href: "#features" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Collaboration", href: "#collaboration" },
      { label: "Pricing", href: "#pricing" },
],
button:{
      login: {
        label: "Sign in",
        href: '/sign-in',
        variant: "ghost",
      },
      signup: {
        label: "Get started now",
        href: '/sign-up',
        variant: "default",
      },
    }
}as const

export const DesktopNav = () => {
  const {button,links}=DESKTOP_NAV_CONTENT
  return (
 <nav className="w-full h-navbar px-page flex justify-between items-center bg-background">
 <div className="flex justify-center items-center gap-group">
{/**Logo */}
<Logo />
 {/**Nav Items (desktop only) */}
 <ul className="hidden lg:flex justify-center items-center">
  {links.map(({label,href})=>(
  <li key={label}>
<Link href={href} className={buttonVariants({ variant: "ghost",className:'text-muted-foreground'})}>{label}</Link>
  </li>
 ))}
 </ul>
 </div>
{/**Actions (desktop only) */}
<div className="hidden lg:flex justify-center items-center gap-inline">
  <ThemeToggle/>
   {Object.values(button).map(({href,label,variant})=>(
  <Link key={label} href={href} className={buttonVariants({variant})}>{label}</Link>
 ))}
</div>
<MobileNav />

 </nav>

  )
}
