"use client";

import { GitCommitIcon } from "@/components/icons/git-commit";
import { GitPullRequestIcon } from "@/components/icons/git-pull-request";
import { RocketIcon } from "@/components/icons/rocket";
import { Timeline, TimelineContent, TimelineDescription, TimelineDot, TimelineItem, TimelineTime, TimelineTitle } from "@/components/ui/timeline";

export default function TimelineDemo() {
  return (
    <Timeline className="max-w-[320px]">
      <TimelineItem>
        <TimelineDot tone="ok">
          <RocketIcon />
        </TimelineDot>
        <TimelineContent>
          <TimelineTitle>New version is live</TimelineTitle>
          <TimelineTime>Dec 22, 14:02</TimelineTime>
        </TimelineContent>
      </TimelineItem>
      <TimelineItem>
        <TimelineDot>
          <GitPullRequestIcon />
        </TimelineDot>
        <TimelineContent>
          <TimelineTitle>Pull request merged</TimelineTitle>
          <TimelineTime>Dec 22, 13:48</TimelineTime>
          <TimelineDescription>Select keeps its focus ring.</TimelineDescription>
        </TimelineContent>
      </TimelineItem>
      <TimelineItem>
        <TimelineDot>
          <GitCommitIcon />
        </TimelineDot>
        <TimelineContent>
          <TimelineTitle>3 commits pushed</TimelineTitle>
          <TimelineTime>Dec 21, 17:30</TimelineTime>
        </TimelineContent>
      </TimelineItem>
    </Timeline>
  );
}
