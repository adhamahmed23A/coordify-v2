"use client"

import { useEffect, useRef, useState } from "react"
import { Check, FileText, Image as ImageIcon, Upload, type LucideIcon } from "lucide-react"

import { cn } from "@/shared/lib/utils"
import { Badge } from "@/shared/ui/badge"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/shared/ui/card"
import { Progress } from "@/shared/ui/progress"

import { MARKETING_SCRIPT_FADE_MS } from "../../constants/marketing-script-constants"
import { useBeatScript } from "../../hooks/use-beat-script"

/* Files attached to the requirements chat as context (R26) */
const UPLOAD_ILLUSTRATION_CONTENT = {
  title: "Context files",
  // The header badge counts the files added so far ("2 attached")
  attached: "attached",
  drop: "Drop files here",
  added: "Added",
  files: [
    { name: "requirements.pdf", size: "240 KB", kind: "document" },
    { name: "booking-flow.png", size: "1.2 MB", kind: "image" },
  ],
} as const

type UploadFile = (typeof UPLOAD_ILLUSTRATION_CONTENT.files)[number]
const FILE_ICON: Record<UploadFile["kind"], LucideIcon> = { document: FileText, image: ImageIcon }

/*
 * The script, about 8s per round. For each file: it drops into the zone (the
 * zone lights up) → it joins the list and uploads → it's added. After the
 * second file the list holds, fades out, and the round starts again.
 */
const SCRIPT = [
  { beat: "idle", ms: 500 },
  { beat: "drop1", ms: 700 },
  { beat: "upload1", ms: 1300 },
  { beat: "done1", ms: 900 },
  { beat: "drop2", ms: 700 },
  { beat: "upload2", ms: 1300 },
  { beat: "done2", ms: 2600 },
  { beat: "fading", ms: MARKETING_SCRIPT_FADE_MS }, // matches the list's CSS fade
] as const

type Beat = (typeof SCRIPT)[number]["beat"]

/* Each file's own beats: when it drops, uploads and is done */
const FILE_BEATS: { drop: Beat; upload: Beat; done: Beat }[] = [
  { drop: "drop1", upload: "upload1", done: "done1" },
  { drop: "drop2", upload: "upload2", done: "done2" },
]

/* Under reduced motion: one still frame with both files added */
const STILL_BEAT = "done2" satisfies Beat

type FileState = "hidden" | "dropping" | "uploading" | "done"

/* `reached` comes from useBeatScript: whether the script is at a beat or past it */
function fileState(file: number, reached: (beat: Beat) => boolean): FileState {
  const { drop, upload, done } = FILE_BEATS[file]
  if (reached(done)) return "done"
  if (reached(upload)) return "uploading"
  if (reached(drop)) return "dropping"
  return "hidden"
}

/*
 * The upload bar (shadcn Progress) fills from 0 to 100 as the row mounts.
 * The fill time is set in CSS (.features-upload-progress).
 */
function UploadProgress() {
  const [value, setValue] = useState(0)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setValue(100))
    return () => cancelAnimationFrame(frame)
  }, [])
  return <Progress value={value} className="features-upload-progress" />
}

function FileRow({ name, size, kind, state, still }: UploadFile & { state: FileState; still: boolean }) {
  const Icon = FILE_ICON[kind]
  const done = state === "done"

  return (
    <li className={cn("grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-inline text-caption", !still && "marketing-appear")}>
      <span className="flex size-8 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-4">
        <Icon />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-medium">{name}</span>
        <span className="flex h-4 items-center text-muted-foreground">
          {done ? size : <UploadProgress />}
        </span>
      </span>
      {done && (
        <Badge variant="secondary" className={cn(!still && "marketing-appear")}>
          <Check data-icon="inline-start" />
          {UPLOAD_ILLUSTRATION_CONTENT.added}
        </Badge>
      )}
    </li>
  )
}

/**
 * Upload card illustration (ADR-0029): files dropped into the requirements chat
 * as context (R26). A file chip falls into the drop zone, which lights up; the
 * file joins the list, uploads (shadcn Progress) and is marked added. Two files
 * play in turn. It runs only while on screen (it restarts on return) and shows
 * both files added under reduced motion.
 */
export function UploadIllustration() {
  const { title, attached, drop, files } = UPLOAD_ILLUSTRATION_CONTENT
  const ref = useRef<HTMLDivElement>(null)
  // Each round remounts the list (keyed on round), so the rows animate in again
  const { reducedMotion, step, reached, round } = useBeatScript(ref, SCRIPT, STILL_BEAT)

  const states = files.map((_, index) => fileState(index, reached))
  const droppingIndex = states.indexOf("dropping")
  const dropping = droppingIndex === -1 ? null : files[droppingIndex]
  const DroppingIcon = dropping ? FILE_ICON[dropping.kind] : null
  const added = states.filter((state) => state === "done").length

  return (
    <div ref={ref} className="h-full">
      <Card size="sm" className="marketing-frameless">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardAction>
            <Badge variant="outline">
              {added} {attached}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="marketing-panel-content-stacked">
          {/* The drop zone lights up while a file lands in it */}
          <div
            className="relative flex min-h-18 flex-1 items-center justify-center rounded-lg border border-dashed text-caption text-muted-foreground transition-[border-color,background-color,color] duration-(--duration-base) ease-out data-active:border-primary data-active:bg-primary/5 data-active:text-foreground"
            data-active={dropping ? "" : undefined}>
            {dropping && DroppingIcon ? (
              <Badge key={dropping.name} variant="outline" className="animate-in fade-in slide-in-from-top-6 fill-mode-both duration-(--duration-slow) ease-out">
                <DroppingIcon data-icon="inline-start" />
                {dropping.name}
              </Badge>
            ) : (
              <span className="flex items-center gap-icon">
                <Upload className="size-4" />
                {drop}
              </span>
            )}
          </div>
          <ul
            key={round}
            className="flex min-h-18 flex-col gap-inline transition-opacity duration-(--duration-base) ease-out data-fading:opacity-0"
            data-fading={step.beat === "fading" ? "" : undefined}>
            {files.map((file, index) =>
              states[index] === "hidden" || states[index] === "dropping" ? null : (
                <FileRow key={file.name} {...file} state={states[index]} still={reducedMotion} />
              ),
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
