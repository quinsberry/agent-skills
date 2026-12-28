# Jira

How to connect to Jira, find tickets and read them. These steps come from documentation and **haven't been tested on a live Jira**. Tell the user so when connecting.

Jira differs between Cloud and self-hosted versions, and between projects. Work from the tools and pages in front of you, and never assume that a field, ticket type or link type exists.

## Connect

Try these in order and use the first that works. Only read. Never create a ticket to test access.

1. **Jira tools in this session**, from Atlassian's MCP server, the company's own or another one. Some load only on request, so search for them. Confirm that they can read the user's project.
2. **A browser or computer control tool.** Use one that works in the user's own browser, or one where they can sign in. Ask for the Jira address if you don't have it. If Jira shows a sign-in page, ask the user to sign in there, and wait. Never ask for a password, code or token, and never type one.
3. **Neither works.** Say what you tried and what stopped it. Continue with Markdown drafts, which can be published later or pasted in by hand. If an administrator would need to allow access, say what to ask for.

Never work around a restriction: no other account, no copied cookies or tokens, no direct requests to Jira's API. If Jira or a tool refuses something, at this point or later, stop and tell the user.

Then ask which project to use, and show its name and key. If there are several Jira sites, confirm the site too.

If the tools can read but not do something needed later, use the browser for that part if there is one. Otherwise give the user the steps to do by hand.

## Find

Search the project for the problem in several wordings, across summaries and descriptions. Include finished tickets. In JQL, for example: `project = <KEY> AND text ~ "<words>" ORDER BY updated DESC`. In a browser, use Jira's own search. Also search the initiative folders beside the chosen one, as drafts may not be in Jira yet.

If the search covered only one project, say so.

## Read

Read the issue type, summary, description, status, epic, links and comments. Keep the live issue type for comparison. Where the project uses different names or maps several types to one, use the matching local record to identify the intended type. Ask the user if the mapping is unclear or conflicts with the record. Never change the live type. Jira is the current version. The file is only a record.

Projects name their own statuses, such as "In review". Jira puts each one in a group: to do, in progress or done. Use the group. If you can't see it, ask the user which one applies.

If Jira opens a ticket under a new key, it was moved. Update `key` and `url` in the file and tell the user.

If the ticket can't be found, it may be deleted, or hidden from this account. Say both, and leave the file as it is.
