---
upstream:
  repo: mattpocock/skills
  path: skills/productivity/grilling
  sha: 1fffdf0c54d934d4cde43044cdf7477ec5284dfd
---

# Credits

This skill is [Matt Pocock](https://github.com/mattpocock)'s [`grilling`](https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md) skill from [mattpocock/skills](https://github.com/mattpocock/skills) (MIT), copied word for word at the commit pinned above. Only the frontmatter changed: it's renamed to `grill` and set to run only when started by hand, so it doesn't compete with `implement`, which reads it directly. The **Asking with selects** section at the end is a local addition that runs rounds through the harness's question-with-options tool when there is one. `implement` doesn't depend on `grilling` as a skill (it isn't part of this repo, and a hard dependency would break standalone installs), so the content is copied in rather than pointed at; this file is the attribution a dependency would otherwise have carried.
