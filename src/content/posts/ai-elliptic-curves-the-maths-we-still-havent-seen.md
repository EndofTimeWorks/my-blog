---
title: "AI, elliptic curves and the maths we still haven't seen"
description: "ten days later: the new ECDLP papers, what Lean actually verified, the certificate deadlines and why i'm still advocating for hybrid cryptography."
pubDate: "2026-12-15"
---

it's been ten days since [my original article](/posts/ai-elliptic-curves-post-quantum-cryptography) on AI-assisted cryptanalysis and the rather sudden urgency surrounding post-quantum cryptography.

we've gotten a better idea of what Anthropic and OpenAI reportedly discovered, a response from Daniel J. Bernstein and Tanja Lange, more information about the Bochum paper and, as of today, yet another paper claiming a subexponential algorithm for elliptic-curve discrete logarithms.

we're also apparently at the point where cryptographers are having to ask AI companies for access to the tools they use to investigate cryptographic problems.

what we still haven't gotten is the maths behind the privately disclosed discoveries.

**the short version**

- Anthropic reportedly discovered a weakness in elliptic-curve cryptography in October. OpenAI largely replicated the finding in November.
- exploiting the weakness could reportedly cost hundreds of millions to billions of dollars without requiring a quantum computer. what that estimate accounts for remains unclear.
- Bernstein and Lange point out that a theoretical construction with comparable per-key complexity to the rumoured cube-root attack has existed since 2012.
- the Bochum paper has identifiable authors and a documented version history. its headline complexity result is conditional, and its algorithm isn't competitive at deployed curve sizes.
- the same paper discusses classical algorithms for certain lattice problems, including Module-LWE. it doesn't demonstrate a practical attack against ML-KEM or ML-DSA.
- Kaiyi Zhang has published an AI-generated preprint claiming an even better asymptotic ECDLP bound. its explicit constant isn't covered by the end-to-end Lean proof, and the work awaits human review.
- Chrome, Edge, Firefox and Apple are preparing to distrust certain P-256 CA certificates. Cloudflare is renewing over 100 million certificates.
- hundreds of cryptographers have signed an open letter concerning restrictions on AI-assisted cryptanalysis.

as of December 15th, i haven't found a publicly demonstrated practical break of P-256, X25519, Ed25519, ML-KEM or ML-DSA arising from these discoveries.

**contents**

