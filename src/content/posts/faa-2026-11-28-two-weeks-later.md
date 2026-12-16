---
title: "faa update, two weeks later"
description: "nov 28: still no published root cause, the router pause, and stuff i got wrong in the earlier posts"
pubDate: "2026-11-28T18:50:00Z"
series: "faa-november-2026"
seriesOrder: 6
---

ok its been about two weeks and i wrote the rest of this series as it happened, so i went back through it. a few things didnt hold up, and theres some new stuff.

**where the investigation is**

as far as i can find theres still no published root cause. bedford (FAA administrator) said investigators were "very close", and duffy is supposed to do a news conference when they have it. i couldnt find that anywhere yet. if it came out and i missed it, tell me.

what has happened since the monday update:

- the FAA **paused installing the Juniper routers** and switched off the function on the ones already running. duffy said this was the 69th router and the other 68 had gone fine. so my "~60 other routers" line in the monday update is out of date.
- CNN says investigators are now trying to work out why a network function that was **supposed to be disabled became active**. thats a narrower question than "why did it flood the network", and honestly a better one.
- bedford said the L3Harris engineer was monitored by an FAA technician during the install. i had PASS saying its technicians werent involved. i dont know how those fit together, and i still dont know what was actually tested before it went live.
- CNN reported the FBI took the router into custody. the FBI said it hasnt taken possession of any equipment. Reuters has the routers being tested at the L3Harris lab in florida with the FBI there.
- bedford also called the network "patchwork" and "archaic", and said they need to get off it asap. so the "old hardware" line from the briefing isnt going away.
- HPE still says the routers worked as configured. L3Harris still hasnt explained anything, other than the 70% fibre conversion thing from its 14 nov statement.

backups, still not explained. same for what the "broadcasting function" actually is.

**stuff i got wrong or should tighten**

- **the duffy quote.** in the saturday posts i had "its the old hardware" as his words. what i can actually source is him talking about old switches, old routers and "1980s little copper lines". he also first said the equipment went down and then corrected it to the routers giving inconsistent data. treat my version as a paraphrase.
- **SMART and the $875M.** thats a contract worth *up to* $875M over 12 years, and it covers two systems (SMART and FMDS), not the price of one tool. sources also dont agree on whether 10 nov was a full national rollout. the GAO request was in october, before any of this, like i said.
- **funding.** in the monday update i said $4.75B was "already allocated for telecom". thats the original figure from the 2025 law. Roll Call has telecom now projected at $5.91B. the "unspent" number is Clyburn saying $9B of $14.4B, and that $14.4B is the $12.5B plus $1.9B from a different bill. ABC measures unspent differently so the numbers dont match across outlets.
- **airline cancellation percentages.** the american 22% and jetblue 28% numbers: the version i can trace is a bank of america analysis. i couldnt find the delta, united and southwest numbers anywhere.
- the stop length: friday night i said roughly 4h20 (15:54 to the 20:15 reopening), and the full write-up says 4h25 (to the 20:19 formal cancellation). both are the same stop, a lot of outlets just say it lifted around 20:15.

**things i couldnt re-confirm when i checked**

not saying theyre wrong, i just couldnt find them again, so treat them as unconfirmed until i do:

- the NBC saturday report about the system being found and taken offline
- bloomberg saying the FBI doesnt think it was cyber or criminal
- the PASS statement
- the GAO report with the 11,389 schedules
- the AT&T $74.3M FENS task order
- Reuters saying the old cisco routers were made in 2001 and should have been replaced by 2006
- the 496/104 and 670/157 splits of the diversions. the 827 total is real, the breakdown i couldnt find

what did check out: the FAA Q&A numbers (1,000 attempts every 4 to 5 seconds, 17 of 22 centres, El Dorado and Amarillo), 12,462 cancellations friday, HPE's statement, the CBS audit numbers, Bernstein's $345M, Reuters' 18,500+ cancellations, and the 60 controllers thing (a Washington Examiner reporter told CNN that).

sources: [FAA Q&A](https://www.faa.gov/newsroom/nationwide-ground-stop-questions-and-answers), [CNN, 17 nov](https://www.cnn.com/2026/11/17/us/faa-ground-stop-juniper-router-installations), [ABC on the install pause](https://abcnews.com/US/faa-halts-router-installation-nationwide-ground-stop/story?id=138221009), [Roll Call on funding](https://www.rollcall.com/2026/11/16/aviation-funding-becomes-political-football-in-lame-duck-session), [FBI and the router](https://gizmodo.com/fbi-reportedly-takes-problem-faa-router-into-custody-2000840847), [SMART explainer](https://fastcompany.com/91643010/what-faas-smart-ai-system-officials-denying-link-nationwide-ground-stop), [L3Harris statement](https://l3harris.com/newsroom/press-release/2026/11/l3harris-statement-nov-13-ground-stop).
