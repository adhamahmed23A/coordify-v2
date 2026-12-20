'use client'
import { GithubIcon } from "@/shared/icons/brands/github-icon"
import { GoogleIcon } from "@/shared/icons/brands/google-icon"
import { Button } from "@/shared/ui/button"

const SOCIAL_BUTTONS_CONTENT = {
  socialButtons: {
    google: {
      label: "Continue with Google",
      provider: "google",
      icon: GoogleIcon,
    },
    github: {
      label: "Continue with GitHub",
      provider: "github",
      icon: GithubIcon,
    },
  },
} as const

type SocialProvider = keyof typeof SOCIAL_BUTTONS_CONTENT.socialButtons

export function SocialButtons() {
  const { socialButtons } = SOCIAL_BUTTONS_CONTENT
  const handleSocialButtonClick = (provider: SocialProvider) => {
    console.log(provider)
  }
  return (
    <div className="auth-button-pair">
      {Object.values(socialButtons).map(({ icon: Icon, label, provider }) => (
        <Button
          type="button"
          variant="outline"
          key={provider}
          onClick={() => handleSocialButtonClick(provider)}
        >
          <Icon />
          {label}
        </Button>
      ))}
    </div>
  )
}
