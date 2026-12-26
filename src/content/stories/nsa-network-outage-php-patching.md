---
headline: Clayton tied an NSA classified network outage to patching for PHP flaws that CISA urged be fixed immediately
eventDate: "2026-11-17"
eventDateLabel: Tuesday, Nov 17, 2026
added: "2026-12-23"
summary: On Oct. 21, 2026, CISA urged organizations to immediately patch two critical PHP vulnerabilities, CVE-2026-109618 and CVE-2026-109619, and said those unable to update immediately should take PHP-based systems offline until they could be patched or updated. Nextgov/FCW reports that the NSA's NSANet platform, used for classified communications, went down that week, forcing employees to stagger arrivals for work; CBS News reports the outage was on Tuesday. Director of National Intelligence Jay Clayton told Fox Business, the outlet reports, that patching following a PHP vulnerability had caused some systems not to come back up as expected, and that "That is what has happened at the NSA today." CBS News reports that the NSA described a "temporary degradation during scheduled routine maintenance" and said its mission-critical capabilities were still fully operational. At a House Homeland Security Committee hearing the next day, Clayton told lawmakers the rate of patching and upgrading of systems is increasing, The Record and Nextgov/FCW report.
missingLayer: context
missingLayerLine: CISA's bulletin told organizations to patch PHP immediately and warned that PHP's "prevalence may not be directly observable"; Clayton told Fox Business, the outlet reports, that after patching some systems did not come back up as expected and that handoffs between systems "are not coming as expected."
why: Clayton told Fox Business, the outlet reports, that the NSA's network outage followed patching for a PHP vulnerability, after which some systems did not "come back up when you patch them as expected." CISA had urged organizations to patch those PHP flaws immediately or take PHP-based systems offline until they could be patched or updated.
grade: B
caveats:
  - The CISA bulletin (primary) was read, but it does not mention the NSA; the link between the NSA outage and PHP patching rests on news reports of Clayton's remarks (Fox Business, CBS News, Nextgov/FCW, The Record) and on unnamed people cited by Nextgov/FCW and CBS News. No transcript of the interview or hearing and no NSA statement was read directly.
  - The choice of 'context' as the missing layer is the editors' judgement; the sources do not themselves name a missing layer.
  - No source says the NSA was specifically instructed to patch. CISA's bulletin addresses organizations in general. CBS News reports that the FBI, NSA and CISA issued urgent warnings on Oct. 21, but the CISA bulletin read here is issued by CISA and names neither the FBI nor the NSA.
  - The sources give the outage day as Tuesday; the date 2026-11-17 follows from Fox Business's Nov. 17 publication date and Clayton's word "today", and from The Record dating the following Wednesday hearing to Nov. 18. No source writes the outage date out in full.
  - "Fox Business and CBS News render Clayton's Nov. 17 remark differently: Fox Business prints \"following [a PHP vulnerability]\" with an editorial bracket, while CBS News quotes him as saying \"If you go back about 10 days ago, we had what was labeled as PHP, an update to a web interface system\" before the same sentence. His \"about 10 days ago\" does not match CISA's Oct. 21 bulletin date, Nextgov/FCW's \"last month\", or the \"just under a month ago\" in CBS News's report; this entry does not resolve the difference."
  - "What Clayton said differs by occasion: on Nov. 17 (Fox Business) he tied the NSA outage specifically to PHP patching; The Record and Nextgov/FCW quote his Nov. 18 committee testimony on patching and upgrading in general and refer to the PHP link as his Tuesday remarks. The sources do not say whether he repeated the PHP link to the committee."
  - "Reports of restoration differ: Nextgov/FCW reports, citing multiple unnamed people, that the network was still facing issues on Wednesday; CBS News reports, citing two unnamed sources, that NSA Net was back up and running while staggered arrival continued. Neither is confirmed by an NSA statement read here."
  - CBS News reports the NSA described a degradation during "scheduled routine maintenance"; the sources do not say whether that maintenance was the PHP patching Clayton described, though The Record describes the outage as the result of "maintenance related PHP" per Clayton.
  - 'Corroboration of the PHP link beyond Clayton comes from unnamed people (Nextgov/FCW: two people said his remarks are "generally accurate"; CBS News: "multiple sources"). No source identifies the specific component, patch or handoff that failed inside the NSA.'
tags:
  - nsa
  - php
  - patching
  - vulnerability-management
  - classified-networks
  - cisa
  - government
sources:
  - label: Critical Vulnerabilities in PHP Require Immediate Patching
    publisher: CISA
    url: https://content.govdelivery.com/accounts/USDHSCISA/bulletins/42ff5ac
    date: "2026-10-21"
    primary: true
  - label: Jay Clayton addresses concerns amid widespread tech outages
    publisher: Fox Business
    url: https://www.foxbusiness.com/technology/jay-clayton-addresses-concerns-amid-widespread-tech-outages
    date: "2026-11-17"
    primary: false
  - label: Trump administration officials size-up a bad stretch for tech
    publisher: The Record
    url: https://therecord.media/tech-disruptions-house-homeland-committee-testimony
    date: "2026-11-18"
    primary: false
  - label: Security officials tell Congress tech outages are not malicious
    publisher: Nextgov/FCW
    url: https://www.nextgov.com/cybersecurity/2026/11/security-officials-tell-congress-tech-outages-are-not-malicious/417312/
    date: "2026-11-18"
    primary: false
  - label: National Security Agency network outage linked to software vulnerability
    publisher: CBS News
    url: https://www.cbsnews.com/news/national-security-agency-network-outage-software-vulnerability/
    date: "2026-11-18"
    primary: false
