---
title: "monday: the FAA finally released a Q&A"
description: "the two sites, the 1,000 connection attempts, HPE, the audits, funding, and the flight numbers"
pubDate: "2026-11-16T20:47:00Z"
archiveDate: "2026-11-28"
series: "faa-november-2026"
seriesOrder: 5
---

ok so theres quite a bit more on the FAA outage now. they released an official Q&A yesterday, duffy did a bunch of interviews and Reuters has more reporting today. also regarding the SMART thing Esther brought up, the timing is still pretty funny but it really doesnt look connected.

mullin actually DID say "we're looking at that" when a reporter asked about the new AI system outside the white house friday. thats in the transcript. but they were still investigating pretty much everything at that point, including cyberattacks. duffy later said SMART had nothing to do with it, and the FAA's sunday Q&A says the two systems arent related. SMART is advisory, it doesnt feed information into the actual ATC control systems. ASI (who built it) says the same.

still pretty funny that the $875M rollout happened three days before a nationwide GS though. AP also reported monday that House Democrats had requested a GAO audit of SMART over controller involvement, training and reliability. that request actually predates the outage.

anyway, the FAA has now identified TWO possible sources of the excessive network traffic. El Dorado, Arkansas and Amarillo, Texas.

L3Harris was replacing old copper/TDM connectivity with fibre and installing a Juniper router at an FAA radio communications site in El Dorado. Amarillo is a radar site where another router had been replaced about three weeks earlier. duffy says when they brought the El Dorado equipment online it started flooding FTI, and Amarillo started doing it too. he was asked why the Amarillo router suddenly started having problems after working fine for weeks and basically said they dont know.

the FAA says there were around 1,000 connection attempts every 4–5 seconds, and that was apparently enough to make the older equipment unstable. 17 of the 22 ARTCCs had issues, plus several TRACONs. so most of the en route system.

L3Harris blocked both sites and the network stabilised. the FAA also disabled what they're calling a "broadcasting function" on ~60 other routers as a precaution.

but 1,000 attempts every 4–5 seconds is only ~200–250/sec. thats really not much by normal networking standards, unless each attempt was making the old equipment do something expensive. creating sessions, authentication, routing updates, etc. completely different from just forwarding packets.

and we dont even know what these connection attempts were. the FAA hasnt identified the protocol, where they were going, what was being exhausted or what this "broadcasting function" actually does. duffy keeps saying the routers were broadcasting data across the network, but that doesnt necessarily mean an Ethernet broadcast storm. could be routing advertisements, management traffic, connection attempts, whatever. we dont know.

HPE (which owns Juniper) has responded too. they told ABC that based on what they knew, the router worked according to how the installer configured it and didnt malfunction.

so... what was it configured to do? and why did a router installed THREE WEEKS EARLIER suddenly start doing the same thing when El Dorado came online?

and ALSO WHAT HAPPENED TO THE REDUNDANCY?? FAILOVER? BACKUPS???

the new routers apparently did what they were told, the old equipment couldnt handle the traffic, and the backups somehow didnt prevent most of the NAS from being affected. none of that tells us what actually triggered it. doesnt prove L3Harris misconfigured anything either, but i really wanna know what the config was and how this was supposed to work.

both routers are being examined at an L3Harris facility in florida with FAA personnel involved. the FBI has offered assistance too.

also turns out the Juniper equipment was replacing Cisco routers manufactured in 2001. Reuters says those were supposed to have been replaced by 2006. so we're talking about roughly 25-year-old hardware that should've been replaced about TWENTY YEARS AGO.

and remember the controllers saying nobody does updates on a busy friday afternoon? well the FAA has now confirmed maintenance WAS happening at El Dorado. they say it was routine work at a remote facility, which apparently has been done during the day for years. major ATC facilities normally get maintenance at night, but remote sites dont necessarily follow that schedule. they're reconsidering that now.

Reuters also spoke to people familiar with the installation who said it went normally and was signed off before the problems started. so what exactly did they test? did anyone check what bringing that router online would do to the rest of FTI? was there a rollback plan?

