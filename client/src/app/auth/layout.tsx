import { AuthPanel, GoBackButton } from "@/features/auth"
import "@/features/auth/styles.css"

// Auth pages: the form column on the left, the visual panel on the right from lg
const AuthLayout = ({ children }: LayoutProps<"/auth">) => {
  return (
    <main className="grid w-full flex-1 lg:grid-cols-2">
      <div className="flex flex-col gap-group px-page py-page">
        <div className="self-start">
          <GoBackButton />
        </div>
        <div className="flex flex-1 justify-center items-center w-full ">
          {children}
        </div>
      </div>
      <AuthPanel />
    </main>
  )
}

export default AuthLayout
