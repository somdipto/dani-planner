// Dani Planner - backend functions for the Rovo agent actions.
// All Jira access goes through api.asUser() so the acting user's own
// permissions are enforced by Jira; the app cannot see or create anything
// the user could not see or create themselves.
import api, { route } from '@forge/api';

// Convert plain text (one paragraph per line) into Atlassian Document Format,
// which is what the Jira issue create endpoint expects for descriptions.
function textToAdf(text) {
  const paragraphs = String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => ({
      type: 'paragraph',
      content: [{ type: 'text', text: line }],
    }));
  return {
    type: 'doc',
    version: 1,
    content: paragraphs.length > 0 ? paragraphs : [{ type: 'paragraph' }],
  };
}

// Read a Jira error response into a short, human-readable message.
async function jiraError(response) {
  try {
    const body = await response.json();
    const messages = []
      .concat(body.errorMessages || [])
      .concat(Object.values(body.errors || {}));
    return messages.join('; ') || `Jira returned status ${response.status}`;
  } catch (e) {
    return `Jira returned status ${response.status}`;
  }
}

// GET action: search existing issues in the project so the agent can ground
// the plan in current work and point out duplicates before drafting.
export async function searchProjectWork(payload) {
  const { projectKey, keywords } = payload;
  const terms = String(keywords)
    .split(/\s+/)
    .filter((word) => word.length > 2)
    .slice(0, 5);
  const textQuery = terms.length > 0 ? ` AND text ~ "${terms.join(' ')}"` : '';
  const jql = `project = ${projectKey}${textQuery} ORDER BY updated DESC`;

  const response = await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jql,
      maxResults: 10,
      fields: ['summary', 'status', 'issuetype'],
    }),
  });

  if (!response.ok) {
    return { error: await jiraError(response) };
  }

  const data = await response.json();
  const issues = (data.issues || []).map((issue) => ({
    key: issue.key,
    type: issue.fields.issuetype.name,
    status: issue.fields.status.name,
    summary: issue.fields.summary,
  }));
  return { projectKey, count: issues.length, issues };
}

// Shared issue creation helper used by the epic and story actions.
async function createIssue(projectKey, issueType, summary, description, parentKey) {
  const fields = {
    project: { key: projectKey },
    issuetype: { name: issueType },
    summary,
    description: textToAdf(description),
  };
  if (parentKey) {
    fields.parent = { key: parentKey };
  }

  const response = await api.asUser().requestJira(route`/rest/api/3/issue`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields }),
  });

  if (!response.ok) {
    return { error: await jiraError(response) };
  }

  const data = await response.json();
  return { key: data.key, id: data.id };
}

// POST action: create the epic. The agent's prompt gates this behind explicit
// user approval of the draft plan.
export async function createEpic(payload) {
  const { projectKey, summary, description } = payload;
  const result = await createIssue(projectKey, 'Epic', summary, description);
  if (result.error) {
    return result;
  }
  return { epicKey: result.key, summary };
}

// POST action: create one story under the approved epic, with acceptance
// criteria appended to the description.
export async function createStory(payload) {
  const { projectKey, epicKey, summary, description, acceptanceCriteria } = payload;
  const criteria = String(acceptanceCriteria || '')
    .split('\n')
    .map((line) => line.trim().replace(/^[-*\d.)\s]+/, ''))
    .filter((line) => line.length > 0);
  const fullDescription =
    description +
    '\n\nAcceptance criteria:\n' +
    criteria.map((line) => `- ${line}`).join('\n');

  const result = await createIssue(projectKey, 'Story', summary, fullDescription, epicKey);
  if (result.error) {
    return result;
  }
  return { storyKey: result.key, epicKey, summary };
}
