"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

import BlurText from "@/shared/components/animations/blur-text"
import LatticeLoader from "@/shared/components/animations/lattice-loader"
import { TypingAnimation } from "@/shared/components/animations/typing-animation"
import { useOnScreenMotion } from "@/shared/hooks/use-on-screen-motion"
import { Badge } from "@/shared/ui/badge"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"

import { AiAvatar } from "../ai-avatar"
import { MARKETING_PROJECT_NAME } from "../../constants/marketing-project-constants"
import { MARKETING_AI_STREAM, MARKETING_AI_THINKING_LOADER, MARKETING_AI_THINKING_MS } from "../../constants/marketing-ai-voice-constants"
import { MARKETING_SCRIPT_FADE_MS, MARKETING_TYPING } from "../../constants/marketing-script-constants"

/*
 * Two exchanges about the same project, played in turn. The transcript is the
 * requirements (R24), so there is no summary or extracted list.
 */
const CHAT_ILLUSTRATION_CONTENT = {
  title: "Requirements chat",
  project: MARKETING_PROJECT_NAME,
  thinking: "Thinking",
  exchanges: [
    {
      user: "Customers should book a table online and get a reminder the day before.",
      reply: "Got it. Should staff approve each booking, or is it confirmed right away?",
    },
    {
      user: "Only managers can change opening hours.",
      reply: "Noted. Should managers get an email when someone books outside those hours?",
    },
  ],
} as const

/*
 * The script of one exchange (ADR-0029, ADR-0030):
 * idle → the user's message is typed → pause → AI thinking → AI reply resolves →
 * hold → fade out → the next exchange.
 * "user" lasts as long as its typing; "reply" ends when its BlurText finishes;
 * the other steps are timed.
 */
type Step = "idle" | "user" | "userDone" | "thinking" | "reply" | "replyDone" | "fading"


const TIMED_STEPS: Partial<Record<Step, { ms: number; next: Step }>> = {
  idle: { ms: 300, next: "user" },
  userDone: { ms: 500, next: "thinking" },
  thinking: { ms: MARKETING_AI_THINKING_MS, next: "reply" },
  replyDone: { ms: 3500, next: "fading" },
  // Matches the CSS fade on .features-chat-messages (--duration-base)
  fading: { ms: MARKETING_SCRIPT_FADE_MS, next: "idle" },
}

function UserMessage({ children }: { children: ReactNode }) {
  return (
    <li className="flex justify-end">
      <div className="features-chat-bubble bg-secondary text-secondary-foreground">{children}</div>
    </li>
  )
}

function AiMessage({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-inline">
      <AiAvatar />
      <div className="features-chat-bubble border">{children}</div>
    </li>
  )
}

/**
 * Requirements chat card illustration (ADR-0029, ADR-0030): a short chat that
 * plays two exchanges in turn. The person's message is typed (TypingAnimation),
 * the AI "thinks" first (LatticeLoader), then its reply resolves word by word
 * (BlurText), the same AI voice as the AI card (ai-voice.ts). It runs only while
 * on screen, restarting the current exchange when it comes back, and shows a
 * still, finished exchange under reduced motion.
 */
export function ChatIllustration() {
  const { title, project, thinking, exchanges } = CHAT_ILLUSTRATION_CONTENT
  const ref = useRef<HTMLDivElement>(null)
  const [exchange, setExchange] = useState(0)
  const [step, setStep] = useState<Step>("idle")

  // Leaving the screen restarts the current exchange, so it plays from the top when it's back
  const { reducedMotion, running } = useOnScreenMotion(ref, { onStop: () => setStep("idle") })

  const { user, reply } = exchanges[reducedMotion ? 0 : exchange]

  useEffect(() => {
    // Typing time depends on the message, so "user" is timed from its length
    const timed: { ms: number; next: Step } | undefined =
      step === "user" ? { ms: user.length * MARKETING_TYPING.speed + MARKETING_TYPING.settle, next: "userDone" } : TIMED_STEPS[step]
    if (!running || !timed) return

    const timer = window.setTimeout(() => {
      if (step === "fading") setExchange((current) => (current + 1) % exchanges.length)
      setStep(timed.next)
    }, timed.ms)
    return () => window.clearTimeout(timer)
  }, [step, running, exchanges.length, user])
  const showReply = step === "reply" || step === "replyDone" || step === "fading"

  return (
    <div ref={ref} className="h-full">
      <Card size="sm" className="marketing-frameless">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardAction>
            <Badge variant="outline">{project}</Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="marketing-panel-content">
          {reducedMotion ? (
            <ul className="features-chat-messages">
              <UserMessage>
                <p className="text-caption">{user}</p>
              </UserMessage>
              <AiMessage>
                <p className="text-caption">{reply}</p>
              </AiMessage>
            </ul>
          ) : (
            <ul className="features-chat-messages" data-fading={step === "fading" ? "" : undefined}>
              {step !== "idle" && (
                <UserMessage>
                  {/* The person types; the AI's reply resolves differently (BlurText), so the two voices read apart */}
                  <TypingAnimation
                    key={`user-${exchange}`}
                    as="p"
                    className="text-caption"
                    duration={MARKETING_TYPING.speed}
                    startOnView={false}
                  >
                    {user}
                  </TypingAnimation>
                </UserMessage>
              )}
              {step === "thinking" && (
                <li className="flex items-center gap-inline text-muted-foreground">
                  <AiAvatar />
                  <LatticeLoader label={thinking} {...MARKETING_AI_THINKING_LOADER} />
                </li>
              )}
              {showReply && (
                <AiMessage>
                  <BlurText
                    key={`reply-${exchange}`}
                    text={reply}
                    {...MARKETING_AI_STREAM}
                    className="text-caption"
                    onAnimationComplete={() => setStep((current) => (current === "reply" ? "replyDone" : current))}
                  />
                </AiMessage>
              )}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
