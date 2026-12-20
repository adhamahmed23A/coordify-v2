/*
 * Marketing landing: the project team of the illustrations (ADR-0034). It
 * walks through every How it works step, so the four read as one story, and
 * Maya and Leo are also the two engineers on the Features canvas card. Each
 * person is always shown by name + presence color (D18); "You" is the Owner,
 * in your cursor's color on the canvas card (presence-7).
 * Used by: Features (canvas card), How it works (every step), the shared presence cursor
 */
export const MARKETING_TEAM = {
  you: {
    name: "You",
    initial: "Y",
    email: "you@acme.co",
    role: "Owner",
    fill: "fill-presence-7",
    background: "bg-presence-7",
    outline: "outline-presence-7",
  },
  nora: {
    name: "Nora",
    initial: "N",
    email: "nora@acme.co",
    role: "Requirements",
    fill: "fill-presence-9",
    background: "bg-presence-9",
    outline: "outline-presence-9",
  },
  maya: {
    name: "Maya",
    initial: "M",
    email: "maya@acme.co",
    role: "Engineer",
    fill: "fill-presence-5",
    background: "bg-presence-5",
    outline: "outline-presence-5",
  },
  leo: {
    name: "Leo",
    initial: "L",
    email: "leo@acme.co",
    role: "Engineer",
    fill: "fill-presence-2",
    background: "bg-presence-2",
    outline: "outline-presence-2",
  },
} as const

export type Person = keyof typeof MARKETING_TEAM
