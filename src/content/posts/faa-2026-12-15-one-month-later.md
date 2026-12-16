---
title: "faa update, one month later"
description: "dec 15: the failed installation, multicast, what happened to the backups, and a rather familiar outage in 2009"
pubDate: "2026-12-16T05:03:03Z"
series: "faa-november-2026"
seriesOrder: 7
---

ok so its been a month since the nationwide GS on 13 nov. quite a bit has come out since my [last update on 28 nov](/posts/faa-2026-11-28-two-weeks-later), especially from the hearings on 1 and 2 dec.

remember the stuff about the backups and how blaming the old routers didnt really explain why they got overwhelmed in the first place? we're finally getting some answers to that.

still no proper public technical postmortem though.

## short version

- the new equipment was a Juniper CTP (Circuit to Packet) platform, not a conventional router.
- the installation at El Dorado had already failed once in oct. bedford says the 21st, duffy says the 25th.
- the FAA's preliminary findings point to a fault in the primary fibre connection, an incorrect configuration, and a cascade involving the backup copper connection.
- multicast was enabled where it apparently wasnt needed. exactly how that ended up overwhelming the wider network still isnt clear.
- L3Harris says it was an incompatibility between different types of equipment. HPE says its equipment worked as configured, and Cisco says it was an operator configuration error.
- duffy says the monitoring wasnt adequate and it took about 4 hours to find the source.
- the DOT has requested an IG investigation, and theres a dispute over whether L3Harris has handed over the logs.

also, this isnt the first time something like this has happened on FTI. went back and read the reports from 2009 and theres some rather interesting similarities.

## whats happened since the last update

