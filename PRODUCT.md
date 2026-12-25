# Product

## What it is
shariquebaig.com: the personal site of Sharique Baig, a penetration tester and AI engineer. Static HTML/CSS/JS on GitHub Pages. Security leads and AI engineering has real weight next to it. Pages: `index.html` (pitch, services, case files, "I broke into my own AI app" divider, AI demos, simulated pentest agent), `projects.html` (12 case files; `?tab=caseN` opens one, `?kind=test|ai|build|tool` filters), `security.html` (findings with fixes, results, services, process, tools), `ai.html` (AI builds in depth), `hire.html` (for employers, filtered by role) and `case-studies/medassist.html`. `css/site.css` loads after `css/style.css` on every page; `js/home.js` is for the home page only.

## Platform
web

## Who it is for
- **Development agencies** that build software but have no in-house security team, and need white-label penetration tests and audits so their clients pass vendor assessments.
- **Funded startups and incubators** that need a secure MVP built right the first time, or ongoing fractional DevSecOps/GRC.

## The one belief
"This person produces the rigorous, client-ready report my customer will read, and can also fix what it finds."

## Primary action
Book a partnership call (Calendly: https://calendly.com/shariquebaig/new-meeting). Secondary: read the case files.

## Proof inventory
- Roles: Application Security Intern at Securiti.ai (a Veeam company); GRC Intern at NCERT Pakistan; independent security consultant; full-stack builds for ImpactAlign, PSC Bundle, HEW Foundation.
- Case files with real, sanitized findings and severities (Watch Bazar, university portal, bug bounty, Securiti.ai, NCERT, agentic AI framework, SSRF engine, MedAssist, ImpactAlign, PSC Bundle, HEW Foundation).
- Headline figures (kept by owner's choice): 10+ enterprise projects, 40+ vulnerabilities remediated, 1 proprietary AI security tool, 100% delivery rate.
- Certifications: ISC2 CC (in progress; official course and final assessment done January 2026), Google Cybersecurity Professional Certificate (January 2026), NVIDIA CUDA Python competency (May 2026), Google Data Analytics (September 2025).
- Recognition: National CERT Pakistan certificate of appreciation for the CTF Square challenge "The Cloud Bill Yo-Yo" (December 2026); 1st place NERC 2026 (Ready to Race, university); runner-up RoboFest 2.0 (November 2025). Teaching assistant for Information Security and Ethics (Spring 2026). Certificate images are not published: they carry IDs, QR codes and signatures.
- Not yet available: headshot, report excerpt, client testimonial.

## Tone
Precise, plain, unhyped. Written like a findings report: specific nouns, real numbers, no hacker theatre.

## Constraints
- Case studies are sanitized; confidential client names stay withheld.
- No build step, no framework, no dependencies.
- Browsers cache CSS and JS for four hours. When either changes, raise `?v=N` on every css/ and js/ link in all six HTML files, or returning visitors get new pages with old scripts.
- Existing deep links `projects.html?tab=caseN` must keep working.
