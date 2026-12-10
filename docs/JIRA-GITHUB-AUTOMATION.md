# Jira + GitHub automation (FixNear)

This repository uses Jira project **FixNear** (key: `FIX`) and its existing workflow:

`À faire → En cours → Revue en cours → Terminé`

## What is automated

The GitHub Actions workflow at `.github/workflows/jira-sync.yml` updates a Jira issue when a branch or pull request references its key.

| GitHub event | Jira status |
| --- | --- |
| Push to a feature branch (excluding `main` and `dev`) | En cours |
| Pull request opened, reopened, synchronized, or marked ready for review (target: `dev` or `main`) | Revue en cours |
| Pull request merged into `dev` or `main` | Terminé |
| Pull request closed without merge | En cours |

Pull requests targeting `dev` and `main` are monitored. Merging a feature branch into `dev` moves its linked Jira issue to `Terminé`. Ordinary pushes to `dev` are intentionally ignored so they cannot overwrite that completed status. The key is detected from the source branch name first, then the pull request title. Use names such as `feature/FIX-17-nearby-interventions` and titles such as `FIX-17 Add nearby interventions search`.

The workflow reads the issue's available Jira transitions before changing status. It skips issues already in the target status and fails with a clear error if Jira does not offer the expected transition.

## Required GitHub secrets

Open **GitHub → FixNear → Settings → Secrets and variables → Actions** and add:

| Secret | Value |
| --- | --- |
| `JIRA_BASE_URL` | `https://lafhielzakaria.atlassian.net` |
| `JIRA_USER_EMAIL` | The email address of the Atlassian account used for the API token |
| `JIRA_API_TOKEN` | An Atlassian API token (never commit it to the repository) |

Create an API token from your Atlassian account security settings. Do not put credentials in workflow files, source code, or commits.

## Jira ↔ GitHub linking

The Jira project key in branch names, commit messages, and pull request titles is the linking convention. For full Development panel integration (branches, commits, and pull requests displayed inside Jira), connect the GitHub repository from Jira's **Apps → Explore more apps / GitHub for Jira** integration, then select `lafhielzakaria/FixNear`.

A repository web link is also added to the Jira delivery/documentation epic (FIX-7).

## Jira native automation rule (recommended)

The GitHub Actions workflow above performs the status synchronization. To also have a native Jira Automation rule visible in **Project settings → Automation**, create this small companion rule:

1. Trigger: **Issue transitioned**.
2. Scope/condition: project is **FixNear** (`FIX`).
3. Condition: issue type is not Epic (optional, to keep the rule on implementation work).
4. Action: **Add comment**.
5. Comment:
   `Jira status changed to {{issue.status.name}}. Related GitHub work should reference {{issue.key}} in its branch and pull request title.`
6. Name the rule **FixNear — GitHub development traceability**, then turn it on.

This companion rule does not change statuses, so it will not compete with the GitHub Actions workflow. It leaves a Jira audit comment whenever a work item changes status.

## Troubleshooting

- **Workflow does not run:** check the Actions tab and confirm GitHub Actions is enabled for the repository.
- **Missing Jira key:** include a key such as `FIX-17` in the branch name or PR title.
- **401/403 from Jira:** verify the email, API token, and Jira permissions.
- **No transition found:** check the issue's current status and available workflow transitions. The workflow intentionally does not force a transition that Jira does not allow.
- **No Development panel in Jira:** connect GitHub for Jira as described above; a remote web link alone does not provide commit/branch indexing.
