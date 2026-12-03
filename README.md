# Dani Planner

A Rovo agent for Jira that turns a plain-language goal into a real project plan: one epic plus a set of stories with testable acceptance criteria, grounded in the work your project already contains, and written to Jira only after you approve the draft.

Built for **Codegeist 2026**. Submission and demo: [devpost.com/software/dani-planner](https://devpost.com/software/dani-planner)

## The problem

Teams rarely stall on ideas. They stall turning a goal into concrete, owned work. Somebody has to read the project, decide what the epics and stories should be, write acceptance criteria, and type it all into Jira. The first pass is usually generic because it ignores what the project already contains.

## What it does

1. You open Rovo chat, pick the Dani Planner agent, and type a goal: "add offline mode so field crews can keep working without signal, in project MOBL."
2. The agent searches the named project's existing issues, so the plan builds on real work and flags overlap instead of planning over it.
3. It drafts one epic and three to eight stories, each with a short description and testable acceptance criteria, and shows you the full draft. Nothing is created yet.
4. You approve in chat. Rovo's own review cards confirm every write action on top of the agent's approval gate, so creating work takes two explicit yeses.
5. The agent creates the epic and stories in Jira, linked to the epic, and reports the issue keys.

## Demo video

[https://www.youtube.com/watch?v=ZkXQl7e8KX0](https://www.youtube.com/watch?v=ZkXQl7e8KX0) (1:47, narrated, real flow on a live Jira site)

## Screenshots

**Type the goal in Rovo chat**

![Goal typed in Rovo chat](docs/01-goal.png)

**The agent grounds on existing project work and drafts the plan**

![Draft plan with epic, stories and acceptance criteria](docs/02-draft-plan.png)

**Approval in chat, plus a Rovo review card on every write**

![Approval and review card](docs/03-approval.png)

**Issues created, keys reported in chat**

![Created epic and stories with keys](docs/04-created.png)

**The real result in Jira: epic MOBL-64 with linked child stories**

![Jira epic with child work items](docs/05-jira-epic.png)

**And in the issue navigator**

![Jira issue list](docs/06-jira-list.png)

## Install and try it

You need a Jira Cloud site with Rovo (Rovo is included on paid Jira plans and Atlassian demo sites; free developer instances do not have Rovo).

1. Open the installation link from the [Devpost submission](https://devpost.com/software/dani-planner) (it is the link given to judges; it installs the app on your site).
2. Approve the requested scopes (`read:jira-work`, `write:jira-work`) and pick your Jira site.
3. Open Rovo chat, open the agent browser, and select **Dani Planner**.
4. Type a goal and name a project, for example: `Turn this goal into a Jira plan in project PROJ: add offline mode for field crews.`
5. Review the draft, approve it, confirm the Rovo review cards, then open the epic it reports.

## Architecture

An [Atlassian Forge](https://developer.atlassian.com/platform/forge/) app, no infrastructure of our own:

- `rovo:agent` module: the agent definition and a strict workflow prompt (understand, ground, draft, wait for approval, create, report).
- `rovo:skill` module: planning conventions (INVEST stories, testable acceptance criteria, approval gating) so drafting stays consistent.
- Three custom Forge actions:
  - `search-project-work` (read): runs JQL against the named project and returns compact issue summaries for grounding, ranked by recent activity.
  - `create-epic` and `create-story` (write): create the approved plan through the Jira REST API v3.
- All Jira calls run **as the user** (`api.asUser()`) with OAuth scopes `read:jira-work` and `write:jira-work`. The agent can only read and create what the person talking to it already can.

## Honest limits

- Requires a Jira site with Rovo enabled; on sites without Rovo the agent cannot be reached.
- Plans one project at a time; cross-project plans are future work.
- Drafts are only as good as the goal you give it; vague goals get generic plans.
- It never creates, edits, or deletes anything without an explicit approval in the conversation.

## Privacy

See [PRIVACY.md](PRIVACY.md). The app stores no data outside Atlassian; goal text and search results live only inside the Rovo conversation.
