# OpenCircuit Academy

**A free, open learning path for electronics — from absolute beginner to confident builder.**

[**Start learning →**](https://mathewsv-manoj.github.io/opencircuit-academy/) · [**Read the learning syllabus →**](docs/electronics-syllabus.md) · [**Contribute →**](CONTRIBUTING.md)

OpenCircuit Academy helps learners move from *understanding a concept* to *using it in a circuit or project*. It is designed for self-learners, school and college students, makers, and anyone curious about electronics. You do not need prior electronics knowledge to begin.

The learning sequence is deliberate: build foundations first, learn components and circuits, then choose a pathway such as embedded systems, VLSI, communication, analog design or power electronics. Each pathway connects theory with worked examples, interactive experiments, practice and projects.

## Start from zero — or choose a pathway

1. **Start here:** Foundations — charge, voltage, current, resistance, components and basic circuits.
2. **Build core skills:** Analog and Digital Electronics — semiconductors, transistors, amplifiers, logic, sequential circuits and conversion.
3. **Choose a specialisation:** Embedded Systems, VLSI & Chip Design, Communication Systems or Power Electronics.
4. **Build and demonstrate:** Complete practical projects, document your work and explore the Industry & Careers branch.

The detailed [curriculum and suggested study sequence](docs/electronics-syllabus.md) includes prerequisites, learning outcomes, a suggested 24-week pace, project milestones and self-assessment checkpoints. The course is a learning resource, not an accredited qualification or a substitute for supervised laboratory safety training.

## What's inside

The course is organised into **8 learning branches**:

| Branch | What you will learn |
|---|---|
| Foundations | Electricity, components and circuit fundamentals |
| Analog Electronics | Semiconductor devices, amplifiers, filters and oscillators |
| Digital Electronics | Number systems, logic, sequential circuits, ADC/DAC and FPGAs |
| Embedded Systems | Arduino, C/C++, microcontrollers, interfaces and development boards |
| VLSI & Chip Design | CMOS, Verilog, RTL design, verification and physical-design concepts |
| Communication Systems | Signals, modulation, digital communication, wireless, antennas and radar |
| Power Electronics | Converters, inverters, motor drives, batteries and renewable energy |
| Industry & Careers | PCB design, product development, testing, careers and engineering workflows |

The course currently contains **17 modules**, **74 lessons**, **233 quiz questions**, **148 worked practice problems**, **43 projects**, **52 glossary terms** and **22 interactive simulators** across the 8 branches. Lessons also include GATE-oriented notes and active-recall recap sprints. Counts can change as contributions are reviewed; the live course is the source of truth.

### Learner features

- **Real pages for every lesson and project.** Each route has its own URL, title and description, so pages can be bookmarked, shared and found by search engines — and lessons remain readable even with JavaScript turned off.
- **Works offline.** A service worker caches the course after the first visit, and the site can be installed as a web app from a supporting browser.
- **Progress you control.** Progress is saved in the browser, with export/import of a small JSON backup file so it can move between devices.
- **Practice and revision.** Every lesson has worked problems; every module has an explained quiz; a mixed practice test draws random questions from the whole question bank without affecting course progress.

## Learn by doing: projects and experiments

Projects connect the lesson to a practical outcome. The current collection spans:

- **Microcontroller projects:** Arduino, ESP32, Raspberry Pi Pico and Raspberry Pi.
- **VLSI projects:** Verilog designs with testbench-oriented workflows.
- **Simulation projects:** signal processing, modulation and circuit simulation.
- **Lab exercises:** rectifiers, regulators, amplifiers, oscillators, logic ICs and 555 timer circuits.

Before building hardware, check component ratings, power limits, wiring and datasheets. Mains-voltage and high-energy experiments must only be performed with qualified supervision and appropriate lab facilities.

## Go deeper: specialisation roadmaps

Once you have the fundamentals, use the pathway guides to plan a focused learning sprint:

| Pathway | Focus |
|---|---|
| [Embedded systems](docs/specialisation-roadmaps.md#1-embedded-systems-and-firmware) | C, microcontrollers, peripherals, RTOS and firmware debugging |
| [VLSI and RTL](docs/specialisation-roadmaps.md#2-vlsi-rtl-design-and-verification) | Verilog, testbenches, timing, synthesis and verification |
| [DSP and communication](docs/specialisation-roadmaps.md#3-dsp-and-digital-communication) | Sampling, FFT, filters, modulation and BER |
| [RF and antennas](docs/specialisation-roadmaps.md#4-rf-antennas-and-wireless-systems) | Transmission lines, S-parameters, antennas and link budgets |
| [PCB and hardware](docs/specialisation-roadmaps.md#5-pcb-design-and-hardware-engineering) | KiCad, component selection, layout, fabrication and bring-up |
| [Power electronics](docs/specialisation-roadmaps.md#6-power-electronics-and-motor-control) | Converters, switching devices, motor control and protection |

These guides include prerequisites, a suggested topic sequence, tools, portfolio projects, evidence to publish and common mistakes.

## Build projects that others can reproduce

A working prototype is only one part of an engineering project. Good documentation should let another learner understand the requirements, identify the parts, reproduce the setup and verify the results.

Use the [Electronics Project Handbook](docs/project-handbook.md) for requirements, block diagrams, BOMs, staged bring-up, test plans, troubleshooting, measurement records, safety checks and a reusable project report template.

## Recommended technical resources

The [Resource Library](docs/resource-library.md) links to official documentation for circuit simulation, embedded development, digital design, DSP, RF, component datasheets, PCB design and Git/GitHub. Prefer datasheets and official tool documentation when checking pinouts, ratings, commands and version-specific behaviour.

## A practical study method

For each topic, follow this loop:

1. **Understand:** Read the explanation and identify the key principle.
2. **Work through:** Reproduce the example and calculate the expected result.
3. **Experiment:** Change one simulator parameter at a time and observe the effect.
4. **Practise:** Attempt questions without looking at the solution first.
5. **Build:** Complete a related mini-project or lab exercise.
6. **Explain:** Write a short note or teach the concept to someone else.

Use the progress indicator to continue where you left off. Progress is stored locally in your browser; clearing browser storage may erase it. Use **Export progress** / **Import progress** on the [learning path](https://mathewsv-manoj.github.io/opencircuit-academy/learn/) page to keep a backup or move your progress to another device.

## Quizzes and completion certificate

Module quizzes are intended as self-checks. The current site generates a browser-side completion certificate after the required quiz results are achieved.

**Important:** This is a self-issued record of course completion. It is not an accredited academic credential, professional certification or externally verified assessment. Certificate data is generated in the learner's browser and is not backed by a central verification service.

## Open source means you can help shape it

We want learners, educators and makers to improve this resource together. You can contribute by:

- correcting an explanation, formula, diagram or worked solution;
- adding a beginner-friendly lesson with prerequisites and learning outcomes;
- creating a simulator or improving an existing one;
- adding a tested project with a bill of materials, wiring, code and safety notes;
- writing quiz questions with explanations for every answer;
- improving accessibility, mobile usability, documentation or translations.

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Beginner-friendly starter tasks are welcome. If you are unsure where to begin, open an issue describing the topic or improvement you want to work on.

## Run locally

The site is plain HTML, CSS and JavaScript with **no runtime dependencies**. A small zero-dependency Node script (Node 18+) pre-renders every route to a real HTML page and generates `sitemap.xml`; the generated files are committed, so you do not need to install anything:

```bash
git clone https://github.com/MathewsV-Manoj/opencircuit-academy.git
cd opencircuit-academy
npm run build   # optional: regenerate static pages + sitemap after editing content
npm run serve   # preview at http://localhost:8000/
npm test        # rebuild, then run content, link and PWA checks
```

There is no `npm install` step. Any static file server works too (for example `python3 -m http.server 8000`), but `npm run serve` also handles clean URLs and the custom 404 page.

### Where content lives

- Lessons and module quizzes: `assets/js/content/NN-*.js`
- Shared lesson helpers: `assets/js/core.js`
- Interactive simulators: `assets/js/widgets.js`
- Learning branches: `assets/js/content/tracks.js` and `tracks-depth.js`
- Practice questions: `assets/js/content/practice.js`
- Projects: `assets/js/content/projects.js`, `projects-more.js` and `project-depth.js`
- Lesson recaps: `assets/js/content/recaps.js` and `recaps-more.js`
- Page shell and metadata template: `tools/shell.html`
- Router, progress, quiz and exam logic: `assets/js/app.js`
- Public visitor counter (live site only): `assets/js/traffic.js`
- Site generator and tests: `tools/build.mjs`, `tools/test.mjs`

Lesson and project pages (`learn/`, `projects/`, `track/`, `quiz/`, `glossary/`, `certificate/`, `exam/`, `index.html`, `404.html`, `sitemap.xml`, `robots.txt`) are **generated** by `npm run build`. Edit the source files above, rebuild, and commit the regenerated pages.

## Accessibility and privacy

- The core reading experience works without JavaScript: every lesson, project, module overview, branch page and glossary is pre-rendered with real links.
- There are no accounts, cookies, ads or analytics. Progress lives in `localStorage` on your device.
- The live site shows a public visitor count (Abacus) in the header. It counts each browser at most once from 27 December 2026, stores no names, IP addresses or cookies, and does not run on local previews or in the build. Read [docs/visitor-counter.md](docs/visitor-counter.md) for how it works and why it is an estimate, not an exact headcount.
- Typography is loaded from Google Fonts. Interactive simulators and quizzes need JavaScript; offline support uses a service worker on HTTPS or localhost.

## AI assistance and transparency

The initial codebase, lesson drafts, worked examples and documentation were produced with substantial assistance from AI tools (Anthropic's Claude) under the maintainer's direction, then reviewed and edited by a human. AI tools are not listed as authors or credited as contributors; the maintainer is responsible for accuracy, licensing and safety. See [docs/ai-use.md](docs/ai-use.md) for the full disclosure and the policy for future contributions.

## Project principles

- **Beginner-first:** define terms before using them; explain the physical intuition before the mathematics.
- **Accurate:** use standard symbols and SI units, show assumptions and check worked answers.
- **Practical:** connect concepts to simulations, measurements, datasheets and projects.
- **Accessible:** keep the core learning experience free and usable on ordinary devices.
- **Collaborative:** welcome constructive contributions and give contributors clear credit.
- **Safe:** flag hazardous experiments and never encourage unsupervised work with dangerous voltages or stored energy.

## Awards and submissions

The maintainer keeps a date-checked working list of competitions, awards, grants and accelerators that OpenCircuit Academy can be submitted to — what is open now and what opens later — in [docs/submission-opportunities.md](docs/submission-opportunities.md). It is planning material for the project, not learner-facing course content. Deadlines and eligibility rules change, so always re-check the official pages before preparing an entry.

## Maintainer

Created and maintained by **Mathews V Manoj**, Electronics & Communication Engineering student at Muthoot Institute of Technology and Science, Kerala.

- GitHub: [@MathewsV-Manoj](https://github.com/MathewsV-Manoj)
- LinkedIn: [Mathews V Manoj](https://www.linkedin.com/in/mathews-v-manoj)

## Licence

This project is distributed under the MIT License. See [LICENSE](LICENSE). Third-party assets and references retain their respective licences and attribution requirements.
