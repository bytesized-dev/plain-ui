"use client"

import { VoteList } from "@/components/ui/vote-list"

export function FirstVotes() {
  return (
    <VoteList
      ideas={[
        { id: "a", title: "Open on Sundays", votes: 0 },
        { id: "b", title: "A class for children", votes: 0 },
        { id: "c", title: "Ship to Spain", votes: 0 },
      ]}
      onVote={() => {}}
    />
  )
}

export function VoteFails() {
  return (
    <VoteList
      ideas={[
        { id: "a", title: "Shared folders", votes: 12 },
        { id: "b", title: "Offline mode", votes: 12 },
      ]}
      onVote={async () => ({ error: "Sign in to vote." })}
    />
  )
}