quick bit of context first. by 15 nov the FAA had already paused further Juniper installations and disabled the "broadcasting function" on 60+ of the devices, per its [Q&A](https://www.faa.gov/newsroom/nationwide-ground-stop-questions-and-answers). the pause was reported more widely on 17 nov.

[CNBC reported on 18 nov](https://www.cnbc.com/2026/11/18/faa-ground-stop-router-investigation.html) that investigators had reproduced the overload in a lab in florida, though they hadnt pinned down the cause at that point.

on 23 nov HPE's CEO Antonio Neri [told CRN](https://www.crn.com/news/networking/2026/ceo-antonio-neri-says-hpe-circuit-to-packet-device-worked-as-configured-in-faa-network-shutdown-crn-exclusive) that the Juniper device was a CTP platform and had multicast enabled when it wasnt needed for that use case. he maintains that the equipment did what it was configured to do.

[CNN's 24 nov report](https://krdo.com/politics/cnn-us-politics/2026/11/24/exclusive-faa-probe-zeros-in-on-culprit-of-nationwide-ground-stop-but-agency-still-faces-tough-questions/) narrowed it down to a setting on the new device which apparently interacted badly with some of the older routers. thats where i left off in the last post.

then:

- 30 nov: [L3Harris puts out a statement](https://www.l3harris.com/newsroom/press-release/2026/11/l3harris-updated-statement-related-nov-13-ground-stop) blaming equipment incompatibility exacerbated by the copper to fibre upgrade. says theyve implemented mitigations and requested a software modification.
- 1 dec: bedford testifies before the House Aviation Subcommittee. we get more on the installation, the fibre fault and what happened to the backup connection.
- 2 dec: duffy testifies before the Senate Aviation Subcommittee, talks about multicast, the lack of monitoring and the dispute over the logs. asks the DOT IG to investigate L3Harris and the FAA's oversight.
- 3 dec: WSJ reports on Cisco's internal postmortem, pointing to the configuration and placement of the equipment and the amount of time it took L3Harris to identify the problem. the actual report isnt public.
- 11 dec: DOT issues a notice concerning reporting of tarmac delays from the outage.

## the equipment

FTI (FAA Telecommunications Infrastructure) carries voice and data between FAA facilities. so if the network between a radar site and the centre using its data goes down, the radar itself can be perfectly fine and the controllers still have a problem.

there are a lot of older circuit-based services on the network, including ones using TDM (Time Division Multiplexing). the point of the CTP equipment is to get those services working over packet-based networks without having to replace all the equipment at either end.

roughly: legacy communications equipment → CTP → packet network → remote communications equipment. thats just the general idea of CTP, not the actual layout of FTI.

also this particular work was part of the upgrade to the existing L3Harris FTI network. its separate from the much larger BNATCS (Brand New Air Traffic Control System) programme for which Peraton was announced as the prime integrator on 4 dec 2025. both are modernisation projects but not the same contract.

## the installation

the FAA's 15 nov Q&A identified a radar site in Amarillo, TX and a remote radio site in El Dorado, AR. most of the testimony since then has been about El Dorado. still not entirely sure how Amarillo fits into the sequence.

per [bedford's testimony on 1 dec](https://abcnews.com/US/faa-chief-bad-installation-router-led-nationwide-ground/story?id=138570563), an L3Harris technician attempted the installation on 21 oct, it didnt work and they suspended the work. duffy gave 25 oct at the hearing the next day, so not sure which date is right.

they tried again on 13 nov. bedford says the technician was struggling to get the new equipment working because there was a fault in the primary fibre line, which the technician didnt know about. they continued with the installation anyway and the configuration they ended up with apparently resulted in a cascade involving the backup copper line and a load of signalling traffic going out across the network.

thats the FAA's preliminary explanation. why wasnt the fibre fault caught before the install? and what did they actually do between the first attempt and the second?

cantwell also brought up the number of devices. according to the [senators' letter dated 16 nov](https://www.commerce.senate.gov/press/dem/release/commerce-committee-democrats-demand-clear-fact-based-answers-from-dot-faa-on-root-cause-of-nov-13th-nationwide-ground-stop/) (released on the 17th), there were ~400 installed out of a planned 3,648, but only 69 operational. her point at the hearing was that 68 had been configured the same way and the 69th went wrong.

if they really were configured the same way, was it the condition of the fibre connection that made the difference? was there something different about the topology or the old equipment at that particular site? or was the problem present elsewhere and just hadnt manifested yet?

disabling the functionality on the other devices is a precaution, but id quite like to know if the other configurations were tested under the same abnormal conditions. 68 working deployments doesnt mean all 68 were safe under every condition.

## multicast and the backups

duffy's explanation at the [2 dec hearing](https://www.commerce.senate.gov/press/dem/release/cantwell-presses-duffy-on-root-cause-of-nov-13-nationwide-ground-stop/) was that the equipment at the remote site was improperly programmed to multicast directly rather than sending requests through a central hub, resulting in a data loop.

multicast is just a way of sending traffic to a group of recipients rather than individually addressing each one. its a normal part of networking. having it enabled on a device doesnt on its own explain a loop or why other devices got overwhelmed.

the FAA has talked about excessive signalling and connection attempts, and duffy has talked about a loop. id like to know whether this was primarily a forwarding problem or whether the routers were getting overwhelmed processing signalling/control traffic. you can have a router struggling to maintain network state even when the links themselves arent saturated. excessive traffic replication could also have overwhelmed forwarding resources or links. we dont have the data to tell which actually happened, or whether it was a combination.

and then the backup connection. this was the thing i kept asking about in nov.

having two physically different connections is useful if one gets cut. if both are using some of the same infrastructure and services further down the line, you can still end up with a common failure domain. a second link doesnt help much when the problem isnt simply that the first link is down.

bedford's account specifically involves the backup copper connection in the cascade. he also said the incident revealed a dormant vulnerability in the network design, and that theyre checking the rest of the network for similar issues.

how independent were the two paths? how much of the downstream equipment did they share? and what was there to prevent a problem at a remote site affecting services elsewhere?

without the actual technical report its difficult to say what the backup was expected to do under those conditions, let alone why it didnt contain the problem.

## weve been here before

bedford brought up a previous FTI outage on 19 nov 2009 and acknowledged that the safeguards introduced following it needed revisiting. some accounts give other dates, but the original reports are quite clear about the 19th.

i went back to the [FAA review panel report](https://www.faa.gov/air_traffic/publications/media/FTI_Phase1.pdf) and the [DOT IG's review dated 17 june 2010](https://www.oig.dot.gov/sites/default/files/WEB%20FILE2_FTI%20%20Nov%2019%20outage-6-18-10_Final%20Signature%28a%29%20%282%29.pdf).

Harris (now L3Harris) was doing work on FTI. a configuration error had been made on a temporary router at Los Angeles Center on 21 oct 2009 and had gone unnoticed. it wasnt until the link was rebuilt with a replacement router on 19 nov that the problem manifested. the overload showed up at Salt Lake City Center and about 75% of routes on the fibre network were blocked for roughly 5 hours. early reporting had it originating in Salt Lake City, but thats where the failure showed up, not where the configuration error was introduced.

129 FAA facilities were affected when the impact shouldve been limited to 21, and there were 820 flight delays. no national GS that time.

the FAA's review panel found Harris had maintenance procedures and checklists but wasnt properly verifying their execution or routinely checking routing configurations against a master routing table.

and the monitoring? the IG found an error in Harris's alerting tool, which was supposed to alert when a router's CPU utilisation exceeded 60% for 10 minutes. an attempt to filter out recurring CPU utilisation alarms for one router at the FAA's Technical Center ended up filtering them out for every router on FTI. Harris initially chased the wrong problems. the IG described the FAA's oversight as reactive rather than proactive, with the FAA unaware of the configuration errors.

both Harris and the FAA acknowledged that an inherent risk of critical outages would remain as more services moved onto the network.

17 years ago. same contractor, same network, a problem introduced during earlier work, a local change affecting a much larger part of the network, issues with the monitoring and questions about the FAA's oversight.

not saying the two failures were identical at the protocol level. but the fact we're still having these discussions 17 years later is a bit concerning.

## L3Harris, HPE and Cisco

L3Harris says its an incompatibility between two types of equipment made worse by the upgrade, and that a software modification has been requested.

HPE maintains that the CTP worked as configured. Cisco's [statement to CRN on 2 dec](https://www.crn.com/news/networking/2026/transportation-secretary-sean-duffy-s-hardest-hitting-comments-on-faa-air-groundstop-network-shutdown-l3harris-technologies-hpe-juniper-cisco) attributes the problem to a configuration error by the network operator during maintenance, based on its analysis and lab reproductions.

the WSJ reporting on Cisco's postmortem ([CellStream's discussion here](https://www.cellstream.com/2026/12/03/faa-outage-cisco-postmortem/)) also points to the placement of the Juniper equipment with broadcasting functionality enabled and how long it took L3Harris to detect the problem. worth noting that the WSJ account refers to broadcasting, while multicast is the term used by HPE and duffy.

apparently the software modification was requested from Cisco. HPE says it wasnt asked to provide one. Cisco disputes the idea that changing its software would resolve an operational configuration error.

the incompatibility and configuration explanations arent necessarily mutually exclusive. two devices can both work as designed and still interact badly under a particular configuration. a software change could potentially make the equipment more resilient under abnormal conditions without a defect in that software having caused the original problem.

but what is the requested change actually supposed to do? nobody's explained that in much detail yet.

## monitoring, oversight and the logs

duffy acknowledged that the monitoring was inadequate and said it took roughly 4 hours to find the source of the problem.

i wouldnt expect them to work out the entire root cause in real time, but finding and isolating the source of the abnormal traffic is a different thing. were there alerts for the abnormal traffic or router resource utilisation? was there enough telemetry to work out where it was coming from? was anyone monitoring the wider network while the work was being done?

duffy says they intend to improve the contractor's monitoring and introduce independent monitoring at the FAA. good, because if the FAA relies on the contractor for all its information about the state of the network its difficult for it to independently assess how the contractor dealt with an incident.

then theres the logs. duffy told the senate that L3Harris hadnt handed them over. L3Harris says FAA officials had full access to review them at its headquarters from 14 nov. [Reuters covered both accounts](https://www.reuters.com/business/autos-transportation/l3harris-refuses-turn-over-logs-november-ground-stop-issue-us-says-2026-12-02/).

access to review the logs at L3Harris and having copies of those logs to do your own analysis arent the same thing. could explain the disagreement but neither side has made that particularly clear.

there are also [written questions for the record](https://www.commerce.senate.gov/wp-content/uploads/2026/12/Democratic-QFRs-for-Mr-Smith.pdf) from Senate Commerce Democrats to Loren Smith Jr., the nominee for assistant secretary for transportation policy, following his 1 dec nomination hearing. they ask about the logs, L3Harris's root cause analysis, the requested software modification, changes to maintenance approval procedures in march 2025 and the use of multicast. Smith referred the questions to duffy or the FAA rather than giving technical answers himself.

on 2 dec duffy [requested a DOT IG investigation](https://www.transportation.gov/briefing-room/us-transportation-secretary-sean-p-duffy-asks-usdot-inspector-general-investigate) and an audit of the FAA's oversight of the FTI contract. among other things they want to know about testing, installation procedures, monitoring and incident response, whether L3Harris breached its contract, misrepresented anything or submitted false claims. these are questions for the investigation, not findings that any of that has happened. L3Harris says it welcomes the investigation.

theres been a lot of focus on the technician who did the installation. id also like to know who authorised it after the previous failed attempt, and what review took place in between.

duffy said they saw El Dorado as a remote site that would have little to no impact on the NAS. the importance of the services a site provides locally isnt necessarily an indication of how much damage a failure there can do elsewhere in the network. as we've now seen.

[WaPo reported on 17 nov](https://www.washingtonpost.com/transportation/2026/11/17/faa-oversaw-signed-off-repair-work-before-nationwide-ground-stop/) that the FAA supervised and signed off on the work, while [CNN's report on the 18th](https://ktvz.com/politics/cnn-us-politics/2026/11/18/exclusive-there-was-no-monitoring-sources-say-faa-had-little-oversight-of-work-that-led-to-nationwide-ground-stop/) raised questions about how much actual technical oversight there was. bedford and duffy have discussed the difficulty of maintaining the expertise necessary to oversee the contractor's equipment.

having an FAA technician present doesnt mean they can actually assess whether what the contractor is doing is safe. if they dont have the training or information necessary to assess the work, what exactly is the signoff checking?

i get why the FAA contracts out the operation of FTI. that doesnt mean it should be dependent on the contractor to evaluate the safety of the contractor's own work.

## the AI thing

still havent seen evidence that SMART caused the outage. the FAA says it didnt and the findings so far point to the telecom upgrade.

cantwell did ask duffy about an AI scheduling tool at the 2 dec hearing though, specifically whether it had a role in scheduling the work and whether there was human approval after the unsuccessful attempt in oct.

thats a separate question from whether SMART caused the GS. even if a tool was used to schedule the work, it doesnt mean it caused the configuration error. we dont have enough info to establish that a scheduling tool played a consequential role at all.

## the aftermath

the other thing i came across was the [11 dec DOT enforcement notice](https://www.transportation.gov/resources/individuals/aviation-consumer-protection/enforcement-notice-regarding-reporting) concerning tarmac delay reporting under 14 CFR Part 259. airlines can submit consolidated information rather than individual narratives for qualifying delays from 15:30 ET on 13 nov through 23:59 ET on 15 nov.

doesnt get rid of the underlying obligations to provide food, water, working lavatories or medical assistance, or prevent the DOT from asking for more info.

cantwell has cited ~18k disrupted flights and 1.5m+ affected passengers. Reuters has also reported over 18k cancellations across the three days, so cancellations alone were in that range. as with the numbers in the earlier posts, different sources were measuring different things over different time periods.

## where does that leave us

we now have a much better idea of what went wrong during the installation but we still dont have the full sequence of network events. the FAA's explanation involves the faulty fibre line, the configuration and the backup copper connection. HPE has confirmed multicast was enabled unnecessarily. Cisco's findings as reported point towards configuration and placement. what joins all those things together at the network level is the bit thats still missing.

i want to know why the initial installation failed, what was tested before the second one, what actually overwhelmed the network, why it wasnt contained and what theyve done to verify it wont happen again. and id quite like to see how the monitoring and maintenance procedures have changed since the 2009 outage.

back in nov duffy was talking about "1980s little copper lines" and blaming old equipment. the equipment is old, it does need replacing and im not arguing against the funding needed to do it. but this happened during an upgrade that was supposed to improve the network.

replacing equipment doesnt fix the way changes are approved, tested or monitored. theres going to be quite a lot more of this work over the next few years, and much of it needs to happen while the NAS is still operational.

the IG investigation should be interesting. hopefully we'll also get a proper technical postmortem this time.

## sources and further reading

**government and congressional records**

- [FAA Q&A, 15 nov](https://www.faa.gov/newsroom/nationwide-ground-stop-questions-and-answers)
- [Senate Commerce Democrats' letter, 16 nov (released 17 nov)](https://www.commerce.senate.gov/press/dem/release/commerce-committee-democrats-demand-clear-fact-based-answers-from-dot-faa-on-root-cause-of-nov-13th-nationwide-ground-stop/)
- [Cantwell questions Duffy, 2 dec](https://www.commerce.senate.gov/press/dem/release/cantwell-presses-duffy-on-root-cause-of-nov-13-nationwide-ground-stop/)
- [Questions for the record to Loren Smith Jr.](https://www.commerce.senate.gov/wp-content/uploads/2026/12/Democratic-QFRs-for-Mr-Smith.pdf)
- [DOT IG investigation request, 2 dec](https://www.transportation.gov/briefing-room/us-transportation-secretary-sean-p-duffy-asks-usdot-inspector-general-investigate)
- [DOT tarmac delay enforcement notice, 11 dec](https://www.transportation.gov/resources/individuals/aviation-consumer-protection/enforcement-notice-regarding-reporting)
- [FAA FTI review panel report on the 19 nov 2009 outage](https://www.faa.gov/air_traffic/publications/media/FTI_Phase1.pdf)
- [DOT IG review of the 2009 outage, 17 june 2010](https://www.oig.dot.gov/sites/default/files/WEB%20FILE2_FTI%20%20Nov%2019%20outage-6-18-10_Final%20Signature%28a%29%20%282%29.pdf)

**statements and reporting**

- [L3Harris updated statement, 30 nov](https://www.l3harris.com/newsroom/press-release/2026/11/l3harris-updated-statement-related-nov-13-ground-stop)
- [CRN interview with Antonio Neri, 23 nov](https://www.crn.com/news/networking/2026/ceo-antonio-neri-says-hpe-circuit-to-packet-device-worked-as-configured-in-faa-network-shutdown-crn-exclusive)
- [CRN, HPE and Cisco responses, 2 dec](https://www.crn.com/news/networking/2026/transportation-secretary-sean-duffy-s-hardest-hitting-comments-on-faa-air-groundstop-network-shutdown-l3harris-technologies-hpe-juniper-cisco)
- [CNBC, lab reproduction, 18 nov](https://www.cnbc.com/2026/11/18/faa-ground-stop-router-investigation.html)
- [CNN, oversight, 18 nov](https://ktvz.com/politics/cnn-us-politics/2026/11/18/exclusive-there-was-no-monitoring-sources-say-faa-had-little-oversight-of-work-that-led-to-nationwide-ground-stop/)
- [CNN, configuration finding, 24 nov](https://krdo.com/politics/cnn-us-politics/2026/11/24/exclusive-faa-probe-zeros-in-on-culprit-of-nationwide-ground-stop-but-agency-still-faces-tough-questions/)
- [ABC, Bedford testimony, 1 dec](https://abcnews.com/US/faa-chief-bad-installation-router-led-nationwide-ground/story?id=138570563)
- [Reuters, logs dispute, 2 dec](https://www.reuters.com/business/autos-transportation/l3harris-refuses-turn-over-logs-november-ground-stop-issue-us-says-2026-12-02/)

**more on the networking side**

- [CellStream, the CTP platform](https://www.cellstream.com/2026/11/24/research-behind-the-hpe-ctp-platform-used-in-the-faa-network/)
- [CellStream, fibre fault and network design](https://www.cellstream.com/2026/12/01/faa-outage-fiber-fault-network-design-flaw/)
- [CellStream, monitoring and multicast](https://www.cellstream.com/2026/12/02/faa-outage-update-who-is-watching-the-network/)
- [CellStream, the reported Cisco postmortem](https://www.cellstream.com/2026/12/03/faa-outage-cisco-postmortem/)
- [TechTarget, networking experts question the explanation, 10 dec](https://www.techtarget.com/news/experts-question-faa-ground-stop-narrative-as-more-details-emerge/876963/)
