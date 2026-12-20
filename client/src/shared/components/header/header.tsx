import { Banner } from "./banner"
import { DesktopNav } from "./desktop-nav"

/**
 * Sticky landing header (D26): glass banner (D29) + solid navbar.
 */
export const Header = () => {
  return (
 <header className={'sticky top-0 z-20 w-full h-fit flex flex-col'}>
  <Banner />
  <DesktopNav/>
 </header>

  )
}