- [what did the AI labs actually find?](#what-did-the-ai-labs-actually-find)
- [the Bochum paper](#the-bochum-paper)
- [the lattice results](#the-lattice-results)
- [the other subexponential algorithms](#the-other-subexponential-algorithms)
- [about that cube-root attack](#about-that-cube-root-attack)
- [what about the other curves?](#what-about-the-other-curves)
- [what companies are actually doing](#what-companies-are-actually-doing)
- [HNDL doesn't require a quantum computer](#hndl-doesnt-require-a-quantum-computer)
- [why i still prefer hybrid cryptography](#why-i-still-prefer-hybrid-cryptography)
- [authentication, again](#authentication-again)
- [restricting cryptographic research](#restricting-cryptographic-research)
- [governments and regulators](#governments-and-regulators)
- [what i'd actually do rn](#what-id-actually-do-rn)
- [what we actually know](#what-we-actually-know)
- [closing thoughts](#closing-thoughts)
- [further reading](#further-reading)

## what did the AI labs actually find?

on December 7th, The New York Times reported that Anthropic discovered a weakness in elliptic-curve cryptography in October, with OpenAI largely replicating the finding in November.

that's more specific than the [December 5th joint statement](https://openai.com/index/joint-statement-recent-advances-cryptography/), in which the 2 companies acknowledged weaknesses in the maths behind existing cryptography but didn't name the affected algorithms. they said these particular findings don't affect NIST's post-quantum standards and are unrelated to Anthropic's public lattice research.

the Times couldn't determine how severe the weakness was, either. some of its sources said the weakness wasn't theoretical and that an attack wouldn't require a quantum computer. one person familiar with the matter suggested that it appeared to affect a weaker form of elliptic-curve cryptography. that is a more concerning account than a purely asymptotic improvement, but it still doesn't tell us what parameters were attacked or establish a publicly demonstrated practical attack.

i'm not entirely sure what we're supposed to take away from "weaker form" here. it could refer to smaller parameters, a particular family of curves or something else. we haven't been given enough information.

subsequent reporting on December 9th suggested that Anthropic estimated the cost of exploiting the weakness at hundreds of millions to billions of dollars, without a quantum computer.

that's obviously an enormous amount of money, but we're discussing adversaries that may very well have that sort of money.

one of the reasons we use cryptography with approximately 128 bits of classical security is that the computational resources necessary to attack it directly should be well beyond what even a government can reasonably obtain. the reported cost would be a departure from that assumption if it applies to the curves and parameters we're concerned about.

unfortunately, the dollar figure isn't particularly useful without knowing what it accounts for.

there's a difference between spending a billion dollars to recover one key and spending a billion dollars to construct something that can subsequently recover keys at a significantly lower cost. does the estimate include the cost of storage, hardware, electricity and preprocessing? can any of that preprocessing be reused?

we don't know. it's a reported estimate from discussions involving the company, government agencies and internet companies, not a published resource analysis we can reproduce.

[Filippo Valsorda's December 2nd analysis](https://words.filippo.io/nsa-advisory/) interprets the NSA's recommendations as evidence that 256-bit curves may have been broken or weakened. that remains a reasonable interpretation of the advisory, but the recommendations aren't themselves a proof of an attack.

Bruce Schneier's [December 15th Crypto-Gram](https://www.schneier.com/crypto-gram/archives/2026/1215.html) also includes his earlier report of hearing from a source that P-256 had been broken, and republishes his [December 8th Guardian essay](https://www.schneier.com/essays/archives/2026/12/ais-cryptography-breakthroughs-present-a-danger-and-an-opportunity.html), also posted to his blog on December 9th. in it, he argues there is evidence that the NSA knew about this type of attack around a decade ago. the newsletter doesn't establish the mechanism, cost or discovery date of the private attack. "broken" in cryptography can also refer to an improvement over the expected security of an algorithm without meaning that someone can routinely recover its keys.

sources:

- [The New York Times, December 7th](https://www.nytimes.com/2026/12/07/us/politics/nsa-encryption-ai.html)
- [syndicated copy of the December 7th reporting, published December 8th](https://www.inquirer.com/news/nation-world/ai-national-security-break-encryption-elliptic-curve-cryptography-anthropic-openai-china-20261208.html)
- [The New York Times, December 9th](https://www.nytimes.com/2026/12/09/us/anthropic-ai-encryption-internet-security.html)
- [the December 2nd joint government statement](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/)

## the Bochum paper

in my original article, i mentioned a PDF in the bochum-crypto/subexponential-ecdl GitHub repository. at the time, i couldn't establish much about who wrote it or where it had been published.

the paper is titled *A Subexponential Time Algorithm for Elliptic Curve Discrete Logarithm*, by Akshima, Renas Bacho, Yu-Hsuan Huang, Eike Kiltz, Aysan Nishaburi, Samin Nooripoor, Noah Tittelbach and Emiel Wiedijk, affiliated with Ruhr University Bochum and the Max Planck Institute for Security and Privacy.

| date (2026) | what happened |
|---|---|
| October 28th | initial release, version 0.1 |
| October 29th | version 0.2 |
| December 2nd | major revision, version 1.0 |
| December 3rd | received by ePrint |
| December 9th | approved by ePrint |

the first 3 dates are from the manuscript itself, and the latter 2 are from the archive's publication history. this is the same work that was publicly available in October, not an entirely new discovery from December 9th.

the claimed expected running time of the algorithm is:

$$
2^{O\left(\frac{b}{(\log b)^{1/4}}\right)}
$$

where $$b$$ is the bit length of the underlying prime field. the improvement over generic square-root algorithms is asymptotic when the subgroup order has a comparable bit length.

one of the reasons elliptic-curve cryptography is useful is that we can achieve comparable security to RSA with substantially smaller keys. we've had subexponential algorithms for integer factorisation for quite some time. we haven't historically had a general-purpose classical subexponential algorithm for the ECDLP on appropriately selected elliptic curves.

assuming the Bochum result is correct, that's a significant mathematical development.

the authors themselves acknowledge that the estimated crossover with Pollard's rho is far beyond the sizes of P-256, P-521 and Ed25519. an algorithm can have better asymptotic complexity than another whilst being slower at every input size we'd realistically encounter.

we haven't established that this work has anything to do with the privately disclosed ECC weakness, either.

### a caveat about the maths

the construction relies upon OpenAI's Boolean tensor contraction research. in the AI disclosure on page 32, the authors explicitly say that they "did not attempt to independently verify that theorem", referring to Theorem D.1 of OpenAI's work. the theorem hadn't been peer-reviewed.

so the headline complexity result is conditional.

footnote 4 describes another route to the same asymptotic ECDLP bound using network-counting techniques from Anthropic's separate research into refuting the exponential time hypothesis. the authors also reference an alternative proof of the ETH refutation by Noam Mazor and Rafael Pass, which remains a preprint.

the ECDLP result doesn't depend exclusively upon OpenAI's theorem. that doesn't mean it's been unconditionally established.

### what does refuting ETH actually mean?

the exponential time hypothesis (ETH) is essentially the conjecture that there's some constant $$\delta > 0$$ for which 3-SAT cannot be solved by a deterministic algorithm in time $$O(2^{\delta n})$$, ignoring polynomial factors in the input length, where $$n$$ is the number of variables.

a fair amount of complexity theory relies upon this assumption. refuting it would be significant, but wouldn't establish that $$P=NP$$.

consider an algorithm running in:

$$
2^{n/\log n}
$$

that's subexponential in $$n$$ whilst still being superpolynomial. the amount of computation involved can become absurdly large rather quickly.

refuting ETH also doesn't automatically give us an efficient algorithm for breaking cryptography. the problems underlying much of our public-key cryptography aren't even known to be NP-hard. we'd need to translate the improvement into an algorithm for those particular problems, and that algorithm would need to be competitive at the parameters we're using.

that's part of what makes the Bochum paper interesting. it claims to establish such a connection for the ECDLP, albeit without an apparent practical improvement against today's curves.

### the Lean formalisation

the authors have formalised parts of their work in Lean 4.

the formalisation covers correctness, failure probability, the number of calls to the contraction solver and the sizes of the networks passed to it.

it doesn't establish the solver's running time. the underlying contraction theorem is left out of the formalisation, and the running-time analysis is conducted separately in the manuscript.

having machine-checked proofs of parts of the construction is useful. it isn't equivalent to a machine-checked proof of the headline complexity bound, which is pretty much the entire reason we're discussing the paper.

sources:

- [IACR ePrint 2026/3187](https://eprint.iacr.org/2026/3187)
- [accessible manuscript, including footnote 4, page 32 and Appendix D](https://opencryptology.org/2026/3187/text)
- [original repository and Lean formalisation](https://github.com/bochum-crypto/subexponential-ecdl)
- [OpenAI's ETH preprint](https://github.com/openai/math/blob/main/preprints/The-Exponential-Time-Hypothesis-is-False-October-25-2026/paper.pdf)
- [Mazor and Pass, ECCC TR26-347](https://eccc.weizmann.ac.il/report/2026/347/)
- [Impagliazzo and Paturi, On the Complexity of k-SAT](https://www.sciencedirect.com/science/article/pii/S0022000000917276)

## the lattice results

something i didn't discuss in my original article is that the Bochum paper's applications aren't limited to elliptic curves.

Appendix B discusses inversion of local functions. Appendix C discusses Ring-LPN and Module-LWE. the latter is particularly relevant considering it's one of the mathematical problems underlying both ML-KEM and ML-DSA.

the general form of a Module Learning With Errors problem is:

$$
\mathbf{b}=\mathbf{A}\mathbf{s}+\mathbf{e}
$$

where $$\mathbf{A}$$ is a public matrix, $$\mathbf{s}$$ is the secret and $$\mathbf{e}$$ is an error term, with arithmetic over an appropriate polynomial ring. the error is part of what makes recovering the secret difficult.

the paper claims classical algorithms for certain instances of this problem in time:

$$
2^{O\left(\frac{n}{\sqrt{\log n}}\right)}
$$

with polynomial space requirements. here $$n$$ denotes polynomial degree, not a curve's bit size or the advertised security level of a cryptographic algorithm. Theorems 8 and 9 address different settings and depend upon the earlier contraction result.

### ML-KEM and ML-DSA

both use polynomial rings of degree 256, but their moduli differ.

| algorithm | polynomial degree | modulus |
|---|---:|---:|
| ML-KEM | 256 | 3329 |
| ML-DSA | 256 | 8380417 |

Theorem 9 requires a prime modulus with $$n<q\leq n^C$$ for a constant $$C$$, along with a congruence requirement and other assumptions. for the ring defined by $$X^{256}+1$$, the relevant congruence condition is:

$$
q\equiv 1\pmod{512}
$$

for ML-KEM:

$$
3329\bmod 512=257
$$

for ML-DSA:

$$
8380417\bmod 512=1
$$

so ML-DSA's modulus meets that particular condition, whilst ML-KEM's doesn't.

before anybody takes this as meaning that ML-DSA is broken and ML-KEM is unaffected, the modulus condition is only one part of the theorem. the secret and error distributions, available samples and other parameters also matter. Theorem 8 addresses a constant-modulus setting with different assumptions.

matching one condition doesn't establish applicability of the entire attack, let alone that it would be competitive. failing it doesn't exclude every other result in the paper.

### concrete security

the paper doesn't give us a concrete, competitive attack against the parameter sets defined in FIPS 203 or FIPS 204.

lattice cryptography has already undergone extensive cryptanalysis. a new attack needs to be compared against the best existing attacks, not simply against exhaustive search.

there's also a distinction between the polynomial degree and module rank. ML-KEM-512, ML-KEM-768 and ML-KEM-1024 all use degree 256. their security levels differ primarily through the module rank and other parameters. an asymptotic improvement obtained by increasing degree whilst holding rank fixed doesn't directly give us a new security estimate for those parameter sets.

we can't just substitute 256 into the running-time expression, ignore the big-O notation and call the result the security level of ML-KEM.

i haven't found an explicit attack against Module-SIS in the paper, either. that wouldn't necessarily protect ML-DSA if its Module-LWE assumptions failed, since recovering signing secrets would be a problem regardless of whether an attacker could solve Module-SIS.

as things stand, neither standard has been shown to be practically compromised by these results.

### keeping the research separate

| research | what it concerns |
|---|---|
| OpenAI's Boolean tensor contraction work | classical complexity and tools for subsequent theoretical attacks |
| Anthropic's ETH research | another route to the Bochum ECDLP bound |
| Bochum paper | classical subexponential results for ECDLP and certain lattice problems |
| Anthropic's November 30th lattice research | quantum algorithms and theoretical results concerning lattices |
| private disclosures | mathematical weaknesses whose technical descriptions remain unavailable |

the [Cryptography Incident Review Group](https://cirg.org/statements/1/) distinguishes Anthropic's quantum lattice results from the classical subexponential research based on OpenAI's work. its assessment of the former indicates substantially higher resource requirements than existing attacks at current NIST parameters.

that assessment doesn't automatically extend to every theorem in the Bochum paper. likewise, the alternative derivation of the Bochum ECDLP bound doesn't necessarily establish all of its other results independently of OpenAI's contraction theorem.

i don't see a reason here to abandon ML-KEM or ML-DSA. i do see another reason to develop alternatives that don't exclusively depend upon structured lattices.

sources:

- [Bochum manuscript, Appendix C](https://opencryptology.org/2026/3187/text)
- [FIPS 203, ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [FIPS 204, ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)

## the other subexponential algorithms

Bochum isn't the only group working on this.

Shuchang Liu, Bingsheng Zhang and Kui Ren submitted [ePrint 2026/3020](https://eprint.iacr.org/2026/3020) in November. their paper, *A Deterministic Subexponential-time Algorithm for the Discrete Logarithm Problem*, claims a deterministic worst-case algorithm for discrete logarithms in prime fields and on prime-order elliptic curves, conditional on OpenAI's tensor contraction work.

writing $$b=\lceil\log_2 p\rceil$$, their stated time bound is:

$$
2^{O\left(\frac{b}{\sqrt{\log\log b}}\right)}
$$

Ajitesh Saroha responded in [ePrint 2026/3145](https://eprint.iacr.org/2026/3145), received December 1st and approved December 4th. his analysis identifies a parameter choice in the original construction that makes it slower than exhaustive search up to an astronomically large threshold. he also proposes a different parameter choice and extends the construction to arbitrary elliptic curves over prime fields.

this is another illustration of why the asymptotic expression alone isn't a useful estimate of the cost of attacking a real curve. the critique concerns that particular construction, not every possible subexponential algorithm.

### today's paper

on December 15th, Kaiyi Zhang of Tsinghua University submitted *Elliptic Curve Discrete Logarithms in L[1/2] Time* to Hexagon. the repository lists December 15th as the submission date and GitHub shows releases on the 15th, although the currently available manuscript is dated December 16th. i'm distinguishing the archive date from the date printed on the paper.

the explicit bound claimed in Theorem 1.2 is:

$$
L_q\left[\frac12,\sqrt{12}\right]
=\exp\left((\sqrt{12}+o(1))\sqrt{\ln q\,\ln\ln q}\right)
$$

where $$q$$ is the size of the finite field. this is a substantially better asymptotic class than the bounds discussed earlier.

more generally, the notation is:

$$
L_q[\alpha,c]
=\exp\left((c+o(1))(\ln q)^\alpha(\ln\ln q)^{1-\alpha}\right)
$$

with $$0\leq\alpha\leq1$$ and $$c>0$$. smaller values of $$\alpha$$ give slower growth asymptotically. this isn't a formula for the exact running time at a particular field size.

the paper describes a deterministic approach using elliptic nets and weighted sums to recover a discrete logarithm. there's also a separate algorithm with a claimed Lean proof of a worst-case single-tape bound of:

$$
L_q[1/2,c]
$$

for some unspecified absolute constant $$c>0$$.

these are different algorithms. there's also a difference between the bit-level running time used in Zhang's single-tape analysis and the group-operation count typically used for Pollard's rho. the two aren't directly comparable without accounting for the cost of the operations and the computational model.

the [ec-dlog-lean-v1 release](https://github.com/kzoacn/math/releases/tag/ec-dlog-lean-v1) reports that its complete Lean build checked 522 local modules and that two external proof checkers, Nanoda and con-leche, accepted the raw exports of the search and single-tape theorems. this concerns the algorithm with an unspecified asymptotic constant. the supplementary checks for Theorem 1.2 address some of its cost analysis, but the explicit $$\sqrt{12}$$ bound hasn't been formally verified end to end.

the provenance statement is particularly interesting. Zhang set the research objective; OpenAI Codex contributed substantially to the design, derivations, Lean formalisation, testing and writing. according to the author, the manuscript is primarily AI-generated and "no part of the work has been both checked and understood by a human."

i haven't independently run or audited the Lean development. even a successful build would leave the question of whether the formal statement faithfully captures the intended mathematical problem and cost model.

if the results hold up, they're worth paying attention to. at the moment, i wouldn't assign new security estimates to any deployed elliptic curve on the basis of this paper. the author hasn't claimed practical performance, and the asymptotic constant and lower-order terms haven't been established as a concrete cost estimate.

there's also no publicly established connection between this preprint and the private discoveries reported to the US government.

sources:

- [Liu, Zhang and Ren, accessible manuscript](https://opencryptology.org/2026/3020/text)
- [Saroha's response, accessible manuscript](https://opencryptology.org/2026/3145/text)
- [Zhang's new preprint and provenance statement](https://hexagonmath.org/2612.02490v1)
- [release for the explicit bound](https://github.com/kzoacn/math/releases/tag/ec-dlog-sqrt12-v1)
- [separate Lean proof release](https://github.com/kzoacn/math/releases/tag/ec-dlog-lean-v1)

## about that cube-root attack

on December 14th, Daniel J. Bernstein and Tanja Lange published a statement concerning the rumours of an attack against P-256 requiring approximately $$2^{86}$$ elliptic-curve computations per key.

if you're unfamiliar with Bernstein, he's the person behind Curve25519 and ChaCha20, amongst quite a few other things you probably use without realising it. Lange has also done extensive research into elliptic-curve and post-quantum cryptography.

their point is that a theoretical construction with comparable per-key complexity has existed since 2012.

their paper, *Non-uniform cracks in the concrete: the power of free precomputation*, describes a construction with approximately these resource requirements:

| resource | approximate requirement |
|---|---:|
| initial construction | $$2^{170}$$ operations |
| table size | $$2^{86}$$ entries |
| latency | $$2^{86}$$ |
| computations per key | $$2^{86}$$ |

the $$2^{86}$$ operations are certainly an improvement over the usual $$2^{128}$$ estimate if we look exclusively at the number of computations necessary for each target.

unfortunately, somebody still has to do the $$2^{170}$$ operations beforehand.

and the table is quite large.

even if each entry occupied a single byte (which obviously isn't a realistic representation of an elliptic-curve table entry), we'd need approximately 77 yottabytes of storage.

$$
\frac{2^{86}}{10^{24}}\approx77.37\ \mathrm{YB}
$$

### uniform and non-uniform cryptanalysis

the distinction here is between an algorithm that attacks a problem without relying on problem-size-specific advice computed beforehand, and one that takes advantage of previously constructed information.

the latter can give us some interesting results, particularly if the initial computation only needs to be performed once.

if we express all the costs in comparable units, we can roughly describe the total cost of attacking $$N$$ keys as:

$$
C_{\mathrm{total}}(N)
=C_{\mathrm{preprocessing}}+C_{\mathrm{infrastructure}}
+\sum_{i=1}^{N}C_{\mathrm{target}}(i)
$$

this leaves out latency, parallelisation, memory bandwidth and all the other unpleasant details involved in maintaining that infrastructure.

if the initial investment can be distributed across millions of keys, the average cost per key may decrease significantly. that doesn't necessarily make the initial investment feasible.

some commentators think the rumoured cube-root attack is a rediscovery of Bernstein and Lange's 2012 construction. others think something considerably more useful has been discovered.

Bernstein and Lange discuss both interpretations without establishing which is correct. they argue that per-key computations alone are the wrong metric: conventional attack machines take less time to build, require less hardware and have lower latency. they also explicitly aren't claiming that P-256 is secure.

they reiterate their longstanding recommendation to deploy post-quantum cryptography as an additional layer alongside classical elliptic-curve cryptography, rather than relying on ECC alone. that is much closer to the approach i'm advocating here.

their work doesn't disprove the existence of an attack that hasn't been disclosed. it does give us a good reason not to start referring to P-256 as having 86 bits of classical security based on an operation count we don't understand the context of.

sources:

- [Bernstein and Lange's December 14th statement](https://projectbullrun.org/statements/20261214-cuberoot.html)
- [Non-uniform cracks in the concrete: the power of free precomputation, 2012](https://eprint.iacr.org/2012/318)

## what about the other curves?

the conventional generic attack against an elliptic-curve group of order $$n$$ requires approximately $$\sqrt{n}$$ group operations.

for a group of order approximately $$2^{256}$$:

$$
\sqrt{2^{256}}=2^{128}
$$

if we assume a hypothetical classical cube-root attack with comparable resource requirements:

$$
\sqrt[3]{2^{256}}=2^{256/3}\approx2^{85.33}
$$

applying the same hypothetical model to some other group sizes gives us:

| approximate group-order exponent | square-root exponent | hypothetical cube-root exponent |
|---:|---:|---:|
| 252 | 126 | 84 |
| 256 | 128 | 85.3 |
| 384 | 192 | 128 |
| 521 | 260.5 | 173.7 |

i've included 252 because the size of the underlying field isn't necessarily the same as the size of the relevant subgroup. Curve25519's prime-order subgroup has an order of approximately $$2^{252}$$.

these aren't revised security ratings. the table illustrates the difference between square-root and cube-root scaling, ignoring the optimisations, storage and other considerations involved in evaluating a real attack.

i still find it interesting that P-384 would retain an exponent of approximately 128 under the hypothetical cube-root model, considering how many companies are moving towards it.

but there are other reasonable explanations for that migration. we don't know whether the private discovery applies uniformly to different elliptic curves, relies upon particular algebraic properties or scales anything like the example above.

we can't derive the attack from the migration decisions and then use those same decisions as evidence that our derivation was correct.

for the time being, P-384, P-521 and appropriately sized RSA keys remain potential classical stopgaps. none of them addresses the quantum threat in the long term.

## what companies are actually doing

whilst we're discussing the possible mathematical implications, companies are already changing their infrastructure.

### Chromium

on December 10th, Chromium removed its recommendation for standalone X25519 from its internal cryptographic manifest. the manifest now points towards X25519MLKEM768 and ML-KEM-768 for new key exchanges.

this was a change to internal algorithm guidance, not the removal of X25519 support from Chrome or a change to every TLS connection the browser makes. X25519 is still a component of X25519MLKEM768.

[original Chromium commit](https://chromium.googlesource.com/chromium/src/crypto/+/e791c721219bf611b1b09ba70bbeabebe834e957)

### Cloudflare

on December 11th, Cloudflare announced that it would renew over 100 million certificates ahead of their normal renewal schedules. this includes migrating affected CA chains away from P-256 and moving individual P-256 certificate keys to P-384.

the target is January 15th, 2027.

Cloudflare is going further than the announced browser policies require, as those policies primarily concern certificate authority keys rather than every website using a P-256 key.

Cloudflare also announced ML-DSA authentication for Cloudflare Tunnel, with optional availability expected in January and general availability expected in February.

i'm particularly interested in the latter. we've had a fair amount of discussion about post-quantum key exchange, but considerably less discussion about how we're going to authenticate those connections.

[Cloudflare's December 11th announcement](https://blog.cloudflare.com/pq-your-domain/)

### Firefox and Apple

Mozilla's December 10th announcement identifies March 15th, 2027 as the intended date for Firefox to stop accepting publicly trusted TLS chains containing P-256 CA signatures. this follows its December 3rd announcement about accelerating post-quantum migration, including preferring P-384 for classical TLS key exchange when hybrid PQC isn't available.

Apple's Root Program Policy version 2.1 took effect on December 10th. it prohibits issuing subordinate CA certificates with P-256 keys, prohibits using P-256 CA keys to sign subscriber certificates or precertificates from January 15th, 2027, and specifies that Apple will block the P-256 CA certificates currently in its root programme on March 15th for every trust purpose.

the scope of the Apple policy is therefore broader than a change to website authentication in Firefox.

ZeroSSL also [confirmed its switch to its P-384 issuing CA](https://zerossl.com/p/ssl-in-late-2026) on December 14th at 14:00 UTC. Google Trust Services [says it may temporarily pause ECDSA issuance](https://developers.google.com/public-key-infrastructure/updates/december2026-issuing-ca-defaults) before deploying replacement P-384 or higher intermediates.

### upcoming deadlines

| date | announced change |
|---|---|
| December 10th, 2026 | Apple's restrictions on new P-256 subordinate CA certificates take effect |
| December 14th, 2026 | ZeroSSL moves ECC issuance to its P-384 issuing CA |
| January 2027 | optional ML-DSA authentication for Cloudflare Tunnel |
| January 15th, 2027 | Cloudflare's certificate migration target; Apple's P-256 CA signing restrictions for subscriber certificates |
| February 2027 | planned general availability of ML-DSA authentication for Cloudflare Tunnel |
| February 23rd, 2027 | Windows' announced distrust of P-256 roots in the Microsoft Trusted Root Program |
| March 15th, 2027 | announced P-256 CA trust changes for Chrome, Edge, Firefox and Apple |
| first half of 2027 | accelerated PQC migration at OpenAI and Anthropic |
| pending | NIST's revised deprecation timeline |

Microsoft's December 4th announcement specifically refers to ECDSA P-256 root certificates in the Microsoft Trusted Root Program. Windows gets the February 23rd deadline, Edge gets March 15th, and timelines for other Microsoft products are still being evaluated.

Cloudflare describes the Windows deadline more broadly in terms of CA certificates, so it's worth referring to Microsoft's own announcement for the exact scope.

the Chrome Root Program's CCADB notice specifies that its policy applies to TLS certificate chains terminating at roots in the Chrome Root Store. this includes P-256 root and subordinate CA keys, including cross-certificates.

Google updated its announcement on December 11th to clarify that locally trusted private PKIs aren't affected by this particular change.

again, nobody is universally banning every website certificate that happens to use a P-256 key.

if you're operating your own infrastructure, check the entire certificate chain. having an RSA-4096 or P-384 leaf certificate doesn't necessarily mean there isn't a P-256 CA key somewhere in that chain.

also, replacing your certificate doesn't inherently change the key exchange algorithm being negotiated by your TLS connections.

sources:

- [Chrome Root Program CCADB notice](https://groups.google.com/a/ccadb.org/g/public/c/E4M_IG6VT_o)
- [Google's announcement, updated December 11th](https://blog.google/security/keeping-https-connections-safe-in-chrome/)
- [Microsoft Trusted Root Program, December 4th announcement](https://github.com/TrustedRootProgram/Program-Requirements/blob/main/Announcements.md#december-4-2026) ([raw announcement text](https://raw.githubusercontent.com/TrustedRootProgram/Program-Requirements/main/Announcements.md))
- [Microsoft Edge announcement](https://blogs.windows.com/msedgedev/2026/12/04/post-quantum-certificate-changes-coming-to-microsoft-edge/)
- [Mozilla's December 3rd announcement](https://blog.mozilla.org/en/mozilla/post-quantum-transition/)
- [Mozilla's December 10th notice](https://groups.google.com/a/mozilla.org/g/dev-security-policy/c/Hz2eddjL68c)
- [Apple Root Program Policy 2.1 changes](https://github.com/apple/apple-root-program/pull/3)
- [Apple Root Program Policy 2.1 merge commit](https://github.com/apple/apple-root-program/commit/916c7490863fc85b2d6a4291d4c220f38316bbec)

## HNDL doesn't require a quantum computer

i think one of the more interesting implications of all of this is how it changes the way we discuss harvest now, decrypt later (HNDL).

we've spent so much time discussing HNDL in the context of quantum computers that the two have become almost synonymous.

but if somebody records an encrypted connection today and ten years from now finds an efficient way of recovering the original shared secret, it doesn't particularly matter whether they're using a quantum computer or some new classical algorithm.

the traffic gets decrypted either way.

this is also something conventional forward secrecy doesn't inherently address.

consider a full TLS 1.3 handshake using X25519 without an independent preshared secret. both endpoints generate ephemeral keys, exchange their public values and derive a shared secret. the ephemeral private keys are discarded once they're no longer needed.

if somebody subsequently obtains the server's long-term authentication key, that shouldn't allow them to decrypt the previously recorded session. that's what forward secrecy is protecting us against.

but if the attacker eventually obtains an efficient way of solving the mathematical problem underlying the ephemeral key exchange, they can potentially recover the relevant secrets from the recorded public values.

deleting the ephemeral private keys doesn't make the mathematical relationship disappear.

reusable preprocessing is particularly interesting in this context. an adversary who's been recording encrypted communications for years might have a different idea of what constitutes an acceptable initial investment than somebody who's only interested in recovering one particular key.

whether the privately disclosed attack actually permits that sort of reuse remains unknown. either way, we don't need to assume the existence of a cryptographically relevant quantum computer to justify taking HNDL seriously.

## why i still prefer hybrid cryptography

there's been some discussion about whether we should remove the classical component from hybrid key exchanges if the suspected weaknesses are indeed in classical ECC.

i don't particularly agree with that.

with X25519MLKEM768, we're combining secrets derived from two different mathematical problems. if the construction is secure, we aren't exclusively relying on either one.

| X25519 | ML-KEM | confidentiality of a recorded session against a passive attacker |
|---|---|---|
| secure | secure | protected |
| broken | secure | protected |
| secure | broken | protected |
| broken | broken | potentially compromised |

this assumes that the combiner preserves security when one component fails, the implementation is correct and the endpoints themselves haven't been compromised. it doesn't account for an active attacker capable of compromising authentication.

i wouldn't remove a useful component from a well-reviewed hybrid construction just because we suspect that component might have been weakened.

we don't know what future cryptanalysis of lattice-based cryptography will look like. the Bochum paper is itself a reminder of that.

ML-KEM isn't inherently secure because we've decided to call it post-quantum. it relies upon mathematical assumptions that we currently have reason to believe withstand both classical and quantum cryptanalysis.

those assumptions can still be challenged.

as of December 15th, the research i've found doesn't establish a practical break of standardised ML-KEM or ML-DSA arising from these disclosures. NIST continues to express confidence in its standards.

i'd continue deploying ML-KEM whilst developing alternatives based on different maths.

### HQC

on March 11th, 2025, NIST selected HQC (Hamming Quasi-Cyclic) for standardisation.

HQC is a code-based key-encapsulation mechanism. it was selected to provide an alternative to ML-KEM that doesn't rely on the same family of mathematical problems.

| algorithm | mathematical family | purpose | standardisation status |
|---|---|---|---|
| ML-KEM | structured lattices | key establishment | FIPS 203 |
| HQC | error-correcting codes | key establishment | selected; standard under development |
| ML-DSA | structured lattices | digital signatures | FIPS 204 |
| SLH-DSA | hash-based | digital signatures | FIPS 205 |

NIST originally anticipated finalising HQC in 2027. it isn't a finished standard yet, and i wouldn't delay deploying ML-KEM whilst waiting for it.

but it's exactly the sort of alternative i'd like to see more of.

having ML-KEM-512, ML-KEM-768 and ML-KEM-1024 available gives us different security and performance tradeoffs. it doesn't give us 3 fundamentally different mathematical assumptions.

if a useful general attack against structured lattices were discovered, increasing the parameters of another structured lattice-based algorithm might not be sufficient.

we also can't indefinitely rely on the classical component of a hybrid construction to protect us against weaknesses in the post-quantum component. a sufficiently capable quantum computer would already remove much of the protection offered by classical public-key cryptography.

we need alternatives within post-quantum cryptography itself.

sources:

- [NIST's assessment of recent cryptographic research](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security)
- [NIST's HQC selection announcement, March 11th, 2025](https://www.nist.gov/news-events/news/2025/03/nist-selects-hqc-fifth-algorithm-post-quantum-encryption)
- [NIST's PQC standardisation project](https://csrc.nist.gov/projects/post-quantum-cryptography)
- [FIPS 205, SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final)

## authentication, again

i mentioned this in my original article, but considering Cloudflare's announcement concerning ML-DSA, i think it's worth revisiting.

using post-quantum key exchange doesn't necessarily mean you're using post-quantum authentication.

you can have a TLS connection using X25519MLKEM768 whilst authenticating the server using ECDSA. you can have an SSH connection using mlkem768x25519-sha256 whilst authenticating the host using Ed25519 or RSA.

in both cases, an attacker recording the traffic may be unable to recover the shared secret even if the classical algorithms are subsequently compromised.

but an attacker who can forge authentication signatures whilst the connection is being established may be able to impersonate the endpoint. ML-KEM doesn't inherently prevent that.

conversely, somebody gaining the ability to forge an ECDSA signature tomorrow doesn't automatically gain the ability to decrypt every hybrid connection they recorded yesterday.

there's also considerably more to authentication than TLS and SSH. software updates, package repositories, firmware, secure boot and certificate authorities all depend on digital signatures. some of those trust roots are embedded in hardware that may remain in service for decades.

consider a device that verifies firmware updates using a classical public key embedded during manufacturing. if the underlying signature algorithm becomes forgeable, how do we replace that key?

does the device even have a mechanism for doing so? if it does, is that mechanism authenticated using the very algorithm we're trying to replace?

i'd rather not discover the answers to those questions after a practical attack becomes available.

ML-DSA, SLH-DSA and post-quantum certificate infrastructure deserve just as much attention as key exchange. SLH-DSA is particularly interesting in light of the lattice research because its security relies upon hash functions rather than structured lattice problems.

## restricting cryptographic research

this is probably the most frustrating development since my original article.

on December 6th, Reuters reported that the NSA was considering restrictions on AI-assisted cryptographic research. amongst the proposals were clearance requirements for researchers, limits on commercial users investigating cryptographic weaknesses and giving the government advance access to significant findings.

those were reported proposals, not enacted regulations. Reuters also reported, citing people familiar with the matter, that Google, OpenAI and Anthropic had already paused AI-assisted cryptanalysis research at the NSA's request. that remains a reported pause, not a publicly documented legal prohibition.

on December 8th, Anthropic actually announced restrictions on using its models to develop new or improved attacks against existing cryptographic algorithms, post-quantum algorithms and their underlying mathematical problems.

these restrictions even apply to participants in Anthropic's Cyber Verification Program. implementation debugging and remediation remain permitted, but researching the mathematical security of the algorithms themselves is subject to restrictions.

on December 11th, members of the cryptographic research community published an open letter asking for controlled access to frontier AI models for legitimate research.

amongst the signatories are Dan Boneh, Martin Hellman, Matthew Green, Bruce Schneier and Alfred Menezes. hundreds of researchers had endorsed the letter by December 14th.

i understand the reasoning behind coordinated vulnerability disclosure. if somebody discovers a practical attack against cryptography used throughout the internet, publishing everything before anybody has an opportunity to do something about it isn't necessarily a good idea.

but temporarily withholding the details of a vulnerability isn't the same thing as restricting legitimate research into the underlying mathematics.

the maths doesn't stop existing because Claude refuses to work on it.

nor does that refusal prevent another company, government or research group with access to a sufficiently capable model from making the same discovery.

what concerns me is that a relatively small number of organisations may end up having access to the tools necessary to investigate these problems, whilst the people responsible for independently evaluating cryptographic security are increasingly restricted from doing so.

we're already being asked to change substantial portions of our infrastructure based on mathematical discoveries that we haven't been shown. now we're also restricting some of the tools that researchers could use to independently investigate them.

i don't particularly like where that leads.

one of the reasons we have confidence in our cryptography is that people other than its designers have spent years trying to break it. i don't want that process replaced by assurances from a handful of AI companies and government agencies.

sources:

- [Reuters, December 6th reporting](https://www.reuters.com/world/us-nsa-weighing-restrictions-ai-powered-cryptography-work-2026-12-06/)
- [Anthropic's December 8th cryptanalysis restrictions](https://claude.com/changelog/cyber-safeguards-cryptanalysis)
- [A Statement from Cryptography Researchers, December 11th](https://cryptography-letter.ai/)
- [Axios, December 14th reporting](https://www.axios.com/2026/12/14/cryptographers-open-letter-openai-anthropic)

## governments and regulators

on December 7th, the Congressional Research Service published *Implications of AI Math Research for Encryption: Considerations for Policymakers* (IF13373).

the report discusses claims that AI-assisted research has identified weaknesses in some next-generation cryptographic standards, describing them as "not complete failures". it also indicates that the research doesn't appear to pose a practical threat to ML-KEM.

i'd use the report for its discussion of policy, not as an independent mathematical verification of any of the claimed breakthroughs.

the more interesting parts, at least to me, concern oversight of AI-assisted research, coordination between government agencies and AI companies, and the international implications of restricting that research.

American cryptographic standards are used throughout the world. decisions concerning the disclosure of weaknesses in those standards don't exclusively affect the United States.

on December 11th, Canada's Office of the Superintendent of Financial Institutions (OSFI) called upon federally regulated financial institutions to immediately accelerate their migration to post-quantum cryptography.

we're moving beyond government cybersecurity advisories and voluntary changes by technology companies. financial institutions are being expected to demonstrate progress towards migration.

which is easier said than done.

do you know everywhere your organisation uses cryptography? not just your public-facing services, but your backups, internal applications, embedded devices, third-party software and whatever unpleasant legacy systems are still doing something important despite nobody wanting to touch them.

do you know which of those systems can actually be updated?

supporting ML-KEM in a reverse proxy is useful, but it doesn't tell you whether the rest of your infrastructure is prepared for the failure of a cryptographic primitive.

this is what i mean when i talk about cryptographic agility. supporting a large number of algorithms isn't particularly helpful if you can't safely introduce new ones, remove old ones, prevent downgrade attacks or complete the migration without breaking everything in the process.

sources:

- [Congressional Research Service, IF13373, December 7th](https://www.everycrsreport.com/reports/IF13373.html)
- [OSFI's December 11th letter](https://www.osfi-bsif.gc.ca/en/guidance/guidance-library/osfi-expects-institutions-accelerate-post-quantum-cryptography-pqc-migration)

## what i'd actually do rn

i don't think the appropriate response to any of this is immediately replacing every elliptic-curve key with the largest RSA key your software supports.

i'd start by figuring out what your infrastructure is actually using and what you can realistically change.

| application | what i'd prioritise |
|---|---|
| TLS key exchange | hybrid X25519MLKEM768 where supported |
| TLS certificates | audit the entire certificate chain and prepare for P-256 CA distrust deadlines |
| SSH key exchange | mlkem768x25519-sha256 where supported |
| classical authentication | consider P-384 or appropriately sized RSA as interim alternatives where justified |
| post-quantum authentication | prepare for ML-DSA and other suitable standardised PQ signature schemes |
| WireGuard | consider independently generated and securely provisioned high-entropy preshared keys; account for provisioning, rotation and compromise |
| private PKIs | inventory dependencies and plan a controlled transition |
| software and firmware signing | identify long-lived trust roots and how they can be replaced |
| symmetric encryption | nothing arising from these disclosures presently warrants abandoning AES-256 or ChaCha20-Poly1305 |
| long-lived confidential data | prioritise HNDL mitigation |
| cryptographic agility | prepare for eventual replacement of both classical and post-quantum primitives |

i'd also verify what your systems are negotiating. supporting a hybrid key exchange isn't the same thing as using it.

if you're using something like Cloudflare, remember that the connection between the client and Cloudflare and the connection between Cloudflare and your origin are separate connections. the first one using post-quantum cryptography doesn't inherently mean the second one does.

i'd prioritise systems handling data that needs to remain confidential for extended periods. information that becomes irrelevant within a few days has a different threat model from medical records or information that may remain sensitive for decades.

and please don't interpret any of this as a recommendation to implement your own hybrid cryptographic construction.

use existing, reviewed protocols and implementations. there are plenty of ways to get cryptography wrong without adding another unnecessarily complicated construction to the mix.

## what we actually know

as of the evening of December 15th, 2026:

| claim | assessment |
|---|---|
| AI labs found weaknesses in existing cryptography | confirmed by their public statements; details remain undisclosed |
| Anthropic found an ECC weakness in October and OpenAI largely replicated it in November | reported by the NYT |
| exploiting the weakness could cost hundreds of millions to billions of dollars | reported estimate; resource assumptions unknown |
| every commonly deployed 256-bit elliptic curve is affected | not established |
| P-256 now has 86 bits of effective classical security | not established |
| cube-root per-target constructions exist with enormous preprocessing requirements | previously established theoretical research |
| a new practical cube-root attack exists | unconfirmed |
| the Bochum paper claims a classical subexponential ECDLP algorithm | yes; the running-time result remains conditional |
| the Bochum complexity bound has been formally verified in Lean | no |
| the Bochum ECDLP result depends exclusively upon OpenAI's theorem | no; the authors identify an alternative derivation |
| refuting ETH establishes P = NP | no |
| the Bochum algorithm outperforms Pollard's rho at deployed curve sizes | the authors themselves indicate otherwise |
| the Bochum paper claims classical subexponential Module-LWE attacks | yes, under particular mathematical assumptions |
| those results establish a practical attack against ML-KEM or ML-DSA | not demonstrated |
| the Bochum and Anthropic lattice results are the same attack | no |
| Zhang's new paper claims an L[1/2] ECDLP algorithm | yes; primarily AI-generated research awaiting human verification |
| Zhang's explicit constant has been formally verified end to end | no; the claimed end-to-end proof concerns a different algorithm and an unspecified constant |
| P-256, X25519 or Ed25519 has been practically broken by the private discoveries | not publicly demonstrated |
| P-384 and P-521 are unaffected | not established |
| RSA has been practically broken by the private discoveries | not substantiated |
| standardised ML-KEM and ML-DSA have been practically broken | not demonstrated by the available research |
| NIST is developing a code-based alternative to ML-KEM | yes, HQC |
| HQC is already a finalised standard | no |
| companies are moving away from certain uses of 256-bit ECC | confirmed |
| access to AI-assisted cryptanalysis is being restricted | confirmed |

the independent [PQC Ready briefing](https://pqcready.eu/en/briefing), updated December 15th, and the [cryptographic incident tracker](https://cipher.fail/log/), last updated December 14th at the time i checked it, are useful for keeping track of what has actually been established. neither should be interpreted as a proof that the algorithms will remain secure.

## closing thoughts

my position hasn't changed all that much since December 5th.

i think there's a stronger argument for accelerating migration now than there was when i wrote the original article. i also think we need to be more careful about what we're attributing to the private discoveries.

we've gotten additional reporting, some interesting theoretical research and quite a few concrete changes to the cryptographic infrastructure we use.

we still haven't seen the privately disclosed attack.

until that changes, i don't think assigning entirely new security ratings to elliptic curves based on a rumoured computational complexity is particularly reasonable.

i'm increasingly interested in what happens *after* we migrate to post-quantum cryptography. moving a substantial portion of the internet to structured lattice-based cryptography makes sense given the quantum threat, but what happens if somebody finds a sufficiently useful way of attacking those lattices?

i'd rather have alternatives available and infrastructure capable of using them than go through another emergency migration because we've once again made ourselves excessively dependent upon a particular family of mathematical assumptions.

we also don't need to wait for somebody to demonstrate a practical attack against P-256 or X25519 before we start using the post-quantum algorithms and hybrid constructions we already have.

we knew we'd eventually have to do much of this anyway.

whether the next major breakthrough comes from a quantum computer, an AI model or somebody spending an unreasonable amount of time doing maths on a whiteboard doesn't particularly change that.

i'd much rather be dealing with the inconvenience of migrating my infrastructure now than trying to figure out how to do it after the cryptography has actually failed.

## further reading

government and regulatory assessments:

- [NSA, December 2nd technical advisory (PDF)](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF) ([accessible PDF copy](https://www.aha.org/system/files/media/file/2026/12/national-security-agency-cybersecurity-advisory-immediate-actions-to-push-toward-post-quantum-december-2026.pdf))
- [NSA, CISA and ONCD joint statement](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/)
- [NIST's December 3rd assessment](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security)
- [Congressional Research Service, December 7th](https://www.everycrsreport.com/reports/IF13373.html)
- [Singapore CSA technical advisory](https://www.csa.gov.sg/alerts-and-advisories/advisories/ad-2026-020/)
- [OSFI's accelerated migration guidance](https://www.osfi-bsif.gc.ca/en/guidance/guidance-library/osfi-expects-institutions-accelerate-post-quantum-cryptography-pqc-migration)

cryptographic research and independent assessments:

- [Cryptography Incident Review Group](https://cirg.org/statements/1/)
- [Filippo Valsorda, What to Make of the NSA Advisory](https://words.filippo.io/nsa-advisory/)
- [Soatok, Rumors Will Metastasize](https://soatok.blog/2026/12/02/rumors-will-metastasize/)
- [Fraunhofer AISEC, developments in PQC](https://www.aisec.fraunhofer.de/en/spotlights/Competence-Center-PQC/developments-in-pqc.html)
- [Café Security Research, interpreting the December announcements](https://research.cafesecurity.com/pqc/december-2026/)
- [PQC Ready situation briefing](https://pqcready.eu/en/briefing)
- [cryptographic incident tracker](https://cipher.fail/log/)
- [Bernstein and Lange, cube-root attacks](https://projectbullrun.org/statements/20261214-cuberoot.html)
- [Bochum, ePrint 2026/3187](https://eprint.iacr.org/2026/3187)
- [Zhang, Elliptic Curve Discrete Logarithms in L[1/2] Time](https://hexagonmath.org/2612.02490v1)

*the original NYT reporting is not directly accessible to me in full; i've linked the syndicated copy where available and treated the reported cost estimate as unverified. the ePrint manuscript mirrors are linked alongside the archive entries. i haven't independently audited the mathematical proofs or Lean developments, and the privately disclosed research remains unavailable.*
