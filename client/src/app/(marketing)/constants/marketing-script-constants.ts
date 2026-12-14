import { MOTION } from "@/shared/lib/motion"

/*
 * Marketing landing: timings shared by the scripted illustrations (ADR-0029,
 * ADR-0034), so every card paces the same way.
 */

/*
 * The end-of-round fade, in ms: --duration-base, the length of the CSS fades
 * a script waits for (.how-scene, .features-chat-messages, the canvas stage,
 * the upload list) before its next round starts.
 * Used by: Features (chat, upload and canvas cards), How it works (every step)
 */
export const MARKETING_SCRIPT_FADE_MS = MOTION.duration.base * 1000

/*
 * A person typing (Magic UI TypingAnimation): ms per character, then a short
 * beat before the script moves on.
 * Used by: Features (chat card), How it works (setup step)
 */
export const MARKETING_TYPING = { speed: 28, settle: 300 } as const
