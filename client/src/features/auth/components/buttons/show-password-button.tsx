'use client'
import { InputGroupButton } from "@/shared/ui/input-group"
import { EyeIcon, EyeOffIcon } from "lucide-react"

const SHOW_PASSWORD_BUTTON_CONTENT = {
  showLabel: "Show password",
  hideLabel: "Hide password",
} as const

type ShowPasswordButtonProps = {
  isVisible: boolean
  onToggle: () => void
  // id of the password input this button reveals
  inputId: string
}

// Eye button at the end of a password input: switches the input between hidden and plain text
export function ShowPasswordButton({ isVisible, onToggle, inputId }: ShowPasswordButtonProps) {
  const { showLabel, hideLabel } = SHOW_PASSWORD_BUTTON_CONTENT
  return (
    <InputGroupButton
      size="icon-xs"
      aria-label={isVisible ? hideLabel : showLabel}
      aria-controls={inputId}
      onClick={onToggle}
    >
      {isVisible ? <EyeOffIcon /> : <EyeIcon />}
    </InputGroupButton>
  )
}
