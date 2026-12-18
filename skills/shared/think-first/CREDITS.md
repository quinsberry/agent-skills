---
upstream:
  repo: multica-ai/andrej-karpathy-skills
  path: skills/karpathy-guidelines
  sha: 2c606141936f1eeef17fa3043a72095b4765b9c2
---

# Credits

This skill is the [`karpathy-guidelines`](https://github.com/multica-ai/andrej-karpathy-skills/blob/main/skills/karpathy-guidelines/SKILL.md) skill from [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) (MIT), itself derived from [Andrej Karpathy](https://github.com/karpathy)'s [observations](https://x.com/karpathy/status/2015883857489522876) on LLM coding pitfalls. It's copied word for word at the commit pinned above. Only the frontmatter changed: it's renamed to `think-first` and set so neither the model nor the user can start it as a skill: other skills read its file directly. The content is copied in rather than pointed at, because a dependency on a skill outside this repo would break standalone installs; this file is the attribution a dependency would otherwise have carried.
