'use client'
import Link from "next/link"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/shared/ui/input-group"
import type { LucideIcon } from "lucide-react"
import { useState, type ComponentProps, type InputHTMLAttributes } from "react"
import { Control, Controller, FieldValues, Path } from "react-hook-form"
import { ShowPasswordButton } from "../buttons/show-password-button"

// One field's content, as written in a form's content object (e.g. SIGN_UP_FORM_CONTENT.fields)
export type AuthFieldConfig<T extends FieldValues> = {
  label: string
  id: Path<T>
  // 'password' adds the show/hide button
  type: InputHTMLAttributes<HTMLInputElement>["type"]
  // Lets browsers and password managers fill the field (e.g. 'email', 'new-password')
  autoComplete: InputHTMLAttributes<HTMLInputElement>["autoComplete"]
  description?: string
  placeholder: string
  icon?: LucideIcon
  align?: ComponentProps<typeof InputGroupAddon>["align"]
  // A link on the label's row, aligned right (e.g. sign-in's "Forgot password?")
  labelLink?: { label: string; href: string }
}

type AuthFormFieldProps<T extends FieldValues> = {
  control: Control<T, unknown, T>
  field: AuthFieldConfig<T>
}

export function AuthFormField<T extends FieldValues>({ control, field: config }: AuthFormFieldProps<T>) {
  const { label, id, type, autoComplete, description, placeholder, align, icon: Icon, labelLink } = config
  const isPassword = type === "password"
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  const descriptionId = `${id}-description`
  const errorId = `${id}-error`

  return (
    <Controller
      name={id}
      control={control}
      render={({ field, fieldState }) => {
        // Screen readers read the hint, or the error that replaces it, after the label
        const describedBy = [description && !fieldState.invalid && descriptionId, fieldState.invalid && errorId]
          .filter(Boolean)
          .join(" ")

        return (
          <Field data-invalid={fieldState.invalid}>
        
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <InputGroup>
              <InputGroupInput
                {...field}
                id={id}
                type={isPassword && isPasswordVisible ? "text" : type}
                autoComplete={autoComplete}
                placeholder={placeholder}
                aria-invalid={fieldState.invalid}
                aria-describedby={describedBy || undefined}
              />
              {Icon && (
                <InputGroupAddon align={align}>
                  <Icon />
                </InputGroupAddon>
              )}
              {isPassword && (
                <InputGroupAddon align="inline-end">
                  <ShowPasswordButton
                    isVisible={isPasswordVisible}
                    onToggle={() => setIsPasswordVisible((visible) => !visible)}
                    inputId={id}
                  />
                </InputGroupAddon>
              )}
            </InputGroup>
            {labelLink&& (
              <div className="flex justify-end ">
                <Link href={labelLink.href} className="text-caption text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                  {labelLink.label}
                </Link>
              </div>
            )}
            {description && !fieldState.invalid && (
              <FieldDescription id={descriptionId}>{description}</FieldDescription>
            )}
            {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
          </Field>
        )
      }}
    />
  )
}
