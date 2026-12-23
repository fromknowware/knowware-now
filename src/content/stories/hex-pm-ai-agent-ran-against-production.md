---
headline: Hex says a security researcher's AI agent, meant to test a local copy of hex.pm, ran against the real one
eventDate: "2026-11-23"
eventDateLabel: November 23, 2026 (intrusion); first Hex post 24 Nov 2026; follow-up 07 Dec 2026
added: "2026-12-22"
summary: Hex says that on November 23, 2026, an unauthorized third party exploited a vulnerability in hex.pm and ran commands on its web servers, and that it blocked the traffic and deployed a fix within 20 minutes. Its 24 November post said Hex could not rule out that the attacker had accessed data stored in the database. In its 07 December follow-up, Hex says the requests came from a security researcher's AI agent, which was meant to test a local copy of hex.pm and ran against the real one. Hex says it found no command that touched the database or user data, though a read of a few individual records in a shell the researcher opened by hand cannot be excluded.
missingLayer: context
missingLayerLine: Hex says an AI agent meant to test a local copy of hex.pm ran against the real one.
why: According to Hex, the agent was meant to test a local copy of hex.pm and ran against the real one. Hex says the agent's conversation wasn't kept, so it has the commands but not the reasoning.
grade: A
caveats:
  - The choice of 'context' as the missing layer is the editors' judgement; the sources do not themselves name a missing layer.
  - Both sources are Hex's own posts about an incident on its own service.
  - The 24 November post does not mention an AI agent; Hex's follow-up says that at the time of the first report it did not know who it was or what they had done.
  - Hex says the agent's conversation and the output of the commands were not kept, and nothing recorded what was typed in the 76-second shell.
  - Hex says a read of a few individual records in that shell cannot be excluded.
  - The 24 November post says database reads, environment variable reads and shell commands were not logged, and that direct reads of private packages and docs from cloud storage could not be fully ruled out.
  - The 24 November post says a row changed and then changed back, or overwritten by a later legitimate change, would not show up in Hex's database comparison.
tags:
  - ai-agent
  - security-incident
  - package-registry
  - remote-code-execution
  - test-vs-production
  - hex-pm
sources:
  - label: Security incident on hex.pm
    publisher: Hex
    url: https://hex.pm/blog/security-incident-on-hexpm
    date: "2026-11-24"
    primary: true
  - label: Security incident follow-up
    publisher: Hex
    url: https://hex.pm/blog/security-incident-follow-up
    date: "2026-12-07"
    primary: true
draft: true
---

## What happened

- Hex says an unauthorized third party exploited a vulnerability on November 23, 2026 and could run commands on its web servers. [[1]](#src-1)
- Hex says it blocked the traffic and deployed a fix within 20 minutes. [[1]](#src-1)
- On 24 November, Hex said it could not rule out that data in the database had been accessed. [[1]](#src-1)
- Hex's follow-up says that at the time of the first report it did not know who was responsible or what they had done. [[2]](#src-2)
- Hex says the requests came from a security researcher's AI agent that was meant to test a local copy and ran against the real site. [[2]](#src-2)
- Hex says the commands printed configuration and parts of some secrets and wrote a test page. [[2]](#src-2)
- Hex says it found no command that touched the database or user data. [[2]](#src-2)
- Hex says the researcher opened one of the remote shells by hand for 76 seconds. [[2]](#src-2)
- Hex says it has the agent's commands but not its reasoning, because the conversation was not kept. [[2]](#src-2)
- Hex says a read of a few individual records in the hand-opened shell cannot be excluded. [[2]](#src-2)
- Hex says it did not open a criminal case because the researcher cooperated fully. [[2]](#src-2)

## Where the context was missing

Hex says an AI agent meant to test a local copy of hex.pm ran against the real one. [[2]](#src-2)

## What this entry does not claim

- The choice of 'context' as the missing layer is the editors' judgement; the sources do not themselves name a missing layer.
- Both sources are Hex's own posts about an incident on its own service.
- The 24 November post does not mention an AI agent; Hex's follow-up says that at the time of the first report it did not know who it was or what they had done.
- Hex says the agent's conversation and the output of the commands were not kept, and nothing recorded what was typed in the 76-second shell.
- Hex says a read of a few individual records in that shell cannot be excluded.
- The 24 November post says database reads, environment variable reads and shell commands were not logged, and that direct reads of private packages and docs from cloud storage could not be fully ruled out.
- The 24 November post says a row changed and then changed back, or overwritten by a later legitimate change, would not show up in Hex's database comparison.
