---
title: "the full write-up"
description: "everything through saturday in one place: timeline, cause, SMART, backups, the knock-on, the politics"
pubDate: "2026-11-14T15:36:00Z"
archiveDate: "2026-11-28"
series: "faa-november-2026"
seriesOrder: 4
---

ok so on friday 13 nov the FAA issued a nationwide GS (ground stop, meaning departing aircraft are held on the ground and arent allowed to take off) for airports across the country. the ATCSCC (Air Traffic Control System Command Center, which coordinates traffic across the national airspace system) advisory literally said "all airports are ground stopped" due to "extraordinary circumstances and for reasons of safety". the NAS (National Airspace System) status page even had ATL (Atlanta) listed as "OTHER: NATIONAL STOP". it went in at 15:54 ET and duffy announced the airspace had reopened at 20:15. the command centre formally cancelled it at 20:19, so 4h25 total.

the issue was communications going bad at the ARTCCs (Air Route Traffic Control Centers, also called en route centres). these are the facilities responsible for controlling aircraft between airports, especially at cruising altitude. radar and radio frequencies reportedly dropped around the same time. chicago was among the first affected, with ORD (O'Hare) and MDW (Midway) getting ground stops before the national one. ORD's advisory went out at 15:28 and MDW's at 15:31, both citing equipment outages. ORD specifically mentioned comms issues.

one report says it actually started around 15:30 at ZKC (Kansas City Center), while The Air Current says it began at chicago centre and spread to the centres covering boston, washington, new york and minneapolis. neither has been officially confirmed.

this is why it hit the entire NAS and not just a few airports. pretty much every IFR flight (Instrument Flight Rules, meaning flights operating under instrument procedures and ATC clearances rather than relying on visual navigation alone) gets handed between different controllers and centres as it travels. if a centre cant reliably see or communicate with aircraft in its airspace, it becomes a separation issue (ATC's responsibility to maintain safe distances between aircraft). you cant keep sending more planes into airspace you cant reliably coordinate.

aircraft already airborne were generally allowed to continue and land, around 3,500 of them according to duffy. some were held or diverted though, and at 16:20 the FAA issued a nationwide airborne holding advisory. this wasnt like 9/11, when the FAA ordered aircraft to land at the nearest suitable airport. this time the restriction was mainly on departures, with inbound international flights handled case by case. flights within AK/HI were exempt, some long haul intl still got out, and cargo and pax flights to asia and hawaii were leaving the west coast before the national stop lifted.

intl flights were affected too. european authorities temporarily restricted US-bound departures, mexico stopped US-bound flights and canada-US operations were heavily disrupted. so it wasnt just domestic flights being affected, even though the actual issue was in the US.

timeline (ET):

- 15:28: ORD ground stop advisory, equipment outage/comms issues
- ~15:30: first issues reportedly at ZKC (unconfirmed)
- 15:31: MDW ground stop advisory
- 15:36: FAA detects instability in radar and comms at centres and TRACONs (per duffy)
- 15:54: Advisory 111 "National Ground Stop" goes out
- 16:16: duffy confirms it on X
- 16:20: Advisory 116 warns aircraft already airborne to expect holding anywhere in the NAS
- ~17:00: FlightAware showing 9k+ delays and 440+ cancellations
- ~17:20: FAA calls it a "temporary telecommunications outage"
- evening: mullin (DHS Secretary) says no indication of anything nefarious, and not linked to the microsoft outage
- 17:46: FAA says departures can progressively resume as the en route centres recover
- 18:04: 1,913 cancelled and 10,494 delayed per FlightAware
- ~18:45: CBS reports the network update/reboot/crash story
- 19:05: Cirium counts 827 diversions, up from 600 at 17:50
- 20:15: duffy says the airspace has reopened
- 20:19: command centre formally cancels the national GS
- later friday: duffy and mullin brief at the white house, mullin says "there was no cyber attack"
- saturday morning: senior official reportedly says the system responsible has been found and taken offline
- saturday morning: duffy posts "it is safe to fly", airlines still dealing with cancellations

so what actually caused it. CBS (multiple sources) reported an update was pushed to FTI (FAA Telecommunications Infrastructure), the L3Harris-run telecom network linking 4,400+ FAA facilities, which made it reboot and crash on the way back up. WSJ said it was the L3Harris network carrying the ATC radio freqs, and CNN said the FAA told airlines it was a router problem, possibly starting around MDW.

FTI is the network carrying voice and data between FAA facilities, so problems there can affect radar and communications at multiple centres even if the actual radar systems themselves havent failed. which is why this could spread beyond one airport.

the official version from duffy: switches and routers at the centres AND the TRACONs (Terminal Radar Approach Control facilities, which handle aircraft arriving and departing around airports) got overloaded with data and started giving inconsistent info. he says they never fully lost radar or comms across the system, they just couldnt trust what they were getting. his words were "we use 1980s little copper lines" and "our new IP switches did not go down, its the old hardware".

he also acknowledged there were intermittent communications problems, meaning controllers could still reach some aircraft but not reliably. and when asked if there were periods where they couldnt communicate with aircraft at all, he pointed to the emergency procedures pilots and controllers are trained to use.

the explanations dont really match though. mullin said the FAA was putting patches and new tech into the system and it overwhelmed the old kit. when duffy got asked if the patching caused it he dodged and just blamed the old equipment again.

tbh i reckon theyre both right and just describing different halves of it. the old hardware is what fell over, but something new is what overloaded it. the new IP switches staying up doesnt mean they werent the problem. if an update floods an old router with traffic and it crashes, blaming the age of the router doesnt explain why it got flooded in the first place.

saturday morning a senior official reportedly told NBC theyd found the system responsible and taken it offline, apparently a router pinging out way too much data. which fits the overload story but still doesnt explain why it started doing that. my money's on a bad update or config change but nobodys said anything official yet.

also what happened to the backups. FTI is meant to have redundancy, so one bad router shouldnt be able to take out centres across the whole country. either the backups ran on the same kit or config, or the data was junk whichever path it took, and nobodys explained which.

people online blamed SMART, the $875M AI routing tool the FAA expanded to all 22 centres on 10 nov. SMART (Strategic Management of Airspace, Routes and Trajectories) helps with routing and traffic planning, but its advisory only, so controllers and traffic managers still make the decisions. ASI (who built it) said the GS wasnt down to them, and duffy says it had nothing to do with it. he says SMART isnt connected to STARS or ERAM (the actual ATC automation systems) and cant directly control aircraft or shut down the airspace.

NATCA (the controllers union) did say they werent involved in designing or testing SMART though. doesnt mean it caused this, but rolling it out nationally without the controllers involved and then three days later the whole NAS falls over? not a great look.

NSA is working with DHS on the investigation, and bloomberg says the FBI doesnt think it was cyber or criminal. mullin repeatedly said there was no cyberattack, and that it wasnt connected to the microsoft outage, but when pressed on whether he could completely rule one out he admitted the investigation was still ongoing. i dont think it was cyber, but theyre clearly not 100% sure yet either.

controllers arent buying duffy's explanation either, or at least some of them arent. a washington examiner reporter said she spoke to around 60 and none believed his version, a big point being that nobody pushes major updates on a busy friday afternoon. fair point honestly, though an update couldve gone in earlier and only blown up later.

for context, harris (now L3Harris) has run FTI since 2002. the FAA awarded them the contract to modernise and operate the network back in july that year. and the network has been a known issue for ages.

a 2023 FAA-commissioned safety review described FTI as obsolete and warned about its dependence on older TDM (Time Division Multiplexing) technology. basically older telecom infrastructure that isnt properly supported anymore. it specifically warned unexpected failures could disconnect individual FAA facilities or even entire centres.

back in sept 2025 there were concerns about L3Harris oversight and whether redundancies actually worked during the dallas TRACON outage. someone compared this to the northeast comms failures, just nationwide. newark had repeated radar and communications problems in 2025, and there was another major northeast outage in sept 2026 involving damaged communications lines.

a 2024 GAO review also found 51 of 138 FAA systems were unsustainable, with another 54 potentially unsustainable. so its not just one outdated router. a huge amount of the infrastructure is old, parts are difficult to replace, and some of the systems were designed decades ago.

and replacing all this isnt exactly simple either. ATC cant just go offline for a weekend while they install new equipment. they have to keep the old systems running while the replacements are installed and tested, which is where this whole issue with new patches and old hardware gets interesting.

the knock-on is the worst part. ~11k departures were scheduled after 16:00 according to Cirium, representing over 1.5 million passengers, and Flighty was showing 30k+ operations left that day. crews hit their Part 117 duty limits (FAA regulations that limit how long airline pilots can be on duty and how long they can fly), so even after the stop lifted there were tons of cancellations as crews timed out and aircraft ended up in the wrong places. flight attendants have their own duty limits too.

Cirium initially counted ~600 diversions at 17:50, with 496 returning to their origin and 104 landing elsewhere. by 19:05 it was up to 827, with 670 returning to their origin and 157 landing somewhere else. so most diversions actually went back where they started, but that still burns fuel, crew duty time and messes up the schedule.

expect GDPs (Ground Delay Programs, where flights are assigned delayed departure slots to manage traffic) and EDCTs (Expect Departure Clearance Times, the specific times aircraft are authorised to depart) while they meter traffic back in. cant just let every aircraft that was waiting take off at once.

gate space was a nightmare too. aircraft kept arriving but nothing was leaving, so gates filled up with planes that were meant to go. incoming aircraft had nowhere to park and sat on taxiways waiting. some ended up at remote stands (parking positions away from the terminal, without a jet bridge) with passengers taken off by mobile stairs and buses. at SFO controllers were reportedly telling stuck pilots they were working on getting buses and air stairs out. there were passenger reports of aircraft landing with no gate free, and some planes even had to go back to the gates they were meant to leave from. so landing didnt mean getting off anytime soon.

and this creates another problem because a gate thats occupied by a plane that was supposed to depart two hours ago cant take the next arrival. so even aircraft that landed normally could end up stuck waiting. then baggage, boarding, cleaning, everything gets backed up.

even once things started moving it wasnt fixed. airlines have to reposition aircraft, find crews, rebook displaced passengers and get back on schedule. a flight that was meant to operate several more legs can end up cancelling all of them because the aircraft or crew is stuck somewhere else. if a plane was meant to overnight in one city but ended up in another, the first flight the next morning might not even have an aircraft.

numbers: FlightAware had 9,132 cancellations for friday and 12.5k+ across fri and sat, with saturday at 3,374 cancellations in one morning snapshot and past 3,600 by around 09:00 (thats flights within, into or out of the US, and some of those wouldve gone anyway). Cirium's 827 diversions are from friday evening.

air canada cancelled its remaining canada-US flights friday night and jetblue cancelled the rest of its friday schedule apart from some europe-bound flights. united cancelled most of its remaining friday flights too. airlines are running lighter saturday schedules and bringing in spare aircraft and crews where possible, but theres only so much they can do when everything is out of position.

duffy told NCAA teams to contact the FAA so it could prioritise flights for saturdays games. some teams were stuck trying to get to games and were looking at buses or other options. united are waiving change fees for flights 12 to 20 nov, delta for fri/sat. passengers whose flights were cancelled can generally get a refund if they decide not to travel, but airlines dont normally owe additional compensation for an FAA outage.

FEMA was also reportedly involved in coordinating help for stranded passengers, including people needing medication.

then it turned political. duffy and mullin want $50B for a full rebuild and duffy says "you will have more of them" without it. he previously wanted around $30B and says the $12.5B already approved was just a down payment. mullin argues they cant keep replacing individual bits of the system because the new equipment ends up overwhelming the old stuff.

jeffries called it an "unprecedented breakdown", duckworth says shes demanding answers from the FAA and cantwell says the commerce committee will look at primary and backup freqs. good, because the backups are the bit i really want answered. if the redundancy isnt actually working, replacing individual routers wont fix that.

duffy also got asked why this hadnt been a bigger priority when the GOP had controlled congress and the white house for nearly two years. didnt really answer that either, just went back to needing the money.

the $50B might be needed, but theres still a difference between replacing old equipment and figuring out why this particular failure took down so much of the system. especially if an update or configuration change triggered it. if thats what happened, then testing, change control and how the network handles failures are just as important as how old the equipment is.

this was the third nationwide GS in roughly 25 years: 9/11, the NOTAM database failure in january 2023 (NOTAMs are Notices to Air Missions, which give pilots important info about airport conditions, airspace restrictions and other hazards; that outage resulted in a nationwide departure stop and was traced to a damaged database file), and now this. the 2023 stop lasted roughly 90 minutes, this one over four hours. and 2023 was just the NOTAM system, this time it was the stuff controllers actually use to talk to and track aircraft.

anyway thats my rant. will update if the FAA ever actually explains how it all fits together
