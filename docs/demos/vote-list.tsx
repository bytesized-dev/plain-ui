"use client"

import { VoteList } from "@/components/ui/vote-list"

export default function VoteListDemo() {
  return (
    <VoteList
      ideas={[
        { id: "a", title: "Dark mode for emails", votes: 128 },
        { id: "b", title: "Shared folders", votes: 128 },
        { id: "c", title: "Export to CSV", votes: 97 },
        { id: "d", title: "Keyboard shortcuts", votes: 97, voted: true },
        { id: "e", title: "Offline mode", votes: 41 },
      ]}
      onVote={() => new Promise<void>((done) => setTimeout(done, 500))}
    />
  )
}