PASS (Professional Aviation Safety Specialists, the FAA technicians' union) put out a statement saying its represented technicians werent involved in the upgrades. they say contractor maintenance has historically involved FAA risk assessments and coordination. duffy's response was basically that L3Harris owns and maintains FTI, so its their responsibility, not the FAA technicians'.

which makes me wonder who actually approved and tested this. Reuters says an FAA employee oversaw the installation, so somebody was involved. but PASS says its techs werent. i'd like to know who signed off on it and what they actually checked.

and the FAA's Q&A literally has a question asking what backup capabilities were available during the outage. their answer mostly talks about safely handling the aircraft already airborne and stopping departures.

THATS NOT WHAT THE QUESTION WAS.

were the redundant paths affected too? did they share the same equipment? was the traffic flooding both? did the links stay up but the data become unreliable? they havent explained any of it.

theres more on L3Harris too. CBS looked through previous government audits and found a 2024 DOT inspector-general audit identifying 10 improperly authorised extensions of the FAA telecom contract, adding 57 months and around $1.5B in spending. the concern was that repeatedly extending the contract without competition could mean the FAA was paying more than necessary or getting worse results.

doesnt prove L3Harris screwed up friday, but the contract oversight has had problems for years.

L3Harris says its completed more than 70% of the planned copper-to-fibre conversion and is cooperating with investigators. still no technical explanation from them.

theres also a GAO report from september about BNATCS, the FAA's wider modernisation programme. they found 11,389 separate project schedules that werent integrated into a proper master schedule. so different installation projects were being planned at the same facilities without consistently coordinating them. they also found the FAA didnt have a reliable full lifecycle cost estimate.

that report wasnt about this particular router installation, and the FAA says the El Dorado work was separate from BNATCS. but considering they're trying to replace ancient equipment while keeping the entire NAS running, having thousands of uncoordinated project schedules is not exactly reassuring.

funding is getting messy too. duffy requested around $30B before the outage, then raised it to $50B afterwards. he says the $12.5B already approved isnt enough for the new telecom architecture and other ATC systems.

but Roll Call points out that $4.75B of that money was already allocated for telecommunications infrastructure modernisation and upgrades. democrats are also questioning why around $9B of $14.4B in recent appropriations remains unspent. some of it is restricted or already committed, so its not necessarily money they can just move around, but still.

and the replacement for FTI was ALREADY being worked on before friday. its called FENS (FAA Enterprise Network Services), and AT&T got a $74.3M planning/development task order in august. duffy now wants AT&T, Verizon and Lumen involved in running the new network instead of L3Harris.

so the plan to replace FTI isnt new. the $50B request and the pressure to get it done are.

flight numbers are also way worse than in my saturday update. Reuters had 18,500+ cancellations within, into or out of the US by 08:47 ET monday. saturday ended around 6,700 cancelled and sunday added another 2,300+. flights are finally recovering today but theres still a bunch of aircraft and crews out of position.

jetblue cancelled about 28% of its sunday schedule, american 22%, versus 5% delta, 3% united and 4% southwest. the FAA now says approximately 12,462 flights were cancelled friday, including 9,082 by major airlines.

Bernstein estimates american, delta, united and southwest could take a combined $345M pretax earnings hit, with a $270–430M range. thats just those four airlines. duffy says the overall damage could be billions but who knows.

also a FUCK TON of baggage problems. CBS Chicago reported bags piling up outside the normal claim areas at O'Hare, with people still trying to track theirs down monday. one guy finally had his bag delivered by a United courier, only for it to apparently be left outside his building and disappear. Austin had around 600 unclaimed Delta bags at one point, compared with about SIX normally. SeaTac had piles too.

and i got caught in the recovery, THREE HOUR DELAY AT OHARE AGHHH.

so now we know where the excessive traffic apparently came from, what work L3Harris was doing and how they stopped it. but we STILL dont know why the routers started doing it, why Amarillo got involved, what the disabled function does or what happened to the backups.

HPE says the router worked as configured, L3Harris hasnt explained what happened, and duffy keeps blaming old equipment.

i just wanna see the actual configs and technical findings at this point. because "the old routers couldnt handle it" doesnt explain why the new ones were flooding the network to begin with.
