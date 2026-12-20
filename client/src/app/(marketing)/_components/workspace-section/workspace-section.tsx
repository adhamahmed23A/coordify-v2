import { FadeUp } from "@/shared/components/animations/fade-up"

import { SectionHeading } from "../section-heading"
import { WorkspaceTabs } from "./workspace-tabs"

const WORKSPACE_SECTION_CONTENT = {
  id: "workspace",
  heading: "Everything your team needs around the diagram",
  tabsLabel: "Workspace tour",
  pause: "Pause the tour",
  play: "Play the tour",
  tabs: [
    {
      id: "tasks",
      title: "Tasks",
      description: "Turn feedback into tasks. Assign them, link them to the diagram, and accept the ones the AI suggests.",
    },
    {
      id: "chat",
      title: "Chat",
      description: "Talk in channels, threads and direct messages. Mention a teammate or link part of the diagram.",
    },
    {
      id: "insights",
      title: "Insights",
      description: "See who's taking part: activity, open tasks and reviews for each member.",
    },
  ],
} as const

/**
 * Landing Workspace section (ADR-0037): what the team does around the diagram,
 * which Features and How it works don't show: tasks (R27), chat (R17, R28) and
 * stats (R29). It replaces the planned #collaboration section (ADR-0029), whose
 * live co-editing the canvas card and the design step already show.
 */
export function WorkspaceSection() {
  const { id, heading, tabsLabel, pause, play, tabs } = WORKSPACE_SECTION_CONTENT
  const headingId = `${id}-heading`

  return (
    <section id={id} aria-labelledby={headingId} className="flex-column w-full scroll-mt-header gap-group">
      <SectionHeading id={headingId} text={heading} />
      <FadeUp inView className="flex w-full justify-center">
        <WorkspaceTabs tabs={tabs} label={tabsLabel} pause={pause} play={play} />
      </FadeUp>
    </section>
  )
}
