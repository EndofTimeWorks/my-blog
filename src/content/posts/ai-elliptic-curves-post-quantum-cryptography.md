---
title: "AI, elliptic curves and the sudden urgency of post-quantum cryptography"
description: "what the AI labs actually said, why smaller elliptic curves are under scrutiny, and what is still a guess."
pubDate: "2026-12-05"
---

*what the AI labs actually said, why smaller elliptic curves are under scrutiny, and what is still a guess.*

**the short version**

- OpenAI and Anthropic say they found weaknesses in the maths behind cryptography that's used today. they reported them privately. they haven't named the affected algorithms, published the attacks or shown that somebody can recover a real key at a practical cost.
- the NSA wants the move to post-quantum cryptography accelerated. Chrome and Edge are preparing to stop trusting certain P-256 *certificate authority* keys from March 15th, 2027. that rule isn't a ban on every website using a P-256 key.
- a weakness in key exchange could let somebody record encrypted traffic now and read it later. a weakness in signatures could let them impersonate a website or approve a fake update. neither means AES itself has been broken.
- the theory of a practical cube-root attack on elliptic curves is still a theory. the separate public research on lattices hasn't shown a practical break of the post-quantum standards either.
- i'd enable hybrid post-quantum key exchange where both ends actually support it, especially for information that needs to stay private for years, and prepare to replace vulnerable signatures. the useful question is what a connection *negotiates*, not what a product says it supports.

**contents**

