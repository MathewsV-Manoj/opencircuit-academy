# Launch kit

Ready-to-use messages and one-time setup steps for promoting OpenCircuit Academy.

Site: https://mathewsv-manoj.github.io/opencircuit-academy/
Code: https://github.com/MathewsV-Manoj/opencircuit-academy

---

## 1. One-time setup (about 15 minutes)

### Repository details
On the repo's main page, click the gear icon next to **About**:
- **Description:** `Free interactive electronics course: basics to Arduino, ESP32, Raspberry Pi, embedded systems and VLSI.`
- **Website:** `https://mathewsv-manoj.github.io/opencircuit-academy/`
- **Topics:** `electronics` `arduino` `esp32` `raspberry-pi` `embedded-systems` `vlsi` `education` `gate-exam` `iot` `learning`

If you rename the repo or move to a custom domain, update `SITE_URL` in `tools/sandbox.mjs`, run `npm run build`, update the links in `README.md` and `docs/launch-kit.md`, and push. The certificate URL, preview image and canonical links are generated from that constant.

### Analytics and privacy
The site has **no accounts, cookies, ads or analytics**. The header shows a public visitor count using the free Abacus counter: each browser is counted once from 27 December 2026, repeat visits only read the total, and nothing runs on local previews or in the build. It is a close estimate, not an exact headcount, and there is no data from before that date. See [visitor-counter.md](visitor-counter.md) for the exact behaviour, privacy notes and how to check or remove it. Do not add invasive trackers; if you add privacy-friendly analytics later, keep it optional and document it in the README.

### Search engines
1. Go to https://search.google.com/search-console and add the property **URL prefix**: `https://mathewsv-manoj.github.io/opencircuit-academy/`
2. Choose the **HTML tag** method, add the `<meta name="google-site-verification" …>` tag to `tools/shell.html`, run `npm run build`, and press **Verify**.
3. Under **Sitemaps**, submit `sitemap.xml` (it now lists every lesson, module, branch, quiz and project page — more than 160 URLs).

### Check the link preview
Paste the site link into https://www.linkedin.com/post-inspector/ to check the preview image. LinkedIn caches previews, so this also refreshes it.

---

## 2. LinkedIn launch post

Attach a 30–45 second screen recording: the home page, a simulator being used (logic gates or PWM), the projects page, then the certificate.

> I'm a second-year ECE student at MITS, and I kept seeing friends struggle with electronics. The textbooks jump straight into equations, and the "why" gets lost.
>
> So I built **OpenCircuit Academy**, a free course that explains electronics the way I wish it had been explained to me:
>
> ⚡ 17 modules and 74 lessons, from "what is voltage?" to Arduino, ESP32, Raspberry Pi, embedded systems and VLSI
> 🎛️ 22 simulators you can play with right in the browser
> 🛠️ 43 projects with parts lists, wiring and code, from a 555 flasher to face detection on a Raspberry Pi
> ✏️ 148 worked practice problems, 233 quiz questions and a mixed practice test
> 🎓 Notes linking every topic to the GATE ECE syllabus
> 📜 A free certificate at the end
>
> No sign-up, no ads, no cookies, completely free and open source. Lessons even work offline once you've opened the site.
>
> 👉 https://mathewsv-manoj.github.io/opencircuit-academy/
>
> I'd love feedback, especially from juniors just starting out. And if it helps you, share it with someone who needs it.
>
> #electronics #embeddedsystems #arduino #ECE #GATE #studentproject #opensource

Tag: Muthoot Institute of Technology and Science, IEEE Kerala Section, and your faculty (with permission).

---

## 3. WhatsApp message (class and college groups)

> Hi all! I built a free electronics course website: basics → Arduino → ESP32 → Raspberry Pi → embedded → VLSI, with 22 simulators, 43 projects and a certificate at the end. It's useful for KTU subjects and GATE too.
> https://mathewsv-manoj.github.io/opencircuit-academy/
> Feedback welcome 🙂

---

## 4. Message to faculty or the IEEE / IEDC coordinator

> Dear Sir/Madam,
>
> I have built a free, open-source electronics learning website for students: https://mathewsv-manoj.github.io/opencircuit-academy/
>
> It covers circuit basics, semiconductors, digital electronics, Arduino, embedded systems, ESP32/Raspberry Pi and an introduction to VLSI, with 22 interactive simulators, quizzes and 43 hands-on projects. I would be grateful if you could review it, and if you find it useful, recommend it to first- and second-year students. I would also be happy to conduct a free hands-on Arduino workshop using it.
>
> Regards,
> Mathews V Manoj, second-year ECE

---

## 5. Reddit (r/arduino, r/esp32, r/embedded, r/ECE)

Read each community's self-promotion rules first. Post as a request for feedback, not an advert.

**Title:** I'm an ECE student and built a free interactive electronics course with in-browser simulators. Feedback welcome

> It goes from voltage/current basics through transistors, logic, Arduino, registers/interrupts/UART-I²C-SPI, ESP32 and Raspberry Pi, to an intro to CMOS and Verilog. There are 22 small simulators (logic gates, PWM, ADC, UART frame, CMOS inverter…), 148 worked practice problems and 43 projects with code. It's static HTML/JS, open source, with no sign-up or tracking.
>
> Site: https://mathewsv-manoj.github.io/opencircuit-academy/
> Code: https://github.com/MathewsV-Manoj/opencircuit-academy
>
> I'd especially like to hear where the explanations are unclear or wrong.

---

## 6. Hacker News

**Title:** `Show HN: OpenCircuit – a free interactive electronics course with in-browser simulators`
**URL:** the site link. Then add a first comment explaining why you built it, that the material was drafted with AI assistance and reviewed by hand (see `docs/ai-use.md`), and asking for feedback. Being upfront about AI assistance is better than being asked in the thread.

---

## 7. First four weeks

| Week | Do this |
|------|---------|
| 1 | Set up section 1. LinkedIn launch post. WhatsApp groups. Message faculty and IEEE/IEDC. |
| 2 | Two short videos (Reels/Shorts) of simulators: logic gates, PWM. One LinkedIn post: "Ohm's law explained with a water tank". |
| 3 | Reddit posts (one community per day). Plan a free Arduino workshop at MITS. |
| 4 | Show HN. LinkedIn post sharing what you learned and one improvement made from feedback. |

After that: one LinkedIn post a week, taken from a lesson. There are 74 lessons of ready-made material.
