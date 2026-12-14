"use client"

import { useState } from "react"
import Link from "next/link"
import { Menu, X } from "lucide-react"

import { Logo } from "@/shared/icons/logo"
import { cn } from "@/shared/lib/utils"
import { Button, buttonVariants } from "@/shared/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/sheet"

const MOBILE_NAV_CONTENT = {
  openLabel: "Open menu",
  closeLabel: "Close menu",
  title: "Menu",
  themeLabel: "Theme",
  links: [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how-it-works" },
    { label: "Workspace", href: "#workspace" },
    { label: "Pricing", href: "#pricing" },
  ],
  buttons: [
    { label: "Sign in", href: "/auth/sign-in", variant: "ghost" },
    { label: "Get started now", href: "/auth/sign-up", variant: "default" },
  ],
} as const


export function MobileNav() {
  const { openLabel, closeLabel, title, links, buttons } = MOBILE_NAV_CONTENT
  // Controlled, so links stay real links and still close the sheet
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
      <Sheet open={open} onOpenChange={setOpen}  >
        <SheetTrigger 
          render={<Button variant="ghost" size="icon" aria-label={openLabel} className="lg:hidden" />}
        >
          <Menu />
        </SheetTrigger>
        <SheetContent showCloseButton={false} side="top">
          <SheetHeader className="h-navbar flex-row justify-between items-center px-page py-0">
           <Link href={'#'} onClick={close}>
<Logo />
</Link>
            <SheetTitle className="sr-only">{title}</SheetTitle>
            <SheetClose render={<Button variant="ghost" size="icon" aria-label={closeLabel} />}>
              <X />
            </SheetClose>

          </SheetHeader>

          <ul className="flex flex-col px-page gap-inline">
            {links.map(({ label, href }) => (
              <li key={label}>
                <Link
                  href={href}
                  onClick={close}
                  className={buttonVariants({variant:"ghost",className:"text-muted-foreground"})}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>

         

          <SheetFooter className="px-page">
            {buttons.map(({ label, href, variant }) => (
              <Link
                key={label}
                href={href}
                onClick={close}
                className={cn(buttonVariants({ variant }), "w-full")}
              >
                {label}
              </Link>
            ))}
          </SheetFooter>
        </SheetContent>
      </Sheet>
  )
}
