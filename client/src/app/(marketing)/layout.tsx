import { Header } from "@/shared/components/header/header"

const MarketingLayout = ({children}:LayoutProps<'/'>) => {
  return (
    <>
      <Header/>
      <main>{children}</main>
    </>
  )
}

export default MarketingLayout
