import { createCn } from "cn/config"

/*
 * cn (clsx + tailwind-merge in one package), taught the project's one custom
 * font size. Without it, `text-caption` reads as a text color, so a later color
 * class such as `text-muted-foreground` silently drops it (cn keeps the last
 * class of a conflicting group). Add any new --text-* token here too.
 */
export const cn = createCn({
  extend: { classGroups: { "font-size": [{ text: ["caption"] }] } },
})
