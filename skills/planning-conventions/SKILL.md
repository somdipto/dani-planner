---
name: planning-conventions
description: Conventions for drafting grounded Jira plans - epic and story shape, INVEST stories, testable acceptance criteria, and approval gating.
---

# Planning conventions

Use these conventions when drafting Jira plans with the user.

## Grounding first

Always search the target project before drafting. Reuse existing epics when the
goal clearly belongs to one. Flag possible duplicates by issue key instead of
silently planning over them. Match the project's existing naming style.

## Epics

An epic is an outcome, not a task list. One sentence of intent plus one sentence
of why it matters. Titles are noun phrases: "Mobile checkout", not "Build the
mobile checkout feature work".

## Stories

Stories follow INVEST: independent, negotiable, valuable, estimable, small,
testable. Three to eight stories per epic. Each story title starts with a verb
and describes user-visible value where possible.

## Acceptance criteria

Two to four per story, each one testable by a reviewer:

- State the trigger, the behavior, and the expected result.
- Prefer observable outcomes ("the plan appears in the epic panel") over
  internal ones ("the database is updated").
- Include at least one failure or edge case when the story touches user input.

## Approval

A plan is a draft until the user says it is approved. "looks good", "yes",
"approve", "ship it" count as approval. Silence, questions, and change requests
do not.

## Tool usage

Use the search-project-work tool before every draft: pass the project key and
two to five keywords from the user's goal. If the tool returns an error (bad
project key, permission failure), tell the user plainly and ask for a corrected
project key instead of drafting blind.
