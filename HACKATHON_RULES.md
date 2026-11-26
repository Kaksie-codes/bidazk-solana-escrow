# Dev3Pack Global Hackathon: rules and checklist

Source: the hackathon FAQ at <https://hack.dev3pack.xyz/faq>, copied on
26 Nov 2026. Re-check the dashboard for changes, especially the exact
deadline hour and partner tracks.

## The event

- **Name:** Dev3Pack Global Hackathon, a Solana university hackathon.
- **Dates:** 27 – 29 November 2026. Hybrid: online, or at a local build
  station. In-person attendance is optional and not required to win.
- **After:** top teams are invited to the Bridge Accelerator (from 7 Dec).
- **Site:** <https://hack.dev3pack.xyz> · dashboard: <https://hack.dev3pack.xyz/dashboard>

## Hard rules (break one and we lose prize eligibility)

| Rule | Detail |
|---|---|
| **Must use Solana** | Any other chain is disqualified for prizes. |
| **Open source** | Mandatory. The repo must be public. |
| **Deadline** | **Sunday 29 November 2026.** Exact UTC hour confirmed in the dashboard. Submissions lock after it. |
| **Demo video under 3 minutes** | **Strict.** Over 3:00 is disqualified from prizes. Must show the product working, **not a pitch deck**. Public link (YouTube, Loom, …). |
| **Prior code** | Allowed if it is related to Solana. **Be transparent in the README about what was built before vs. during the hackathon.** |
| **No forking others' hackathon projects** | Open-source libraries and templates are fine. |
| **Team size** | 1 to 4. Solo is allowed and eligible for everything. |
| **Behaviour** | Respectful and inclusive, or removal. |

## Allowed

- **AI-generated code and tools.** What matters: *"the project is yours, you
  understand it, and you can demo and explain it."* Be ready to explain the
  program in your own words.
- **Mainnet or devnet.** Both program addresses are accepted.
- Editing the submission any time before the deadline.

## What to submit (5-step form)

1. **Project:** name, one-liner, optional category, **contract (program)
   address**, hub, description.
2. **Images.**
3. **Links & video:** demo video, **repo**, **live link**.
4. **Team:** confirm members.
5. **Review & submit.**

## How it is judged

Two stages, with Product and Technical rubrics:

1. All submissions scored; top 100 go through.
2. Top 100 get a deeper review: **code inspection, founder-market fit, and
   live demo verification.**

Key signals named in the FAQ:

- Eligibility compliance
- Product clarity
- Real-world impact
- Demo quality
- Deployment
- Repo quality
- **Solana / SDK depth**

## Tracks

- **Main track: Solana.** Every project is in it by default.
- **Partner tracks** and prize amounts are announced on the site before
  kickoff. Only opt into a partner track the project actually uses; judges
  check. Sponsors listed: Solana, Solana Mobile, Supabase, ElevenLabs,
  Firecrawl.

## Help

- Mentors: the Mentors tab in the dashboard (office hours, direct messages).
- AI mentor fallback: <https://solenegpt.bonfires.ai>
- Telegram: linked from the FAQ.

---

## Our checklist

- [ ] Confirm eligibility with an organizer at the build station.
- [ ] Escrow program deployed on devnet; program address noted for the form.
- [ ] Program tests pass.
- [ ] Live demo deployed (Vercel) and tested with phones in the room.
- [ ] README states **built before vs. during** the hackathon (see below).
- [ ] Repo is public and clean.
- [ ] Demo video recorded, **under 3:00** (aim for 2:30), showing the real
      product, uploaded to a public link.
- [ ] Images for the submission form.
- [ ] Submission form filled and submitted **before** the Sunday cutoff.
- [ ] Rehearse explaining the program: PDAs, the vault, deadlines, who can
      sign what.

## Built before vs. during (keep updated; goes into the README)

**Before the hackathon (from our earlier Stellar version):**

- The demo web app's design and screens: search, product and order pages,
  timeline, referee console.
- The escrow rules and their design (deadlines, two-party referee, pay out
  once), first implemented as a Soroban contract on Stellar.

**During the hackathon (27 – 29 Nov 2026):**

- The Solana escrow program (Anchor) and its tests.
- Demo Naira (dNGN), the devnet stablecoin, and the demo bank.
- The Solana adapter that connects the web app to the program.
- Devnet deployment, the Solana pitch, and the demo video.
