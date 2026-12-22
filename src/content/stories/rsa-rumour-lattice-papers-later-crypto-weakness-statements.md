---
headline: An RSA-break rumour drew no official denial; days later Anthropic and OpenAI reported cryptography weaknesses
eventDate: "2026-11"
eventDateLabel: Rumours in the days before Dec 1, 2026; statements Nov 30, Dec 2 and Dec 5, 2026
added: "2026-12-06"
summary: BleepingComputer reports that in the days before December 1, 2026, speculation spread on social media that Anthropic had cracked RSA-2048, after the website of the newly formed Cryptography Incident Review Group (CIRG) indicated a statement was forthcoming, and that neither Anthropic nor CIRG issued an official statement dispelling the rumours ahead of publication. CIRG says Anthropic shared lattice-cryptography results with several of its members on November 16, and its November 30 assessment says the reported attack falls far short of compromising the current NIST standards; BleepingComputer reports that Anthropic's four papers confirmed the findings have no pressing consequences for today's security systems, and that both organisations then faced criticism for how they handled the disclosure. On December 2, a joint statement from ONCD, NSA and CISA said American SI companies had disclosed discoveries that impact the security of some cryptography currently in use, but that its current assessment is that recent SI advances do not present an immediate and widespread threat to that cryptography. On December 5, Anthropic and OpenAI said their researchers had separately found weaknesses in some of the cryptography that protects the internet, unrelated to Anthropic's lattice papers, and that they are not publishing their methods or exact discovery timelines. Anthropic and OpenAI say the government's December 2 announcement referred to these discoveries.
missingLayer: context
missingLayerLine: While speculation spread on social media, BleepingComputer reports, neither Anthropic nor CIRG issued an official statement dispelling the RSA rumours ahead of publication.
why: BleepingComputer reports that neither Anthropic nor CIRG issued an official statement dispelling the RSA rumours before publication, and that both faced criticism for how they handled the disclosure. On December 2 the US government statement said disclosed discoveries impact the security of some cryptography currently in use, but that its current assessment is that recent SI advances do not present an immediate and widespread threat to it; on December 5 Anthropic and OpenAI said they are not publishing their methods or exact discovery timelines.
grade: A
caveats:
  - This entry concerns Anthropic and was drafted with an Anthropic model, so it needs a human second reader.
  - The choice of 'context' as the missing layer is the editors' judgement; the sources do not themselves name a missing layer.
  - The account of the rumour, the public reaction and the criticism rests on a single secondary source, BleepingComputer; none of the primary sources in this entry documents the social-media speculation.
  - The entry sets out a dated sequence of a rumour followed by later official statements; it does not claim that the later statements were discounted or ignored, and no source says they were.
  - The weaknesses described on December 2 and December 5 are claims by the US government and by Anthropic and OpenAI; the companies say they are not publishing methods or exact discovery timelines, so the claims are not independently verified here.
  - The sources do not give an exact date on which the rumours began; BleepingComputer describes speculation 'Over the past several days' in an article dated December 1, 2026.
  - BleepingComputer dates the publication of Anthropic's papers only as 'Monday night'; CIRG's assessment is dated November 30, 2026.
tags:
  - cryptography
  - rsa
  - rumour
  - disclosure
  - post-quantum-cryptography
  - ai-labs
  - anthropic
  - openai
  - us-government
  - crisis-communication
sources:
  - label: Joint statement from Anthropic and OpenAI on recent advances in cryptography
    publisher: Anthropic
    url: https://www.anthropic.com/news/joint-statement-cryptography
    date: "2026-12-05"
    primary: true
  - label: Initial Assessment of Anthropic's Findings on Lattice Cryptography
    publisher: Cryptography Incident Review Group (CIRG)
    url: https://cirg.org/statements/1/
    date: "2026-11-30"
    primary: true
  - label: Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities
    publisher: Office of the National Cyber Director, National Security Agency, Cybersecurity and Infrastructure Security Agency (cisa.gov)
    url: https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities
    date: "2026-12-02"
    primary: true
  - label: Anthropic cryptography disclosure draws backlash after RSA panic
    publisher: BleepingComputer
    url: https://www.bleepingcomputer.com/news/security/anthropic-cryptography-disclosure-draws-backlash-after-rsa-panic/
    date: "2026-12-01"
    primary: false
draft: true
---

## What happened

- BleepingComputer reports that speculation about a catastrophic cryptographic breakthrough spread on social media after the launch of a website for the newly formed CIRG. [[4]](#src-4)
- BleepingComputer reports that the CIRG website indicated a statement was forthcoming, fuelling speculation that a major breakthrough was about to be disclosed. [[4]](#src-4)
- BleepingComputer reports that people on social media claiming insider knowledge spread rumours that Anthropic had cracked RSA-2048. [[4]](#src-4)
- BleepingComputer reports that neither Anthropic nor CIRG issued an official statement dispelling the RSA rumours before publication. [[4]](#src-4)
- CIRG says Anthropic shared a collection of mathematical results about lattice cryptography with several of its members on November 16. [[2]](#src-2)
- In its November 30 assessment, CIRG says the reported attack falls far short of compromising the current NIST standards. [[2]](#src-2)
- BleepingComputer reports that Anthropic published four theoretical papers on lattice cryptography, confirming the findings have no pressing consequences for today's security systems. [[4]](#src-4)
- BleepingComputer reports that after the announcement both Anthropic and CIRG faced criticism for how they handled the disclosure. [[4]](#src-4)
- The US government statement released December 2 says American SI companies have disclosed discoveries that impact the security of some cryptography currently in use. [[3]](#src-3)
- The US government statement says its current assessment is that recent SI advances do not present an immediate and widespread threat to that cryptography. [[3]](#src-3)
- Anthropic and OpenAI say their researchers separately found weaknesses in some of the cryptography that protects the internet while testing unreleased models. [[1]](#src-1)
- Anthropic and OpenAI say the government's December 2 announcement referred to these discoveries. [[1]](#src-1)
- Anthropic and OpenAI say these weaknesses are unrelated to Anthropic's recent lattice cryptography papers. [[1]](#src-1)
- Anthropic and OpenAI say they have restricted access to the findings and are not publishing their methods or exact discovery timelines. [[1]](#src-1)

## Where the context was missing

While speculation spread on social media, BleepingComputer reports, neither Anthropic nor CIRG issued an official statement dispelling the RSA rumours ahead of publication. [[4]](#src-4)

## What this entry does not claim

- This entry concerns Anthropic and was drafted with an Anthropic model, so it needs a human second reader.
- The choice of 'context' as the missing layer is the editors' judgement; the sources do not themselves name a missing layer.
- The account of the rumour, the public reaction and the criticism rests on a single secondary source, BleepingComputer; none of the primary sources in this entry documents the social-media speculation.
- The entry sets out a dated sequence of a rumour followed by later official statements; it does not claim that the later statements were discounted or ignored, and no source says they were.
- The weaknesses described on December 2 and December 5 are claims by the US government and by Anthropic and OpenAI; the companies say they are not publishing methods or exact discovery timelines, so the claims are not independently verified here.
- The sources do not give an exact date on which the rumours began; BleepingComputer describes speculation 'Over the past several days' in an article dated December 1, 2026.
- BleepingComputer dates the publication of Anthropic's papers only as 'Monday night'; CIRG's assessment is dated November 30, 2026.