draft: true
---

## What happened

- CISA urged organizations to immediately patch two critical PHP vulnerabilities, CVE-2026-109618 and CVE-2026-109619. [[1]](#src-1)
- CISA said organizations that could not update immediately, or that ran PHP 8.1 or earlier, should take PHP-based systems offline until patched or updated. [[1]](#src-1)
- CISA said PHP is often a component of other software and its prevalence may not be directly observable. [[1]](#src-1)
- Clayton told Fox Business, the outlet reports, that patching following a PHP vulnerability caused some systems not to come back up as expected, and that this is what happened at the NSA. [[2]](#src-2)
- Clayton told Fox Business, the outlet reports, that handoffs between systems were not coming as expected. [[2]](#src-2)
- Clayton told Fox Business, the outlet reports, that the FBI and the NSA had appropriately been telling operators to take systems down and get the patch in place. [[2]](#src-2)
- Nextgov/FCW reports that the NSA's NSANet platform, used for classified communications, went down, forcing employees to stagger arrivals for work. [[4]](#src-4)
- Nextgov/FCW reports, citing multiple unnamed people, that the network was still facing issues on Wednesday while staff worked through fixes. [[4]](#src-4)
- Nextgov/FCW reports that two unnamed people familiar with the matter said Clayton's remarks linking the NSA incident to PHP patching are generally accurate. [[4]](#src-4)
- CBS News reports that, according to two sources, NSA Net was back up and running, while staggered arrival continued. [[5]](#src-5)
- CBS News reports that the NSA said it had experienced a temporary degradation during scheduled routine maintenance and that mission-critical capabilities remained fully operational. [[5]](#src-5)
- The Record reports that Clayton told the House Homeland Security Committee that the rate of patching and upgrading of systems is increasing. [[3]](#src-3)

## Where the context was missing

CISA's bulletin told organizations to patch PHP immediately and warned that PHP's "prevalence may not be directly observable"; Clayton told Fox Business, the outlet reports, that after patching some systems did not come back up as expected and that handoffs between systems "are not coming as expected." [[1]](#src-1)

## What this entry does not claim

- The CISA bulletin (primary) was read, but it does not mention the NSA; the link between the NSA outage and PHP patching rests on news reports of Clayton's remarks (Fox Business, CBS News, Nextgov/FCW, The Record) and on unnamed people cited by Nextgov/FCW and CBS News. No transcript of the interview or hearing and no NSA statement was read directly.
- The choice of 'context' as the missing layer is the editors' judgement; the sources do not themselves name a missing layer.
- No source says the NSA was specifically instructed to patch. CISA's bulletin addresses organizations in general. CBS News reports that the FBI, NSA and CISA issued urgent warnings on Oct. 21, but the CISA bulletin read here is issued by CISA and names neither the FBI nor the NSA.
- The sources give the outage day as Tuesday; the date 2026-11-17 follows from Fox Business's Nov. 17 publication date and Clayton's word "today", and from The Record dating the following Wednesday hearing to Nov. 18. No source writes the outage date out in full.
- Fox Business and CBS News render Clayton's Nov. 17 remark differently: Fox Business prints "following [a PHP vulnerability]" with an editorial bracket, while CBS News quotes him as saying "If you go back about 10 days ago, we had what was labeled as PHP, an update to a web interface system" before the same sentence. His "about 10 days ago" does not match CISA's Oct. 21 bulletin date, Nextgov/FCW's "last month", or the "just under a month ago" in CBS News's report; this entry does not resolve the difference.
- What Clayton said differs by occasion: on Nov. 17 (Fox Business) he tied the NSA outage specifically to PHP patching; The Record and Nextgov/FCW quote his Nov. 18 committee testimony on patching and upgrading in general and refer to the PHP link as his Tuesday remarks. The sources do not say whether he repeated the PHP link to the committee.
- Reports of restoration differ: Nextgov/FCW reports, citing multiple unnamed people, that the network was still facing issues on Wednesday; CBS News reports, citing two unnamed sources, that NSA Net was back up and running while staggered arrival continued. Neither is confirmed by an NSA statement read here.
- CBS News reports the NSA described a degradation during "scheduled routine maintenance"; the sources do not say whether that maintenance was the PHP patching Clayton described, though The Record describes the outage as the result of "maintenance related PHP" per Clayton.
- Corroboration of the PHP link beyond Clayton comes from unnamed people (Nextgov/FCW: two people said his remarks are "generally accurate"; CBS News: "multiple sources"). No source identifies the specific component, patch or handoff that failed inside the NSA.
