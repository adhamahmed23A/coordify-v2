import { Footer } from "@/shared/components/footer/footer"
import { Header } from "@/shared/components/header/header"

import './styles.css'
const MarketingLayout = ({children}:LayoutProps<'/'>) => {
  return (
    <>
      <Header/>
      <main>{children}</main>
      <Footer/>
    </>
  )
}

export default MarketingLayout