- [a timeline of the announcements](#a-timeline-of-the-announcements)
- [how the cryptography we use actually works](#how-the-cryptography-we-use-actually-works)
- [why the NSA is accelerating the transition](#why-the-nsa-is-accelerating-the-transition)
- [what Google, Microsoft and Mozilla are doing](#what-google-microsoft-and-mozilla-are-doing)
- [the cube-root hypothesis](#the-cube-root-hypothesis)
- [what we know and what we are speculating about](#what-we-know-and-what-we-are-speculating-about)
- [does the lattice research actually threaten PQC?](#does-the-lattice-research-actually-threaten-pqc)
- [harvest now, decrypt later](#harvest-now-decrypt-later)
- [why authentication also needs to change](#why-authentication-also-needs-to-change)
- [SSH, VPNs, messaging, passkeys and firmware](#ssh-vpns-messaging-passkeys-and-firmware)
- [what about other cryptography?](#what-about-other-cryptography)
- [what does it actually mean to break cryptography?](#what-does-it-actually-mean-to-break-cryptography)
- [what i would prioritise rn](#what-i-would-prioritise-rn)
- [glossary](#glossary)

ok, there are 2 separate AI and cryptography stories getting mixed together rn. one concerns weaknesses privately reported to the US government. the other is Anthropic's public research on lattice cryptography. they're not the same discovery.

on December 5th, [OpenAI and Anthropic said](https://openai.com/index/joint-statement-recent-advances-cryptography/) that researchers at each company found weaknesses in cryptography used on the internet while testing unreleased models. they reported their findings to the US government. those are the discoveries behind the [NSA's December 2nd advisory](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/) and the [ONCD, NSA and CISA joint statement](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/).

the wording that stood out to me was:

> The weaknesses are in the underlying mathematics and have always existed.
>
> — OpenAI and Anthropic's joint statement

so this isn't just someone using a bad random number generator or leaking a private key. they're saying the mathematics itself has a weakness. we don't know what that weakness is.

the labs say their findings don't affect the post-quantum standards selected by NIST (the US National Institute of Standards and Technology), aren't an immediate threat to the public, and aren't related to Anthropic's lattice papers.

both companies have moved their own post-quantum migration target from several years away to the first half of 2027, with critical systems earlier. neither has said which algorithms are affected or shown how the attacks work.

there was also a [joint statement on December 2nd](https://openai.com/index/joint-statement-post-quantum-cryptography/) supporting the government's call to move to NIST's post-quantum cryptography (PQC) standards sooner. as of December 5th, it lists 9 companies: Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI and Oracle.

if you've seen articles saying 8 companies signed it, you're not misremembering. [Reuters' earlier coverage](https://www.reuters.com/legal/government/anthropic-others-support-us-post-quantum-encryption-guidance-2026-12-03/) listed 8, whilst both OpenAI's page and [Anthropic's copy](https://www.anthropic.com/news/joint-statement-post-quantum-cryptography) now include Meta. it appears to have been added after the statement was first published.

also, that's a separate statement from today's one by the 2 labs that made the discoveries. agreeing that we should migrate sooner doesn't mean all 9 companies have independently found or verified the attack.

if you're new to the cryptography here, the question isn't simply "is encryption broken?" a flaw in *key exchange* could let someone decrypt a connection they recorded earlier. a flaw in *signatures* could let someone impersonate a website or authorise a fake update. a flaw in the *encryption algorithm* itself would be a third, different problem. the public statements don't establish which of those the private discoveries can actually do.

## a timeline of the announcements

there's been quite a bit going on over the past week, so here's a rough timeline before getting into the maths.

| date (2026) | what happened |
|---|---|
| October | [Anthropic published its research into the origins of the NIST curve seeds](https://www.anthropic.com/research/ecdsa-curve-origins). this wasn't a break of ECC. |
| November 30th | Anthropic's public lattice research appeared, according to [Singapore's CSA](https://www.csa.gov.sg/alerts-and-advisories/advisories/ad-2026-020/). |
| December 1st | the [UK NCSC assessed the public lattice research](https://www.ncsc.gov.uk/news/ncsc-statement-on-recent-post-quantum-cryptography-research) and maintained its migration guidance. |
| December 2nd | the [US government called for accelerated PQC migration](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/). technology companies published a separate statement supporting that guidance. |
| December 3rd | [Chrome announced its P-256 CA restrictions](https://blog.google/security/keeping-https-connections-safe-in-chrome/). Let's Encrypt and Cloudflare accelerated their migration plans, and Bitcoin developers announced work on post-quantum signatures. |
| December 4th | [Microsoft announced Edge and WebView2 changes](https://blogs.windows.com/msedgedev/2026/12/04/post-quantum-certificate-changes-coming-to-microsoft-edge/). France's ANSSI and Singapore's CSA published assessments. |
| December 5th | [OpenAI and Anthropic publicly confirmed the privately disclosed mathematical weaknesses](https://openai.com/index/joint-statement-recent-advances-cryptography/). Binance announced its precautionary wallet migration and funding commitment. |

btw, those are the dates of the public announcements. we still don't know when the private discoveries were actually made, when an attack might be practical or whether someone's already run it against a real key.

## how the cryptography we use actually works

the rest of this makes more sense if we separate 3 jobs: encrypting data, agreeing on a key, and proving who sent something. those are the jobs behind a protected website connection and a signed software update.

| what it's doing | examples | what could go wrong |
|---|---|---|
| agree on a secret key | X25519, ML-KEM | potentially recover the key protecting a recorded conversation |
| encrypt data with that key | AES, ChaCha20 | potentially read or alter protected data, depending on the flaw |
| prove identity or authorship | ECDSA, Ed25519, ML-DSA, RSA signatures | impersonate a site or authorise something its owner didn't sign |

these are different failure modes. a weakness in one row doesn't automatically break the others.

an algorithm family can also have more than one use. RSA, for example, has both encryption and signature constructions. you have to look at the actual protocol, not just the name of an algorithm.

the basic split is symmetric and asymmetric cryptography.

symmetric encryption uses the same secret key on both sides. i encrypt a message, send it to you, and you use that key to decrypt it. AES and ChaCha20 do this.

the readable message is called *plaintext*. after encryption it's *ciphertext*: someone who intercepts it can see the scrambled data, but needs the right key to recover the message. a key is a value the algorithm uses, not a password you type into a website.

here's a tiny illustration of what encryption means. suppose the data bits are $$1011_2$$, and a cipher produces secret bits $$0110_2$$. combine them with XOR (write $$1$$ where the bits differ and $$0$$ where they match):

$$
1011_2 \oplus 0110_2 = 1101_2
$$

combine $$1101_2$$ with the same secret bits and you get $$1011_2$$ back. the subscript $$2$$ just says we're writing these numbers in binary. repeating those toy secret bits would be unsafe.

ChaCha20 generates a long sequence of secret bits by repeatedly mixing the key with a nonce and a counter; it XORs that sequence with the data. AES instead repeatedly substitutes and mixes bytes in fixed-size blocks. in AES-GCM, those blocks are used to generate a sequence that is XORed with the data too. the 4-bit example shows the reversible part, not the full design of either cipher.

in an actual TLS connection, the encryption mode also uses a *nonce* for each record (a unit of protected data). the nonce doesn't have to be secret, but for AES-GCM and ChaCha20-Poly1305 it mustn't be reused with the same encryption key. otherwise, we risk repeating the secret bit sequence and undermining the authentication tag too. the message also carries an authentication *tag*. if somebody changes the ciphertext in transit, the tag check should fail and the receiver rejects it. AES-GCM and ChaCha20-Poly1305 are examples of these authenticated encryption modes.

the awkward bit is getting us both that key. if i send it alongside the encrypted message, anyone watching the connection gets it too.

asymmetric cryptography helps us establish a shared secret without doing that.

it uses a public key that other people can know and a related private key that only its owner should have.

depending on the algorithm, those keys can establish a shared secret, encrypt information, or sign something.

for example, with an elliptic-curve key exchange, each side combines its own private value with the other side's public value. both arrive at the same shared secret. someone watching can see the public values, but shouldn't be able to calculate that secret from them.

a digital signature lets someone prove they control a particular private key. anyone with the corresponding public key can verify that signature, but they shouldn't be able to produce their own valid signatures.

a signature also covers particular data. change the signed data and verification should fail. signing a software update, for example, lets your device check who authorised those exact bytes; it doesn't hide the update's contents.

that only tells you *who* signed it if you've also got a trustworthy way to link the public key to a person, organisation or website. certificates are one way we do that for websites.

a *hash* is another separate tool: it turns data into a fixed-size fingerprint. SHA-256 is a hash function. change the input and you normally get a different fingerprint. a hash doesn't encrypt the data, and it doesn't prove who created it on its own; signatures often sign a hash of the data instead of every byte directly.

knowing the public key shouldn't give someone a practical way to work out the private key.

that depends on mathematical problems that are easy to calculate one way and very hard to reverse.

### RSA and integer factorisation

RSA uses a problem involving prime numbers. multiplying 2 very large primes is easy; taking the result and finding the original primes is much harder.

even with small numbers, multiplying 17 by 23 is easier than being handed 391 and figuring out where it came from.

in a real RSA key, that product is part of the public key. knowing the 2 secret primes lets the owner calculate the corresponding private key. the numbers in this example are tiny enough to factor by hand; real RSA uses primes hundreds of digits long.

for a deliberately insecure textbook RSA example using those tiny primes, call their product $$n = 391$$. choose a public exponent $$e = 3$$ and a matching private exponent $$d = 235$$. the relationship is $$e \times d = 705$$, which leaves remainder 1 when divided by $$(17 - 1)(23 - 1) = 352$$. that relationship is what lets the private operation undo the public one.

if the message were the number $$2$$, textbook encryption would calculate $$2^3 \bmod 391 = 8$$. "$$\bmod 391$$" means divide by 391 and keep the remainder. the owner can calculate $$8^{235} \bmod 391 = 2$$ to get the original number back. real systems don't encrypt raw messages like this: they use carefully specified padding and protocols. the example only shows where the public and private numbers enter the maths.

also, modern TLS 1.3 doesn't use RSA to encrypt the session key. you may still see RSA on a website's certificate because RSA signatures can be used for the *identity* check. those are 2 different jobs.

you can see the public/private direction reverse for a toy signature: the owner calculates $$2^{235} \bmod 391 = 246$$ with the private exponent; anyone can check $$246^3 \bmod 391 = 2$$ with the public exponent. real RSA signatures sign a structured hash of the data, not an unpadded number like $$2$$.

it's not mathematically impossible, ofc. we know how to do it. we just don't know of a sufficiently efficient classical algorithm for doing it at the sizes we're currently using.

### elliptic-curve cryptography

elliptic-curve cryptography (ECC) uses a different problem. here we're doing arithmetic with points on an elliptic curve.

you don't need the geometry for this bit. the curve has its own rules for adding points.

a point is a pair of coordinates, $$(x, y)$$, satisfying the curve's equation. on a tiny *toy* curve, $$y^2 \equiv x^3 + 2x + 2 \pmod{17}$$, the point $$(5, 1)$$ is on the curve: both sides leave remainder 1 when divided by 17. the special point-addition rule gives $$(5, 1) + (5, 1) = (6, 3)$$, and adding $$(5, 1)$$ again gives $$(10, 6)$$. you aren't simply adding the coordinates. real curves use much larger numbers; the toy example just makes $$G$$, $$2G$$ and $$3G$$ actual points rather than abstract symbols.

the curve and its rules are public. names like P-256, Curve25519 and secp256k1 refer to different sets of those rules. the name isn't someone's private key.

P-256 and P-384 have different curve sizes; X25519 is a key-exchange scheme using Curve25519, while Ed25519 is a signature scheme built from a related curve. these names tell you which job and rules are being used. they don't by themselves tell you how safe the *whole connection* is.

say we start with a publicly known point $$G$$ and generate some random secret integer $$d$$.

we then calculate:

$$
Q = dG
$$

$$G$$ is a public starting point. $$d$$ is a secret whole number. $$dG$$ means repeatedly adding $$G$$ under the curve's point-addition rules; it isn't ordinary multiplication of 2 numbers. for a tiny toy value $$d = 3$$, it'd be $$G + G + G$$. real private values are much larger, and there are faster ways to do the calculation.

$$Q$$ is the public key; $$d$$ is the private key. anyone can know $$G$$ and $$Q$$. the security depends on them still being unable to work out $$d$$.

this is known as the elliptic-curve discrete logarithm problem (ECDLP).

here's how the earlier key-exchange claim works. suppose i keep $$a$$ private and send you $$aG$$. you keep $$b$$ private and send me $$bG$$. i take the public point you sent and add it to itself $$a$$ times: $$a(bG)$$. you do the same with my public point: $$b(aG)$$. both calculations end at $$abG$$ because $$a \times b = b \times a$$. we can then derive the same secret key from that point. someone watching sees $$G$$, $$aG$$ and $$bG$$, but shouldn't be able to get $$abG$$ from those public values alone. this is the basic idea behind elliptic-curve Diffie–Hellman; a real protocol adds checks and key derivation around it.

for signatures, the maths is different, but the same public/private split matters: the private key signs and the public key verifies. a break against one use doesn't automatically prove a working attack against every other use.

going back to the little curve example, here's what we're actually doing:

```text
 G = (5, 1) -- add G --> 2G = (6, 3) -- add G --> 3G = (10, 6)
```

going from the point on the left to the point on the right is fairly easy. going the other way is what we're interested in: if i give you $$G$$ and the resulting point, can you work out how many times i added $$G$$ (modulo the order of the group)? ofc it's easy to see that i used 3 copies here. w/ real keys it's a very different problem. also, the arrows just represent point addition; we're not moving along a line on the curve.

### one HTTPS connection, step by step

HTTPS is ordinary web traffic protected by TLS (Transport Layer Security), the protocol that sets up the protected connection. when your browser connects to a website using modern TLS, these jobs come together:

1. the browser and server exchange public key-exchange information and calculate shared secrets. the secrets themselves aren't sent across the connection.
2. they derive temporary symmetric keys that protect the rest of the handshake. the server sends its certificate within that protected part. the browser checks that a trusted certificate authority vouched for the domain and that the server can prove it controls the certificate's private key.
3. once the handshake checks pass, both sides use keys derived for the website traffic. an authenticated encryption mode such as AES-GCM or ChaCha20-Poly1305 protects the data they send.

![browser and website agree on secrets, verify the website's identity, then protect their traffic](/secure-connection.svg)

that's the simplified [TLS 1.3 handshake](https://www.rfc-editor.org/rfc/rfc8446.html#section-2). it matters that the browser verifies the certificate *before trusting the connection*, even though some handshake messages are already encrypted by then.

the certificate helps answer *who am i talking to?* the key exchange helps answer *how do we agree on secrets?* symmetric encryption then protects *what are we saying?* that's why changing just one of these pieces doesn't finish a post-quantum migration.

so what if someone finds a much faster way to solve ECDLP, the problem protecting those elliptic-curve private values?

storing your private key securely wouldn't fix that. even a hardware security key that never releases its private key couldn't stop someone deriving it from the public key.

and recovering the private key isn't the only possible break. forging valid signatures or recovering a shared secret without it would be enough to defeat the relevant protection.

you can patch an OpenSSL implementation bug. OpenSSL is software that many applications use to perform cryptographic operations. a weakness in the maths is harder: fixing one software library wouldn't change the mathematical problem everyone is using. you may need larger parameters or an entirely different problem.

## why the NSA is accelerating the transition

we still don't know whether the private findings concern ECDLP at all. the suspicion around 256-bit elliptic curves comes from how organisations are responding, not from a published attack.

the [NSA's advisory](https://media.defense.gov/2026/Dec/01/2004039413/-1/-1/0/CSA_Immediate_Actions_Push_Toward_PQC.PDF) ([accessible PDF copy](https://www.aha.org/system/files/media/file/2026/12/national-security-agency-cybersecurity-advisory-immediate-actions-to-push-toward-post-quantum-december-2026.pdf)) calls for an immediate acceleration of the transition to post-quantum cryptography (PQC).

it's worth being clear abt who that advisory is actually directed at. the NSA is specifically addressing the people responsible for US national security systems (NSS), including their operators and vendors. it isn't announcing a universal ban on every other algorithm for every computer on the internet.

its [Commercial National Security Algorithm (CNSA) suite](https://www.nsa.gov/Resources/CNSA-Suite/) specifies which cryptographic algorithms are approved for those systems. CNSA 1.0 included classical algorithms such as P-384 and RSA with keys of at least 3072 bits, along with AES-256 and SHA-384. smaller curves such as P-256 were already outside that suite years before these AI discoveries.

CNSA 2.0 is the transition to quantum-resistant algorithms for those systems. for example, it selects ML-KEM-1024 for key establishment and ML-DSA-87 for general-purpose digital signatures. those are particular parameter sets from NIST's post-quantum standards; NIST also standardises other parameter sets that aren't selected by CNSA 2.0.

so an algorithm not being on the NSA's list doesn't necessarily mean it's insecure. the important change rn is the acceleration of the transition, the particular interim recommendations and the way other organisations are responding.

PQC is designed to resist known classical and quantum attacks. it still runs on ordinary computers; the "quantum" part describes the attacker it aims to withstand.

the reason we've been developing them is that a sufficiently powerful quantum computer could use something known as Shor's algorithm to efficiently solve the mathematical problems that RSA and ECC rely on.

"efficiently" matters here. a small laboratory quantum computer isn't enough. the concern is a future machine large and reliable enough to run the attack against real keys.

### why quantum computers are relevant

an ordinary computer represents information using bits, each of which is either 0 or 1. a quantum computer uses qubits, which can exist in a superposition of those states. when several qubits are combined, their joint quantum state can represent amplitudes associated with many possible bit strings.

that doesn't mean you can just ask it to calculate every possible answer and then read all of them. measuring the state gives you a particular outcome. a useful quantum algorithm has to manipulate those amplitudes so that unwanted possibilities tend to cancel out and useful information is more likely to appear when measured. that's quantum interference.

Shor's algorithm exploits a relationship between certain number-theoretic problems and periodicity. for example, the sequence of remainders obtained by repeatedly multiplying a number modulo another number can repeat after a certain number of steps. learning that period can help factor the modulus. a quantum Fourier transform helps extract information about that repetition efficiently. related quantum techniques solve discrete logarithms, including those used in ECC.

quantum computers aren't automatically faster at every problem. the particular mathematical structure of the problem and the existence of a useful quantum algorithm matter. and actually running Shor's algorithm against a modern cryptographic key requires a sufficiently large, error-corrected quantum computer, not merely a device containing a few qubits.

but if someone discovers a significantly more efficient *classical* algorithm for solving those problems, they could potentially compromise the cryptography without ever touching a quantum computer.

that's why this matters rn. we've spent years planning for quantum computers to threaten RSA and ECC. a better *classical* attack could create a problem sooner, using computers we already have.

there's also a distinction between finding an algorithm and executing it. an AI model doesn't need to perform every operation required to recover a 256-bit ECC key in order to discover a better mathematical method for recovering one. it might discover a new relationship or a shortcut, and that algorithm could subsequently be implemented and run on ordinary computers by other people.

the cost of finding that mathematical shortcut and the cost of using it against a real key are 2 separate things. the fact that the discovery was made using AI doesn't imply that an AI model has enough computing power to execute the resulting attack, nor does it tell us how much hardware somebody else would need.

[Filippo Valsorda pointed out](https://words.filippo.io/nsa-advisory/) that the NSA's recommendations seem to particularly implicate smaller curves such as P-256, X25519 and Ed25519. the advisory also mentions pairing-based cryptography, which uses additional operations on related mathematical groups and appears in some advanced signature and identity systems. much of it relies on groups with orders around 256 bits, while RSA doesn't receive the same attention.

"256-bit" here is a size of the mathematical group, not 256 bits of attack resistance. for the usual generic attack, a group of about $$2^{256}$$ possible points gives about $$2^{128}$$ work; i'll show that calculation below. the size of an RSA modulus, such as RSA-2048, also doesn't translate directly into the same number of security bits. these names can't be compared by their numbers alone.

and these curves aren't obscure. X25519 is used in TLS, SSH, WireGuard and messaging protocols. Ed25519 is common for signatures. P-256 shows up all over the internet.

pairing-based cryptography deserves a little explanation here too. ordinary elliptic-curve arithmetic lets us add points and multiply them by secret integers. a pairing is an additional mathematical operation that takes elements from 2 suitable groups and produces an element in another group, preserving certain relationships between the inputs.

for example, if $$P$$ and $$Q$$ are suitable points and $$e$$ is a bilinear pairing, then $$e(aP,bQ)=e(P,Q)^{ab}$$. that property lets protocols verify relationships involving hidden values without revealing those values themselves. it's useful in things like BLS signatures, which can combine signatures from multiple participants. it also introduces another mathematical group whose discrete logarithms need to be sufficiently hard. a pairing-friendly curve therefore has different security considerations from an ordinary curve such as P-256.

Valsorda also points out that the NSA is now accommodating certain hybrid post-quantum constructions despite its previous preference for purely post-quantum cryptography. *hybrid* means combining an existing algorithm with a post-quantum one so the connection can still be protected if one component is weakened. i'll get into the actual key exchange below.

his reading is that the threat may already exist, but isn't widespread because actually exploiting it still requires significant resources.

[Bruce Schneier subsequently stated](https://www.schneier.com/blog/archives/2026/12/nsa-urging-transition-to-post-quantum-cryptography.html) that he'd heard from a reliable source that P-256 was broken. he doesn't know the technical details, though, and explicitly acknowledges that what cryptographers consider "broken" isn't necessarily what everyone else considers broken.

cryptographers may call an algorithm broken when an attack beats its expected security level, even if the attack is still far too expensive to run. that's why Schneier's wording is concerning but doesn't tell us what anyone can do today.

an attack being possible in the maths doesn't mean somebody can afford to run it.

the UK's NCSC has been a little clearer abt the nature of the discovery. its CTO, Ollie Whitehouse, [told reporters](https://therecord.media/uk-cryptography-cyber-encryption) that the discovery concerns cryptography currently in use, is new and valid, and is separate from Anthropic's published lattice research.

## what Google, Microsoft and Mozilla are doing

the browser changes make the urgency a lot more concrete.

on December 3rd, [Google announced](https://blog.google/security/keeping-https-connections-safe-in-chrome/) that Chrome intends to stop trusting certificate chains containing P-256 certificate authority keys on March 15th, 2027.

the [Chrome Root Program's more detailed announcement to the CCADB community](https://groups.google.com/a/ccadb.org/g/public/c/E4M_IG6VT_o), where browser root programmes and CAs discuss certificate trust requirements, specifies that this will take effect at 00:00 UTC on March 15th, and that they expect to enforce it in Chrome 164 and later.

on December 4th, [Microsoft announced equivalent restrictions for Edge and applications using WebView2](https://blogs.windows.com/msedgedev/2026/12/04/post-quantum-certificate-changes-coming-to-microsoft-edge/), the component that lets Windows apps display web pages using Edge's engine.

[Mozilla announced](https://blog.mozilla.org/en/mozilla/post-quantum-transition/) that Firefox will continue preferring hybrid post-quantum key exchange, but will promote P-384 above standalone X25519 and P-256 whenever hybrid PQC isn't available.

Mozilla is also investigating how to move away from P-256 in publicly trusted certificates, though they haven't announced the same March 15th deadline as Chrome and Edge.

Mozilla describes its understanding as a substantial advance in *classical* cryptanalysis of at least one widely deployed public-key cryptosystem. they also say the actual findings haven't been disclosed to them. their team is planning for the possibility that a well-resourced state actor could attack one of those systems now. that's a precaution, not evidence that Mozilla has seen someone recover a P-256 key.

Mozilla says 52% of Firefox-initiated TLS handshakes already use post-quantum protection. browser support exists; a lot of servers still haven't enabled it.

Mozilla also says it doesn't believe P-384 or RSA-4096 are at immediate risk from the latest discovery. they're evaluating whether to temporarily move Firefox components using P-256, Curve25519 and RSA-2048 to stronger classical algorithms, or just move directly to PQC. that isn't confirmation that all 3 have been weakened; it's what they're considering as a precaution.

AI has already been making some progress against classical cryptography, too. back in November, [Google DeepMind's AI agents found improvements to attacks against legacy 1024-bit RSA](https://www.securityweek.com/google-deepminds-ai-agents-make-1024-bit-rsa-keys-cheaper-to-attack), though this didn't demonstrate a practical break of modern RSA keys.

the [Financial Times has also reported](https://www.ft.com/content/319cf763-44ce-4597-bfd6-518d73038f39) that the privately disclosed discoveries didn't break RSA-2048. that isn't necessarily confirmation that every form of RSA is unaffected, but it's worth noting.

in its [December 5th follow-up](https://www.ft.com/content/f98a5a08-f757-44ad-935b-27ea0b0a43ac), the Financial Times reiterated that 2 people familiar with the research had said RSA-2048 wasn't compromised. that's the same earlier reporting, not a second independent demonstration that RSA is unaffected.

### why the March 15th deadline is misleading

March 15th sounds like CAs have 3 months. in practice, they need to move much sooner.

when you connect to a website over HTTPS, your browser needs some way of verifying that you're actually communicating with that website rather than someone pretending to be it.

that's the job of the site's certificate. a certificate authority (CA) checks that the site is entitled to use its domain name, then signs a certificate linking that domain to the site's public key. your browser checks the signature.

picture visiting `example.com`. a valid certificate says, in effect, "this public key belongs to example.com", and carries a CA's signature on that statement. your browser also checks that the server can use the matching private key. a random attacker can copy the public certificate, but shouldn't be able to pass that private-key check.

the issuing CA usually isn't trusted directly by your browser. its certificate is signed by another CA, and that can continue until the chain reaches a root the browser trusts. that's the certificate chain.

the site's certificate is at one end of that chain. the CA certificates above it belong to the organisations vouching for the certificates below. that's why a rule about a CA's key can affect a site whose own key is fine.

your browser or operating system already has a list of trusted root CAs. it checks the signatures in the chain using their public keys. the CAs keep their *private* signing keys secret; a forged CA signature would make that check much less useful.

a simplified certificate chain looks like this:

```text
 trusted root CA (already trusted by the browser)
        |
        | signs the intermediate's certificate
        v
 intermediate CA
        |
        | signs the website's certificate
        v
 website certificate (example.com)
```

your browser can work its way back up that chain until it gets to a root it already trusts. that's how a CA can issue certificates that your browser trusts without the root having to sign every website's certificate itself.

an *intermediate* CA is a CA between the website and the root. a *cross-certificate* lets one CA key appear in a chain signed by another CA. both can affect which route a browser follows to a trusted root, which is why checking only the site's own certificate misses part of the picture.

if someone could recover a CA's private key or forge its signatures, they could potentially create fraudulent certificates the browser would accept. one CA can issue for millions of sites, so the reach is much wider than one stolen website key.

according to the [Chrome Root Program's announcement](https://groups.google.com/a/ccadb.org/g/public/c/E4M_IG6VT_o), there were approximately 330 affected subordinate CA certificates and 3 affected root certificates as of December 2nd, operated by 8 different CA owners. these account for roughly a quarter of unexpired TLS certificates trusted by Chrome.

[Ryan Hurst independently analysed the affected infrastructure](https://unmitigatedrisk.com/2026/12/why-your-ca-is-about-to-have-a-busy-december/) and arrived at a similar estimate of roughly 23% of unexpired website certificates.

over 99% of those certificates were due to expire before March 15th. that only helps if CAs stop issuing new ones under P-256 keys. a 90-day certificate issued on or after December 15th could still be valid when Chrome blocks its chain, so it would stop working before its expiry date.

that's why December 15th is an operational cutoff for issuing ordinary 90-day certificates under the affected CAs. it isn't Chrome's formal enforcement date. Google told those CAs to stop issuing under P-256 keys immediately.

Google also told them to make unaffected chains the default for automated issuance, replace certificates that would outlive March 15th, and send weekly progress updates.

[Valsorda put it plainly on December 4th](https://bsky.app/profile/filippo.abyssdomain.expert/post/3n3tuscrp2s2i): for the CAs, the useful deadline is roughly 10 days away, not 3 months.

most affected certificates can then be replaced in their normal renewal cycle. the CAs are already responding.

[Google Trust Services has paused its ECDSA issuance](https://developers.google.com/public-key-infrastructure/updates/december2026-issuing-ca-defaults) while preparing replacement intermediates, and [ZeroSSL is targeting the week of December 14th for P-384 issuance](https://zerossl.com/p/ssl-in-late-2026).

### what the restrictions actually cover

Chrome isn't banning every website that has a P-256 key in its own certificate.

the restriction specifically concerns P-256 keys used by publicly trusted certificate authorities, including root CAs, intermediate CAs and applicable cross-certificates. a website's own certificate can still use a P-256 key, provided the CA certificates in its validated chain don't.

in practical terms, a site could have a perfectly valid P-256 key of its own and still need a replacement certificate because the *CA above it* uses P-256. the CA can issue the replacement through a different chain; the website doesn't necessarily have to change its own key for this specific browser rule.

*publicly trusted* means the CA is in the browser's normal trust system and can issue certificates for ordinary websites. a company can also install its own private CA for internal sites or devices; that privately trusted infrastructure isn't covered by this particular Chrome policy.

Google and Microsoft are strongly recommending that websites migrate their own P-256 keys as well, but that's currently a recommendation rather than part of the announced mandatory distrust.

that said, the [Chrome Root Program's announcement](https://groups.google.com/a/ccadb.org/g/public/c/E4M_IG6VT_o) also warns that the March 15th date could move earlier, and that Chrome may restrict other algorithms or key sizes (including for websites' own certificates), potentially with less notice than usual. so i wouldn't treat the current list as final.

### what about Certificate Transparency?

Chrome isn't changing its Certificate Transparency (CT) requirements either, even though CT logs also use P-256 signatures.

CT logs keep publicly auditable records of issued certificates, making it easier to discover certificates that have been issued fraudulently or without the knowledge of a website's owner.

forging a CT log's signature isn't enough to create a certificate that Chrome trusts. you'd still need a valid certificate chain leading back to a trusted CA. compromising a trusted CA's signing capability, on the other hand, could allow an attacker to create such a chain, though they'd still need to satisfy the browser's other requirements.

Google [explicitly addresses this distinction](https://groups.google.com/a/ccadb.org/g/public/c/E4M_IG6VT_o) in its announcement. the immediate priority is migrating to post-quantum authentication, rather than removing P-256 from every part of the certificate ecosystem at once.

## the cube-root hypothesis

[Alfred Menezes has a theory](https://www.linkedin.com/posts/alfredmenezes_the-recent-nsa-statements-prioritize-the-share-7534562437266681856-ojvW/): maybe someone found a cube-root algorithm for ECDLP that can actually be run. he says himself that this is speculation.

normally, the best-known generic classical attacks against ordinary elliptic curves require roughly the square root of the order of the group in work.

the *group* here is the set of points the key calculations can reach under the curve's rules. its *order* is how many points are in that set. more possible points generally mean more work for an attacker searching for a private key.

for a group with roughly $$2^{256}$$ elements, you might expect a search through all $$2^{256}$$ possibilities. Pollard's rho already does much better: roughly $$2^{128}$$ group operations.

the notation $$2^{256}$$ means 2 multiplied by itself 256 times. taking the square root halves that exponent: $$\sqrt{2^{256}} = 2^{128}$$. a *group operation* in this section means a calculation with curve points; it isn't the same cost as one CPU instruction.

the square root comes from looking for a collision: roughly speaking, if you make enough calculations in a space of $$n$$ possibilities, repeats start turning up after around $$\sqrt{n}$$ of them, much earlier than $$n$$. Pollard's rho uses that property to solve the discrete-log problem. it's already part of the security estimate, not evidence of the newly rumoured attack.

think of the birthday paradox. ignoring leap years and assuming birthdays are evenly distributed, you only need 23 people in a room for there to be a slightly greater than 50% chance that some 2 of them share a birthday. there are 365 possible birthdays, but we're comparing every possible pair of people, not looking for one particular birthday. 23 people give us 253 different pairs.

similarly, Pollard's rho produces curve points in a way that lets it detect when 2 different calculations arrive at the same point. the calculations keep track of known coefficients of the public points $$G$$ and $$Q$$, so an appropriate collision gives an equation involving the unknown private value. solving that equation can reveal the discrete logarithm. the important bit is that we're looking for a useful collision rather than guessing every secret individually.

that's why P-256 is generally considered to provide approximately 128 bits of classical security despite being a 256-bit curve.

"bits of security" describe the work we expect an attack to take. each additional bit doubles that work: 10 bits is about $$2^{10}$$, or 1,024 operations; 20 bits is about a million.

so the "256" in P-256 describes a curve parameter size. it doesn't mean an attacker needs $$2^{256}$$ operations: the best-known generic attack brings that estimate down to around $$2^{128}$$.

128 bits means roughly $$2^{128}$$ operations, not 128. that number is ridiculous.

even if you could perform a trillion relevant operations every second, it'd take roughly 10 quintillion years. for comparison, the universe is only around 13.8 billion years old.

Menezes is asking what happens if that square root becomes a cube root. for P-256, the rough work factor would fall from $$2^{128}$$ to $$2^{85.3}$$.

the exponent calculation is:

$$
\sqrt[3]{2^{256}} = 2^{256/3} \approx 2^{85.3}
$$

this is a hypothetical change to the attack's scaling, not a discovered shortcut you can currently run.

85 and 128 don't look far apart. but the work factors represented by those exponents differ by roughly 7 trillion times.

using that same hypothetical computer performing a trillion operations per second, we've gone from 10 quintillion years to around 1.5 million years.

1.5 million years is still absurd. the point is how much security margin disappeared in this *hypothetical* calculation. it says nothing yet about the cost of each operation, memory, specialised hardware or whether the work can be split up.

whether a $$2^{85}$$ attack is actually feasible for a well-resourced state would depend heavily on what those operations involve.

here's the same calculation for other curves. the *subgroup* is the set of points generated from the starting point $$G$$ used for keys; its order is the number of possible points in that set. these numbers come from those subgroup orders. they aren't benchmarks of any known new attack.

| curve | usual attack work | if the cube-root guess is right |
|---|---:|---:|
| P-256 | $$2^{128}$$ | $$2^{85.3}$$ |
| X25519 / Ed25519 | $$2^{126}$$ | $$2^{84}$$ |
| secp256k1 | $$2^{128}$$ | $$2^{85.3}$$ |
| P-384 | $$2^{192}$$ | $$2^{128}$$ |
| X448 / Ed448 | $$2^{223}$$ | $$2^{148.7}$$ |
| P-521 | $$2^{260.5}$$ | $$2^{173.7}$$ |

under this hypothetical attack, P-384 would retain roughly the same security that we previously attributed to P-256. that would explain why the NSA might still be comfortable recommending P-384 as an interim solution.

none of the numbers in that last column are confirmed security levels. they assume the attack exists, works across all those curves and has manageable overhead. we haven't established any of that.

### why precomputation matters

the cube-root idea itself isn't new.

[Daniel J. Bernstein and Tanja Lange published research back in 2012](https://eprint.iacr.org/2012/318) showing how you could reduce the amount of work needed to solve individual discrete logarithms by performing an extremely expensive precomputation beforehand.

the rough idea is to pay an enormous cost up front, then reuse that work for individual keys. something like building a lookup table too large to be useful.

in this case, the precomputation scales roughly as $$n^{2/3}$$, where $$n$$ is the order of the group, as [Koblitz and Menezes point out](https://eprint.iacr.org/2015/1018). for P-256, put $$n \approx 2^{256}$$ into that formula:

$$
(2^{256})^{2/3} = 2^{256 \times 2/3} \approx 2^{170.67}
$$

that's about $$2^{171}$$ before accounting for constants and other overhead. it's far more work than the $$2^{128}$$ a normal attack takes, and you'd also need an enormous amount of storage before you could start recovering individual keys at the reduced cost.

the issue is that performing that precomputation is even more expensive than just attacking a P-256 key using Pollard's rho. Bernstein and Lange explicitly acknowledge that their theoretical results don't represent an actual security risk to users.

the open question is whether someone found a way to get the cube-root cost *without* that absurd precomputation.

that's the difference between a practical algorithm and what cryptographers call a "galactic" one: something that's technically faster on paper but needs so many resources that it's useless in practice.

### the limitations of generic attacks

there's a limit here called the generic group model. imagine treating every curve point as an opaque label: you can combine points using the allowed operation, but you can't inspect their internal structure for a shortcut. for attacks restricted to that model, we already have lower bounds on how fast they can solve discrete logs.

we can't just invent a slightly cleverer search algorithm and suddenly get cube-root complexity under those same assumptions.

an algorithm achieving that without enormous precomputation would have to do something outside that model, potentially exploiting some additional mathematical structure within the curves themselves.

and that's what i'd really like to know. if that's what's happened, what structure are they exploiting? is it specific to certain curves? how generalisable is the technique?

### what would an attack actually cost?

people have tried to price a $$2^{85}$$ attack by comparing it with Bitcoin mining or GPU clusters. we can't do that yet.

the issue w/ those comparisons is that an "operation" isn't a universal unit of computation.

a chip specifically designed to perform SHA-256 hashes at ridiculous speeds isn't necessarily capable of performing elliptic-curve operations at anywhere near those speeds, let alone whatever operations a hypothetical new cryptanalytic algorithm requires.

we'd need to know its memory requirements, whether different machines can split the work and run at the same time, how much data they need to exchange and whether it needs precomputation.

until we know what the algorithm actually does, i don't think anyone can meaningfully put a dollar figure on it.

## what we know and what we are speculating about

[Marin Ivezic reported on December 5th](https://postquantum.com/post-quantum/is-p256-broken/) that several sources described a path towards breaking a family of public-key algorithms. he says they include people in government and people who would've received briefings.

according to those sources, the lab expects to need another 6 months or more to demonstrate the attack.

"demonstrate" needs a definition, though. do they mean prove the maths, run it against a toy curve, or recover a real P-256 key? those are very different milestones.

Ivezic hasn't seen the underlying research himself, doesn't know which family of algorithms is affected, and neither the government nor either of the AI labs has corroborated his sources' timeline publicly.

he's personally suggested planning for the possibility of a well-funded state being able to forge 256-bit ECC signatures by the middle of 2027, but that's his planning assumption, not information that his sources actually provided.

so i'm not treating this as a 6-month countdown to ECC being broken.

### which curves could be affected?

P-256, Curve25519 and secp256k1 aren't interchangeable just because they're all roughly 256-bit curves. they have different mathematical properties.

a weakness specific to P-256 wouldn't necessarily affect Curve25519 or secp256k1. but if the discovery exploits something common to a large family of elliptic curves, that's obviously a much bigger problem.

[Nadim Kobeissi told Reuters](https://gvwire.com/2026/12/05/google-mozilla-move-to-ditch-widely-used-cryptographic-standard-after-nsa-warning/) that he thinks P-256 may be part of a broader family of curves whose security has been partially weakened.

Google's focus on P-256 doesn't settle the Ed25519 question either. Ed25519 hasn't historically been allowed for ordinary publicly trusted TLS certificates under the CA/Browser Forum's baseline requirements. there isn't a comparable population of Ed25519 CAs for Google to distrust.

so Google's decision to specifically target P-256 doesn't necessarily tell us whether Ed25519 is unaffected.

### could the NSA have known about this already?

there's an older NSA theory making the rounds too.

back in 2015, [Neal Koblitz and Alfred Menezes published a paper called *A Riddle Wrapped in an Enigma*](https://eprint.iacr.org/2015/1018), discussing the NSA's rather sudden shift in its recommendations concerning elliptic-curve cryptography and the transition to quantum-resistant algorithms.

one possibility they considered was that the NSA knew abt unpublished advances in elliptic-curve cryptanalysis.

Menezes has now specifically mentioned the possibility that whatever attack the AI models discovered was already known to the NSA back in 2015.

there's no public evidence that establishes this. the timing is interesting, but it doesn't prove the NSA knew.

the joint statement from OpenAI and Anthropic says that the weaknesses have always existed. a mathematical weakness necessarily exists before someone discovers it, though. that doesn't tell us *when* it was first discovered or who knew abt it.

### Anthropic and the origins of the NIST curves

Anthropic published a separate result in October that's getting dragged into this discussion.

[an internal Claude model worked out the origins of the seeds used to generate NIST's 5 prime-field elliptic curves](https://www.anthropic.com/research/ecdsa-curve-origins) (P-192, P-224, P-256, P-384 and P-521), solving a problem cryptographers had been investigating for decades in under half an hour.

the curves' published parameters include seemingly random numbers called seeds.

for decades, nobody outside the original generation process really knew where those seeds came from. the NSA provided them without much explanation, which led to suspicions that they'd deliberately selected curves containing mathematical weaknesses that only they knew how to exploit.

the model found that these seeds came from `lrand48`, a pseudorandom number generator initialised with Unix timestamps. the clock was part of the process.

that makes a deliberately chosen backdoor less plausible. it doesn't prove there isn't one, and questions about skipped candidates and some base points remain.

finding these seeds didn't break ECC. they generated public curve parameters, not people's private keys.

knowing how the curve was generated doesn't inherently give you a way of recovering someone's private key.

whether this research has anything to do with the privately disclosed discoveries is unknown.

### the counterarguments

as Adam Back pointed out in the [comments on Schneier's post](https://www.schneier.com/blog/archives/2026/12/nsa-urging-transition-to-post-quantum-cryptography.html), the NSA had already excluded P-256 from its recommended national security algorithms back in 2015.

that part isn't new. the change is the urgency around migration and the actions other organisations are taking now.

[Rob Joyce, who previously headed the NSA's offensive operations and later its cybersecurity directorate](https://breakingdefense.com/2026/12/nsa-urges-immediate-shift-to-post-quantum-encryption-for-national-security-systems/), has also pushed back against some of the more alarming interpretations, maintaining that conventional cryptography remains secure and emphasising the need to prepare for quantum computing.

[Yehuda Lindell has made similar arguments](https://x.com/LindellYehuda/status/2128466105882624504) regarding the distinction between improvements in cryptanalysis and actually executable attacks.

ECC could still be secure in practice even if its security margin has shrunk. under Menezes's theory, attacking P-256 would still be extremely expensive.

Mozilla moving P-384 ahead of X25519 for classical key exchange is harder to dismiss. so are Google and Microsoft moving P-256 CAs out of their trusted chains.

if the concern were solely abt quantum computers, switching from P-256 to P-384 wouldn't solve that problem. both are vulnerable to Shor's algorithm, though their concrete quantum resource requirements differ.

they may all be reacting to the same private information. their decisions aren't independent proof of an attack.

and "independently found weaknesses" doesn't mean both labs found the same one. we don't know that either.

### other research into discrete logarithms

there are public papers on subexponential classical algorithms for discrete logs too: [one in the `bochum-crypto/subexponential-ecdl` GitHub repository](https://github.com/bochum-crypto/subexponential-ecdl) and [one by Liu, Zhang and Ren](https://eprint.iacr.org/2026/3020). i couldn't independently establish who wrote the GitHub paper, so the account name alone isn't enough to attribute it to a university.

subexponential here means that, if $$n$$ is the input length in bits, the amount of work grows more slowly than $$2^{cn}$$ for any fixed positive constant $$c$$, as $$n$$ gets larger. this is often written as $$2^{o(n)}$$. it doesn't imply that the amount of work is small for any particular input. Liu, Zhang and Ren's result is conditional on a mathematical construction published by OpenAI in October, known as Cauchy–Hermite Boolean tensor contraction. it's an interesting theoretical result, but better scaling doesn't necessarily mean a faster attack at the key sizes we're actually using.

[Ajitesh Saroha's critique](https://opencryptology.org/2026/3145) ([IACR ePrint 2026/3145](https://eprint.iacr.org/2026/3145)) argues that the latter algorithm, as written, is slower than exhaustive search at any remotely relevant input size. a better asymptotic exponent doesn't make it a practical attack.

i wouldn't conflate these publicly available papers with whatever OpenAI and Anthropic privately disclosed, either. no direct connection has been established.

## does the lattice research actually threaten PQC?

Anthropic's public lattice research is a separate story. it hasn't broken the post-quantum standards we're moving to, but the reason needs a little explanation.

remember how RSA relies on problems related to integer factorisation, while ECC relies on discrete logarithms? some of the post-quantum algorithms we're currently migrating to rely on mathematical structures called lattices.

imagine a grid of points on a piece of graph paper. the points extend infinitely in different directions, and you can describe the entire grid using a few vectors.

now imagine doing the same thing in hundreds of dimensions rather than 2.

the same lattice can be described in different ways. with some descriptions, the relationships between points are easier to see. with others, even finding a nearby point can be very hard.

a *vector* here just describes a direction and distance from one point to another. a small set of vectors can be used to generate the entire grid; that's why the description you're given can matter so much.

for example, consider the ordinary infinite grid of integer coordinates. one way to describe it is with the vectors $$(1,0)$$ and $$(0,1)$$: move horizontally and vertically by whole numbers of steps. another description uses $$(2,1)$$ and $$(3,2)$$. those look less convenient because both point diagonally, but they generate exactly the same grid when we're allowed to add or subtract whole-number multiples of them.

you can recover the original horizontal vector by calculating:

$$
2(2,1)-(3,2)=(1,0)
$$

and the vertical one by calculating:

$$
2(3,2)-3(2,1)=(0,1)
$$

so we've got 2 ways of describing the exact same grid. if you're having trouble picturing that:

![two grids with the same points, one described by horizontal and vertical vectors and the other by diagonal vectors](/lattice-bases.svg)

both pictures start at the bottom-left dot. the arrows show which 2 vectors we're given, not all the points we can reach. adding or subtracting whole-number multiples of either pair gets us to every dot, including ones outside the picture.

these sets of generating vectors are called *bases*. one makes the shortest vectors immediately obvious; the other requires a bit of arithmetic. in hundreds of dimensions, a badly chosen basis can make finding those short vectors vastly harder. the tiny example isn't a secure lattice, but it shows how the same underlying set of points can have very different descriptions.

if i give you a particularly inconvenient description of a lattice, for example, finding the shortest non-zero vector within it can be a very difficult problem.

this is known as the shortest vector problem (SVP).

### learning with errors

another problem is learning with errors (LWE).

if you've worked with systems of linear equations before, think of Gaussian elimination. you combine and rearrange equations until you have a simpler, equivalent system from which you can recover the unknowns.

now imagine i've introduced a small, unknown error into every equation.

rather than giving you:

$$
b = \langle a,s\rangle \pmod q
$$

i give you:

$$
b = \langle a,s\rangle + e \pmod q
$$

where $$a$$ and $$b$$ are known, $$s$$ is the secret vector we're trying to recover, and $$e$$ is some small, unknown error.

the angle brackets just mean multiplying the matching parts of $$a$$ and $$s$$ and adding the results. you don't need to do that arithmetic to get the point: the result has been deliberately nudged by an unknown amount.

$$\bmod q$$ means we're performing arithmetic that wraps around after reaching $$q$$, similarly to how a clock wraps around after 12.

for example, if $$a = (2, 3)$$ and $$s = (4, 5)$$, then $$\langle a,s\rangle = (2 \times 4) + (3 \times 5) = 23$$. with $$q = 7$$, $$23 \bmod 7 = 2$$. if the hidden error is $$e = 1$$, the published result becomes $$(23 + 1) \bmod 7 = 3$$. those numbers are only there to show what the symbols do; they're nowhere near secure parameters.

say, for example, i give you the following equation:

$$
3x = 15
$$

you know that $$x = 5$$.

but if i tell you there's also some unknown error involved:

$$
3x + e = 16
$$

say $$e$$ can be any integer between -2 and 2. both $$x = 5,\ e = 1$$ and $$x = 6,\ e = -2$$ satisfy the equation. just knowing the result and the range of possible errors isn't enough to distinguish between those 2 possibilities.

one ambiguous equation isn't itself a secure cryptosystem, ofc. real LWE involves recovering the secret from *many* carefully constructed noisy equations, with many unknowns and modular arithmetic at the actual parameter sizes. the little example only shows why adding unknown errors makes that job harder.

ML-KEM (the Module-Lattice-Based Key-Encapsulation Mechanism, standardised from Kyber) and ML-DSA (the Module-Lattice-Based Digital Signature Algorithm, standardised from Dilithium) rely on structured lattice problems related to these.

ML-KEM is used to establish shared secrets, while ML-DSA is used for digital signatures. they're solving 2 different cryptographic problems, despite both relying on related mathematical structures.

"KEM" means key encapsulation mechanism. one side uses the other's public key to create a new shared secret and a piece of data called a ciphertext. it sends the ciphertext; the owner uses their private key to recover the same secret. that isn't quite the back-and-forth elliptic-curve exchange above, but it gives both sides secret material from which they can derive encryption keys.

that KEM ciphertext carries what the other side needs to recover the *shared secret*. it isn't the encrypted web page or message. those are encrypted later, using keys derived from that secret.

there are 3 operations to keep in mind:

1. key generation: you create a public encapsulation key and a private decapsulation key. i can have a copy of the public key, but you keep the private one.
2. encapsulation: i use the public key and fresh randomness to generate a shared secret and its KEM ciphertext. i send you the ciphertext, not the shared secret.
3. decapsulation: you use the ciphertext and your private key to recover the corresponding shared secret. we can now both derive encryption keys from it.

an observer can see the public key and the ciphertext. ML-KEM is designed so those values aren't enough to feasibly recover the secret. its security relies in part on the noisy mathematical relationships we were discussing above, rather than an elliptic-curve discrete logarithm. we still need authentication elsewhere in the protocol to be sure whose public key we're actually using.

### asymptotic complexity vs practical attacks

[Anthropic's published papers](https://github.com/anthropics/formal-math/tree/main/lattices/papers) include a quasi-polynomial-time *quantum* algorithm for certain structured lattice problems of small module rank.

that sounds alarming when we're moving so much infrastructure to lattice-based cryptography.

but an algorithm having better asymptotic complexity doesn't necessarily mean it's faster at the sizes we're actually using.

asymptotic complexity describes how the amount of work an algorithm requires grows as the size of its input increases.

a polynomial-time algorithm might take work proportional to $$n^3$$. an exponential-time algorithm might take work proportional to $$2^n$$. quasi-polynomial time is somewhere in between those typical growth rates: an example is $$n^{\log_2 n}$$, equivalently $$2^{(\log_2 n)^2}$$. that exponent grows more slowly than $$n$$ but more quickly than a constant multiple of $$\log_2 n$$. it eventually grows faster than any fixed power of $$n$$, yet slower than an exponential like $$2^n$$.

those are descriptions of how the work grows, though. the title of a paper calling an algorithm quasi-polynomial doesn't tell us its constants, the relevant input-size measure or what each operation costs.

say we have 2 algorithms. one requires $$n^2$$ operations and the other requires $$1{,}000{,}000{,}000n$$ operations.

the second algorithm scales better because its work grows linearly rather than quadratically. eventually, it'll become the faster of the 2.

at $$n = 256$$, the first algorithm requires 65,536 operations, while the second requires 256 billion.

despite the second algorithm having better asymptotic complexity, it's still significantly slower at that particular input size.

those 2 formulas are made-up examples to show the trap. $$n$$ stands for whatever input-size measure a particular analysis uses; i haven't plugged real ML-KEM parameters into either formula.

ML-KEM and ML-DSA rely on structured module lattices. their underlying ring degree is fixed at 256, while other parameters vary depending on the security category.

"ring degree" and "module rank" describe different parts of that mathematical structure. in [ML-KEM's specification](https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf), calculations use polynomials with 256 coefficient positions. the ring degree is that 256; the module rank tells you how many polynomial components are grouped together. neither number is a claim of that many bits of security, and the ring degree isn't automatically the $$n$$ in somebody else's complexity formula. to assess an attack, you have to substitute the *actual* standard's parameters and count the work it would require.

Anthropic's algorithm scales favourably for certain families of lattices. that doesn't tell us it can attack the actual ML-KEM or ML-DSA parameter sets cheaply.

in fact, [France's ANSSI published an assessment on December 4th](https://cyber.gouv.fr/actualites/avis-de-lanssi-sur-avancees-permises-par-lia-et-leur-impact-sur-la-cryptographie/) estimating that the relevant attack requires more than $$2^{1000}$$ quantum operations.

for comparison, there are estimated to be around $$10^{80}$$ atoms in the observable universe.

$$2^{1000}$$ is approximately $$10^{301}$$.

so this attack is vastly more expensive than the best attacks already known against those standards.

that estimate is for the published attack at the relevant parameter sizes, under ANSSI's analysis. it isn't a guarantee that no future attack can do better, and a "quantum operation" isn't directly interchangeable with a CPU instruction or a hash calculation.

[Cloudflare](https://blog.cloudflare.com/pq-is-still-safe), the [Cryptography Incident Review Group](https://cirg.org/statements/1/) and [NIST](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security) all say the current standards remain sound on the available evidence.

some of Anthropic's other results even strengthen the case for unstructured lattice problems, such as those used by FrodoKEM.

"structured" means the lattice has a deliberate, repeating mathematical pattern. that makes schemes such as ML-KEM efficient, but it also means research about that pattern deserves attention. an unstructured scheme such as FrodoKEM relies on a less specialised version of the problem. that's why a result about *one kind* of lattice isn't automatically a result about every lattice-based system.

### why mathematical diversity matters

that doesn't mean lattice-based cryptography is immune to future attacks, ofc. the new techniques could eventually lead to something more practical.

i still don't love how many future systems will rely on related lattice assumptions. a broad weakness could affect several algorithms at once.

there are alternatives, though.

SLH-DSA, for example, is a post-quantum signature algorithm based on hash functions rather than lattices. there are also post-quantum key establishment algorithms relying on other mathematical problems, such as code-based cryptography.

code-based cryptography uses maths related to error-correcting codes: adding redundancy so the intended recipient can recover information despite deliberately introduced errors. that's another route to a hard problem, separate from the elliptic-curve and lattice ones discussed here.

using different mathematical problems means one discovery doesn't automatically hit everything.

being post-quantum doesn't mean an algorithm is mathematically unbreakable. it just means it's designed to resist the quantum attacks we're currently aware of, alongside classical attacks.

## harvest now, decrypt later

the part i'd act on first is HNDL: harvest now, decrypt later.

say you're connecting to a website over HTTPS using TLS 1.3.

before sending private information, your browser and the website need to establish shared secrets from which they can derive the encryption keys protecting the connection.

they might use X25519 to establish those shared secrets, then use AES or ChaCha20 to actually encrypt the data.

someone observing your connection can record the public information exchanged during the initial handshake, alongside all of the encrypted data that follows.

in the simplified curve example above, that public information was $$aG$$ and $$bG$$. the temporary private values $$a$$ and $$b$$ weren't sent. an observer today might be unable to calculate $$abG$$, so the recorded ciphertext stays unreadable.

they might not be able to decrypt any of it today, but there's nothing stopping them from storing it for years.

if they eventually discover a sufficiently efficient way of solving the mathematical problem underlying X25519, they could potentially reconstruct the shared secrets from the previously recorded handshake and derive the keys that were used to encrypt your traffic.

in terms of the toy symbols, an attacker who could recover $$a$$ from recorded $$aG$$ could combine it with the recorded $$bG$$ to get $$abG$$. the actual TLS calculation has more steps, but that's the missing link between "recorded public handshake" and "old encrypted messages become readable".

they wouldn't have broken AES. they'd have worked out the key that was used with it.

think of it like finding the combination to a lock. the lock still works as designed; knowing the combination gets you in anyway.

that's why a migration next year can't protect traffic someone records today: changing the algorithms later doesn't change the ciphertext or handshake they've already stored.

### the limitations of forward secrecy

forward secrecy doesn't automatically solve this either.

forward secrecy means that someone obtaining your long-term private key today shouldn't automatically be able to decrypt all of your past communications.

modern protocols generally accomplish this by generating temporary secrets for individual sessions and discarding them afterwards.

so if an attacker steals a website's *long-term certificate key* next year, that key alone shouldn't reveal the temporary key exchange from a TLS 1.3 session you had today. that's the protection forward secrecy promises.

but if someone finds a way of breaking the mathematics behind the establishment of those temporary secrets, they could potentially recover them from the previously recorded handshakes anyway.

### hybrid post-quantum key establishment

hybrid key establishment gives us another route.

something like `X25519MLKEM768` establishes 2 shared secrets using different mathematical problems.

that long name is just the 2 components written together: X25519 plus ML-KEM-768. the `768` identifies a particular ML-KEM parameter set; it doesn't mean "768 bits of security".

one is established using X25519, which relies on elliptic-curve cryptography, while the other is established using ML-KEM-768, which relies on structured lattice problems.

those secrets are then combined and used to derive the actual encryption keys.

![X25519 and ML-KEM-768 each produce a shared secret; TLS combines them to derive keys for encrypted traffic](/hybrid-key-exchange.svg)

that's roughly what the confidentiality part of the handshake looks like. i've left quite a bit of the TLS key schedule out of that diagram, and we still need some way of verifying who we're talking to.

assuming the hybrid construction is properly designed and implemented, the confidentiality of recorded traffic can survive the compromise of either component as long as the other remains secure against the attacker.

if someone finds a way of breaking X25519 but ML-KEM remains secure, the ML-KEM component can still protect the confidentiality of the session.

similarly, if someone discovers a classical attack against ML-KEM but X25519 remains secure against that particular attacker, X25519 can still protect the confidentiality of the session.

it obviously wouldn't provide that same protection against someone with a sufficiently powerful quantum computer capable of breaking X25519 as well.

we're making the attacker beat 2 different mathematical problems. rn, that seems sensible to me.

the assumptions here depend on the threat model. someone passively recording a connection isn't trying to alter it; they just want to store enough information to decrypt it later. someone actively attacking a connection might replace public keys, impersonate a peer or interfere with the negotiation. hybrid key establishment helps against the former even if the long-term authentication algorithm becomes breakable later. it doesn't automatically solve the latter if authentication is already compromised.

also, support isn't the same as negotiation. when 2 systems connect, they agree on which of their supported algorithms to use. a browser might support a hybrid key exchange, but if the server doesn't, the connection may fall back to a classical one. that's why the actual negotiated key exchange matters rather than just a product's list of supported algorithms.

## why authentication also needs to change

there's a second job the hybrid handshake doesn't finish: authentication.

as mentioned earlier, your TLS certificate is primarily there to verify that you're actually communicating with the correct website. it isn't what's directly encrypting your data in modern TLS.

if someone becomes capable of forging signatures from a trusted CA, they could potentially impersonate a website.

your browser might establish a perfectly secure, hybrid post-quantum encrypted connection, except you're actually communicating with an attacker rather than the website you intended to visit.

that's possible because key exchange can establish a secret with *whoever answers*. without a trustworthy identity check, it doesn't tell the browser whether that other party is the real site.

the attacker could potentially establish a separate connection to the real website and relay information between the 2 of you, reading or modifying it along the way.

that's a man-in-the-middle (MITM) attack. the encryption can work perfectly while you're talking to the wrong person.

so breaking a certificate's signing key doesn't automatically allow someone to decrypt previously recorded TLS 1.3 sessions. it could let them impersonate the website in future connections, though.

so a post-quantum key exchange alone isn't the end of the TLS migration. certificates and signatures have to move too.

### Let's Encrypt, MTCs and Cloudflare

[Let's Encrypt announced on December 3rd](https://letsencrypt.org/2026/12/03/crypto-algorithms.html) that they're accelerating their work on post-quantum authentication using ML-DSA and Merkle Tree Certificates (MTCs).

MTCs let certificate authentication use hash trees, reducing some of the overhead associated with distributing large post-quantum signatures throughout traditional certificate chains.

the basic idea is that a CA can commit to a large set of certificates in one tree. a browser then checks a small proof that the site's certificate is in that set, instead of needing a separate large signature for every certificate in the usual chain.

a hash tree builds a fingerprint for each item, combines neighbouring fingerprints into new ones, and repeats until only one remains at the top. the proof supplies the few neighbouring fingerprints needed to recompute that top value for a particular certificate. the browser still needs to trust the signed commitment at the top; the tree doesn't make signatures unnecessary.

they're currently aiming to make these certificates generally available in early February 2027, though that isn't a firm date and depends on coordination with browsers and other parts of the certificate ecosystem.

Let's Encrypt's existing ECDSA roots and intermediates already use P-384. ECDSA is the elliptic-curve signature scheme used by those CAs; the P-384 part names the larger curve they're using.

their RSA roots use RSA-4096, while their RSA intermediates currently use RSA-2048. they're considering increasing their intermediate RSA key sizes to either 3072 or 4096 bits, but haven't announced a final decision.

they also recommend that ACME clients, the software websites use to request and renew certificates automatically, default to P-384 for ECDSA certificates and RSA-3072 for RSA certificates.

Google, Microsoft and Mozilla are all working towards supporting publicly trusted post-quantum authentication through MTCs.

Mozilla actually already added post-quantum TLS authentication to Firefox last month for organisations running their own private certificate infrastructure, though publicly trusted post-quantum certificates aren't yet generally available.

[Cloudflare has also accelerated its full post-quantum migration target from 2029 to 2027](https://blog.cloudflare.com/project-quantum-leap).

they've also given a more specific timeline:

| when | what Cloudflare plans |
|---|---|
| end of 2026 | post-quantum support in key internal components |
| Q1 2027 | readiness to issue post-quantum Merkle Tree Certificates |
| Q2 2027 | PQ JWTs and post-quantum confidentiality and authentication for TLS and SSH across internal and customer-facing interfaces |
| 2027 | complete migration of products and internal infrastructure; critical vendors must use PQC to protect Cloudflare's data |

JWTs (JSON Web Tokens) are commonly signed tokens used to convey claims such as a user's identity or permissions. migrating their signatures matters for much the same reason as migrating certificates. that's what Cloudflare intends to have done by those dates, not what it necessarily supports rn.

if you use Cloudflare or another reverse proxy, your browser connects to that service first, and the service makes a separate connection to your actual server (the *origin*). check both connections: browser to proxy and proxy to origin. post-quantum protection on one says nothing about the other.

Cloudflare also points to Cloudflare Tunnel as an option for protecting the connection between its network and an origin that doesn't yet support PQC directly. i'd still check what's actually being used on each of those connections.

## SSH, VPNs, messaging, passkeys and firmware

SSH is the protocol people commonly use to log into a remote computer through an encrypted connection. it has the same split between key exchange and authentication.

### SSH

you could be authenticating with an RSA-4096 SSH key while still using purely classical elliptic-curve cryptography to establish the encrypted session.

your SSH login key answers "am i allowed to log in?" the session's key exchange answers "what secret will encrypt this connection?" they're separate negotiations, even though both happen when you connect.

using a larger authentication key doesn't necessarily do anything to protect you against HNDL if the actual key exchange remains vulnerable.

for HNDL protection, you'd want to ensure you're actually negotiating something like `mlkem768x25519-sha256`, which [OpenSSH has preferred by default since version 10.0](https://www.openssh.org/releasenotes.html).

for authentication, [OpenSSH 10.4](https://www.openssh.org/releasenotes.html) introduced experimental support for hybrid ML-DSA-44 and Ed25519 signatures, disabled by default. OpenSSH 10.6 enabled the scheme under the name `ssh-mldsa44-ed25519`. version 10.6p2 additionally enabled its use for SSH CA signatures: an SSH CA signs certificates saying which user or server key should be trusted. that's a separate trust setup from the public website CAs above.

on sufficiently recent OpenSSH installations, both pieces can now use hybrid PQC.

both endpoints need to support it, though, and keys generated using the earlier experimental implementation need to be regenerated.

### WireGuard and Tailscale

WireGuard is a VPN protocol: it creates an encrypted connection between computers, called *peers*, even when the network between them is untrusted. changing its cryptography is harder because its current protocol is built around Curve25519.

Jason Donenfeld has [started looking into WireGuard v2](https://lists.zx2c4.com/pipermail/wireguard/2026-December/009817.html), but in the meantime WireGuard already supports an optional additional 256-bit preshared key.

a *preshared key* is a secret value both peers already have before they start the connection. WireGuard can mix that extra secret into its normal key exchange. it's additional protection; it doesn't replace the Curve25519 part.

generate a preshared key independently and get it securely to both peers, and breaking Curve25519 alone won't reveal that extra secret.

don't just send the preshared key through the same classical tunnel you're trying to protect. if someone records and later decrypts that transfer, they get the key too.

if you can't securely share a key offline, [Donenfeld's suggestion](https://lists.zx2c4.com/pipermail/wireguard/2026-December/009817.html) is to perform a post-quantum key exchange through the existing WireGuard tunnel and use the resulting shared secret as the preshared key. he believes some VPN providers already do this.

assuming the tunnel is still securely authenticated and uncompromised when you perform that exchange, someone who records its traffic and subsequently breaks Curve25519 wouldn't be able to recover the preshared key through that break alone. they'd also need to compromise the post-quantum exchange or obtain the secret some other way.

that helps against HNDL. it doesn't, by itself, solve an active attack by someone who can already impersonate a peer.

adding a preshared key today also doesn't retroactively protect anything you sent before adding it.

[Tailscale has introduced post-quantum key exchange using ML-KEM-768](https://tailscale.com/blog/pqc-key-exchange) in version 1.106, providing another option for people who need post-quantum confidentiality in a WireGuard-based VPN. the additional exchange uses ephemeral (temporary) ML-KEM-768 keys and is automatically negotiated between compatible peers.

both peers need to support it, though. otherwise, the connection can fall back to conventional WireGuard. that also doesn't mean the protocol's authentication is entirely post-quantum.

### Signal and end-to-end encrypted messaging

what abt the messages we send to each other every day?

end-to-end encryption (E2EE) is different from simply encrypting a connection between your phone and a company's servers. with E2EE, the intended recipients' devices hold the keys needed to read your messages. the server can deliver the encrypted messages, but shouldn't have the keys required to read them.

Signal has already been working on the post-quantum side of this for several years. in 2023 it introduced [PQXDH](https://signal.org/docs/specifications/pqxdh/), a hybrid key agreement protocol for establishing a conversation even when the other person is offline. it adds a post-quantum encapsulation mechanism to the classical key agreement so that recording the initial exchange and later breaking ECC alone shouldn't be enough to recover its secret.

but a conversation doesn't necessarily end after that first exchange. Signal's protocol uses a *ratchet*, a mechanism for evolving the encryption keys over time. forward secrecy helps protect previous messages if current secret material is compromised. post-compromise security helps a conversation recover its confidentiality once an attacker loses access and fresh, uncompromised secret material enters the ratchet.

in October 2025, Signal announced its [Sparse Post Quantum Ratchet (SPQR)](https://signal.org/blog/spqr/). it combines the outputs of SPQR and its existing Double Ratchet into what it calls the Triple Ratchet. this applies the same general hybrid idea we've discussed for TLS to an ongoing messaging session: combine secret material from different cryptographic mechanisms rather than relying solely on ECC.

the bit i find interesting is that the PQXDH specification still relies on the hardness of classical discrete logarithms for mutual authentication. remember the distinction we made w/ TLS? being able to read messages someone recorded earlier and being able to impersonate someone's device during a new session are 2 different problems.

also, PQXDH and the ratchet protect the pairwise messaging protocol. that doesn't tell us that every other piece of cryptography in Signal (group metadata, calls, backups, etc.) has those same post-quantum guarantees.

i haven't found a new official statement from Signal specifically addressing the December discoveries. i'd keep the application updated rather than assume its entire cryptographic design has become vulnerable, or assume that adding a post-quantum ratchet has solved every possible problem.

### passkeys and hardware security keys

passkeys have a different exposure.

many passkeys rely on P-256 to authenticate you to websites.

when you register a passkey, the website receives your public key and your *authenticator* (your phone, computer or security key) retains the corresponding private key. when you subsequently log in, the website can ask your authenticator to digitally sign a challenge, proving that you control the private key.

the challenge is a fresh value from the website. signing it proves control *during this login*, rather than letting somebody replay an old signature they recorded.

unlike publicly trusted TLS certificates, passkey public keys generally aren't published for anyone to retrieve. the websites you've registered w/ do store them, though.

if someone obtains the public key associated with your passkey and the underlying signature algorithm becomes practically breakable, they could potentially derive the signing capability and impersonate you without needing your physical security key.

the hardware can keep the private key from being stolen. it can't fix a break in the signature maths.

that isn't a reason to replace passkeys with passwords. a passkey is tied to the website's domain, so a lookalike phishing site can't normally get your authenticator to sign in as the real site. their public keys also aren't exposed in the same way as TLS certificates.

also, RSA, ECDSA and other algorithms used by authenticators are generally being used for signatures, not to encrypt your historical communications. the implications of a break are primarily related to authentication and impersonation, rather than HNDL against your passkey itself.

### firmware and software signing

*firmware* is the software built into a device that controls how it runs. firmware and other software signing may be harder to migrate than a web server.

imagine you have a device that only accepts firmware updates digitally signed by its manufacturer.

the device might have an ECDSA public key embedded directly into its hardware, which it uses to verify the authenticity of those updates.

what happens if someone becomes capable of forging signatures under that key?

the device could potentially accept malicious firmware as though it came directly from its manufacturer.

even updating the device to replace the affected cryptography becomes problematic if the mechanism you're using to authenticate that update relies on the cryptography that's been weakened.

changing a web server's algorithms is one thing. changing a verification key baked into millions of devices is another. updating OpenSSL doesn't fix that.

## what about other cryptography?

there's no disclosed evidence that these findings affect AES-256, ChaCha20, SHA-256 or SHA-3.

again, being able to recover the key being used by AES isn't the same thing as breaking AES itself.

### P vs BQP

and no, none of this establishes P=NP, P=BQP or a universal method for undoing cryptography.

there was a rumour circulating on December 4th, originating from Martin Shkreli, that OpenAI had privately disclosed a proof of P=BQP to the US intelligence community.

this has since been [explicitly denied by OpenAI researcher Dan Roberts and chief research officer Mark Chen](https://the-decoder.com/openai-denies-martin-shkrelis-unsupported-claim-of-a-pbqp-proof-that-could-threaten-rsa-and-bitcoin-encryption/).

P and BQP are classes of problems. P covers decision problems classical computers can solve in polynomial time. BQP roughly covers those quantum computers can solve in polynomial time with a bounded chance of error.

a *decision problem* has a yes-or-no answer. *polynomial time* means the work grows like some fixed power of input length, such as $$n^2$$, rather than something like $$2^n$$. this says how an algorithm scales as inputs get larger; a giant constant can still make a polynomial-time algorithm unusable in practice.

NP is another class: for a yes-instance of a problem in NP, there is a certificate (some evidence that the answer is yes) of polynomial length that a classical computer can verify in polynomial time. think of a generalised Sudoku puzzle: finding a valid completed grid might be difficult, but checking a completed grid against the rules is comparatively easy. the decision problem is whether a solution exists.

P=NP would mean every decision problem in NP can also be solved in polynomial time by a deterministic classical computer. for familiar NP search problems, we could then efficiently find witnesses too, by using the decision algorithm to narrow down the possible solutions. that doesn't tell us the resulting algorithm would be practically fast, and it's a separate and much broader claim than finding a faster way to attack one elliptic curve.

proving P=BQP would mean that problems efficiently solvable by quantum computers, in that mathematical sense, are also efficiently solvable by classical computers.

that'd have implications extending far beyond cryptography, although even then, polynomial-time complexity doesn't necessarily mean that an algorithm is practically useful.

also, a faster classical attack on ECDLP wouldn't require P=BQP. one problem can get easier without every other problem falling with it.

### Bitcoin and Ethereum

the uncertainty matters for cryptocurrencies too.

Bitcoin and Ethereum both use secp256k1 for digital signatures, so a sufficiently general breakthrough against ECDLP would obviously be concerning.

digital signatures let you prove that you have the authority to spend certain cryptocurrency funds.

if someone can forge the signatures associated with your public key, they could potentially produce transactions that appear to have been authorised by you.

[Justin Drake has claimed](https://unchainedcrypto.com/?p=52541) that AI has discovered an improved classical attack against elliptic-curve discrete logarithms, and that certain curves used within Ethereum may be particularly exposed.

but neither OpenAI nor Anthropic has publicly confirmed which elliptic curves, if any, are affected.

a weakness specific to P-256 wouldn't necessarily affect secp256k1, and even if it did, the actual impact would depend on the resources required to perform the attack and whether the relevant public keys are exposed.

we have no basis for saying wallets can suddenly be compromised at scale.

### what the cryptocurrency developers are actually doing

on December 3rd, [9 Bitcoin developers issued a joint statement](https://delvingbitcoin.org/t/joint-statement-on-post-quantum-signature-prioritization/3166) making work on post-quantum signatures their main priority. they intend to draft proposals by the end of January 2027, including a signature scheme, a way to use it in Bitcoin Script (the rules that specify how coins can be spent), and at least one new output type. they say they have no private information or knowledge of concrete attacks. they're speaking as individuals, and the proposals still need public review and adoption. this isn't an announcement that Bitcoin has already migrated.

some existing Bitcoin output types commit to a hash of a public key rather than publishing the full key immediately. when the coins are spent, the public key becomes visible. assuming the hash remains sufficiently secure, an attacker who needs the public key to attack ECC has less information before that happens. however, not all output types hide the key (Taproot outputs, for example, expose a public key), previously revealed keys remain exposed, and the key may become visible while a transaction is waiting to be confirmed. hiding a public key isn't the same as replacing ECC with a post-quantum signature algorithm.

on December 5th, [Binance announced a precautionary cold-wallet migration and support programme](https://www.binance.com/en/support/announcement/detail/b22b2ee7892c40daa7033f7c9298955a). it plans to move assets into fresh addresses whose public keys haven't previously been exposed on-chain and has committed at least $10 million to post-quantum work. [its own summary](https://www.binance.com/en/square/post/12-05-2026-binance-news-binance-commits-at-least-10-million-to-post-quantum-security-and-begins-cold-wallet-migration-395612066569149) describes that move as a precaution.

[The Block also reported](https://www.theblock.co/news/ecosystems/2026-12-05-openai-anthropic-say-their-ai-models-found-weaknesses-in-internet-cryptography-as-binance-river-move-coins-450786) that River is migrating its cold-storage holdings and that OKX's CEO has called for an industry fund for post-quantum work, saying OKX is prepared to contribute $10 million or more. again, these are organisations trying to reduce their exposure whilst working out how to migrate. i wouldn't take any of this as confirmation that someone has a practical attack against secp256k1.

## what does it actually mean to break cryptography?

"broken" is doing too much work in this conversation.

an attack that reduces a security estimate by a few bits and one that recovers a private key in seconds are both discoveries, but they have very different consequences.

SHA-1 is a useful example.

researchers identified theoretical collision attacks against SHA-1 in 2005. but it wasn't until 2017 that [Google and CWI publicly demonstrated an actual SHA-1 collision](https://shattered.io/sha1-collision/).

a *collision* means finding 2 different inputs that produce the same hash fingerprint. that doesn't reveal a secret key or decrypt a message. it does undermine uses that rely on a hash uniquely identifying the exact data that was signed or checked.

this isn't the same as a preimage attack. a collision attack lets you find some pair of inputs with matching hashes; a preimage attack starts with a particular hash and tries to find an input that produces it. there's also second-preimage resistance, where you're given a particular input and try to find a different one with the same hash. weakening one of these properties doesn't automatically break the others. the consequences depend on how the hash is being used.

the earlier work still mattered. it showed the original security margin was shrinking and gave people a reason to migrate before the public demonstration.

similarly, if someone has discovered an attack reducing P-256's security from 128 bits to roughly 85 bits, that'd be an enormous mathematical discovery even if the remaining computational work were still outside the capabilities of every ordinary attacker.

that also wouldn't necessarily mean we have another 12 years before someone improves the attack or demonstrates it.

i can't justify either extreme: "governments can decrypt everything now" or "nothing matters until there's public exploit code". neither follows from what we have.

we now have 2 of the largest AI labs directly confirming that they've independently discovered previously undisclosed mathematical weaknesses in cryptography that's currently in use.

the US government wants PQC migration accelerated, [NIST is preparing a faster deprecation timeline](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security), and browser vendors are changing specific parts of their cryptographic infrastructure.

[France's ANSSI](https://cyber.gouv.fr/actualites/avis-de-lanssi-sur-avancees-permises-par-lia-et-leur-impact-sur-la-cryptographie/) is also reiterating its recommendations to prioritise hybrid PQC, use sufficiently strong parameters, diversify the mathematical assumptions we're relying on, and ensure systems can readily migrate to new algorithms.

### how other countries are responding

something else worth noting is that not every country is changing its migration deadlines rn.

| agency | what they're saying |
|---|---|
| US NIST | [preparing an accelerated deprecation timeline](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security). |
| UK NCSC | [reiterated its existing migration timetable on December 2nd](https://www.ncsc.gov.uk/news/ncsc-advises-urgent-action-on-migration-to-post-quantum-cryptography), emphasising completion of its highest-priority actions by January 1st, 2031, and adoption of its PQC TLS profiles now where possible. |
| Australian Signals Directorate (ASD) | [in guidance last reviewed on December 3rd, urged organisations to have a refined migration plan by the end of 2026 and start acting on it now](https://www.cyber.gov.au/blog/acting-now-on-post-quantum-cryptography), starting with critical systems, long-lived sensitive data and equipment that's difficult to update. |
| Singapore CSA | [on December 4th retained its existing deadlines](https://www.csa.gov.sg/alerts-and-advisories/advisories/ad-2026-020/): the end of 2031 for critical information infrastructure, and a recommended 2035 target for other organisations. it encourages earlier completion where feasible. |
| France ANSSI | [continues to recommend hybrid PQC and cryptographic agility](https://cyber.gouv.fr/actualites/avis-de-lanssi-sur-avancees-permises-par-lia-et-leur-impact-sur-la-cryptographie/), alongside diversification of cryptographic assumptions. |

i wouldn't read too much into the differences between those dates. each agency is dealing w/ different systems, different risks and different people. saying you want something replaced by 2031 doesn't mean you expect it to be secure until 2031.

those actions don't prove a practical attack. they're still a reason to get the migration moving.

### the problem with withholding research

i'm uncomfortable with how little technical detail is public.

keeping the work private may stop someone immediately copying the attack. it also stops independent cryptographers checking it, finding its limits and working out what needs replacing.

[Turing Award-winning cryptographer Shafi Goldwasser raised a similar concern](https://fortune.com/2026/12/04/ai-quantum-computing-cryptography-goldwasser-anthropic-lattice/) regarding restrictions on cryptographic research.

slowing down legitimate research doesn't necessarily prevent adversaries from independently making the same discoveries.

OpenAI and Anthropic actually acknowledge her argument in their joint statement, even while restricting access to their own findings and introducing additional safeguards surrounding their models.

more specifically, they've restricted access to the discoveries, increased security around their most capable models and said they won't publish their methods or precise discovery timelines. they're also adding safeguards to both internal and publicly offered models aimed at preventing assistance in developing further attacks against widely deployed cryptography.

[WIRED's December 5th coverage](https://www.wired.com/story/ai-vagueposting-is-fueling-encryption-panic) raises a related issue: the lack of specificity in public communications has helped speculation about separate discoveries spread as though they were the same thing. i think there's an important distinction between withholding the details needed to reproduce an attack and withholding enough information that people can't even determine which of their systems need attention.

they also acknowledge that American AI labs aren't the only organisations developing increasingly capable AI systems.

the [OpenSSH developers have already reported instances](https://www.openssh.org/releasenotes.html) where security vulnerabilities identified by AI tools were subsequently independently discovered by other researchers.

as a result, they're increasing the frequency of their security releases rather than waiting to bundle all the fixes together.

those are implementation vulnerabilities rather than mathematical weaknesses, ofc, but the underlying concern is similar. privately discovering a vulnerability might not provide defenders with anywhere near as much of a head start as it previously did.

the part that worries me is the timing. we may be getting faster at finding mathematical weaknesses than we are at replacing the systems built on them.

even if the currently undisclosed attacks aren't particularly practical, we can't necessarily assume that it'll take decades for someone to improve them.

what i want to see is the maths. failing that: name the affected algorithms, give the work and memory costs, say whether precomputation is needed, and show what has actually been demonstrated at real parameter sizes.

"we found a path", "we proved an algorithm", "we ran it on a small curve" and "we recovered a real 256-bit key" are 4 very different claims.

rn we're reconstructing the situation from other people's responses. that can inform planning, but it can't tell us the attack cost.

## what i would prioritise rn

first, i'd turn on hybrid post-quantum key exchange where it's supported, especially for data that needs to stay private for years.

if PQC isn't available, P-384 or sufficiently large RSA keys may buy time for some uses. they're still classical. a bigger key won't protect recorded traffic against a future quantum computer.

then i'd prepare for post-quantum authentication and check whether each system can swap algorithms without a redesign.

that's cryptographic agility: designing a system so you can change its algorithms and keys when the evidence changes, without replacing the whole system. we're going to need it.

### if you're just using the internet

you probably don't need to do anything particularly drastic rn. keep your browser, OS and messaging apps updated. a lot of the changes i've been talking abt will come through those updates or happen on the servers you're connecting to.

if you're using passkeys or hardware security keys, keep using them. i wouldn't go back to passwords because of speculation abt ECC. similarly, if you need to send something that ought to remain private for years, use an established end-to-end encrypted messaging app and look at what its actual protocol protects. "encrypted" doesn't inherently mean post-quantum.

and if a site starts throwing certificate errors during the migration, don't just click through them. that's something the person running the site needs to fix.

### if you administer systems

if you're the one running the servers, i'd start by working out where you're using asymmetric cryptography in the first place. not just HTTPS, but SSH, VPNs, internal CAs, backups, software signing and whatever embedded devices you have. which data needs to remain private for years? which of those systems can you update easily, and which ones can't you?

then i'd enable hybrid key establishment where i can and check what actually gets negotiated. if you're using a reverse proxy, check both the connection to it and the connection from it to your origin. check your certificate chains, ACME renewal configurations and what your CA is doing abt the browser changes. pay attention to changes affecting leaf certificates as well as CAs.

w/ SSH and VPNs, don't confuse changing an authentication key w/ changing how the session secrets are established. i'd also test the new algorithms w/ the clients i actually use before disabling the old ones. whether a classical fallback is acceptable really depends on what you're protecting; i wouldn't use the same policy for everything just because it's convenient.

### if you're developing software

please don't invent your own hybrid protocol just because you want to combine 2 algorithms. use maintained implementations of established protocols and standardised algorithms.

one thing i'd think abt when designing the software is how i'm going to replace the cryptography later. can i swap out the algorithm and its parameters without rewriting the application? can i still read data written using the previous version of my format, and migrate it safely? what happens when keys, signatures and ciphertexts become substantially larger? i'd test that, including resource usage, rather than assume it'll just work.

if your protocol negotiates algorithms, make sure you can actually see what it negotiated, and don't silently fall back to classical cryptography in contexts where you've promised PQ protection. also think abt how you're going to replace the keys used to sign your updates and the trust anchors your users already have. trying to establish trust in a new signing key *after* the old one becomes practically forgeable sounds like a rather unpleasant problem to have.

i'm not replacing every classical key tomorrow. i'm also not betting everything on one new mathematical problem forever. the useful move rn is to get different protections in place, verify what's actually negotiated, and be ready to change them when the evidence changes.

## glossary

there are quite a few acronyms in this article, so if you've forgotten what one means, here's a quick reference.

| term | what it means |
|---|---|
| AES / ChaCha20 | symmetric ciphers used to encrypt data |
| AEAD | authenticated encryption with associated data; protects confidentiality and detects modification |
| CA / WebPKI | certificate authority / public-key infrastructure used to establish trust in websites |
| CNSA / NSS | Commercial National Security Algorithm suite / National Security Systems |
| CT / MTC | Certificate Transparency / Merkle Tree Certificate |
| ECC / ECDLP | elliptic-curve cryptography / elliptic-curve discrete logarithm problem |
| ECDH / ECDSA | elliptic-curve Diffie–Hellman key agreement / elliptic-curve digital signature algorithm |
| HNDL | harvest now, decrypt later; storing encrypted data for future decryption |
| KEM | key encapsulation mechanism; establishes a shared secret using a public key and a KEM ciphertext |
| LWE / SVP | learning with errors / shortest vector problem, mathematical problems related to lattice cryptography |
| MITM | man-in-the-middle attack; active interference between communicating parties |
| ML-KEM / ML-DSA | NIST's module-lattice-based key encapsulation and signature standards |
| NIST / NSA | National Institute of Standards and Technology / National Security Agency |
| PQC | post-quantum cryptography; cryptography designed to resist known quantum and classical attacks |
| RSA | classical public-key algorithm family relying on problems related to integer factorisation |
| SLH-DSA | NIST's stateless hash-based digital signature standard |
| TLS / HTTPS | Transport Layer Security / HTTP protected using TLS |
| X25519 / Ed25519 | classical elliptic-curve key agreement / digital signature schemes |

*last updated: December 5th, 2026.*

*correction, December 15th, 2026: experimental support for hybrid ML-DSA-44 and Ed25519 signatures was introduced in OpenSSH 10.4, not 10.6. version 10.6 enabled the scheme. the relevant paragraph and the link to the NSA's technical advisory have been corrected.*
