<p align="center"><img src="logo.png" alt="Explicite" width="440"></p>

# 🚀 Explicite — Digital Transformation Consulting

🌐 [Português](README.md) | **English**

🔗 **Open the live app (GitHub Pages):** [Click here to open the app](https://luscamasfei.github.io/explicite/)

> The app interface and the generated report are in Brazilian Portuguese.

## 👥 Responsible Specialists (Authors)
- **Lucas Maffei**
- **Vinicius De Marco Rodrigues**
- **Matheus Pereira**
- **Thales Monteiro**
- **Course unit:** Digital Exploration and Technology Fundamentals (*Exploração Digital e Fundamentos Tecnológicos*), Knowledge Objects 05 and 06

---

## 🎯 1. The Business Problem and the App's Goal

Small and medium-sized businesses know they need to modernize, but they don't know where to start: they use an ordinary computer as a server, track sales in disconnected spreadsheets, use AI without a method and share passwords. Explicite implements **Option B, the 360º Digital Maturity Assessment**. With 8 questions, it calculates a Digital Maturity Index (0 to 100%), places the company in one of four stages (Beginner, In Transition, Connected or Digital Leader) and issues a report with a prioritized action plan.

## 🏛 2. The 4 Best Practice Pillars Applied in the Assessment

- **☁ Infrastructure and Cloud Migration:** assesses where systems run and how backups are made. It recommends SaaS, PaaS or IaaS based on the company's type of software (off-the-shelf, custom-built or legacy), along with 3-2-1 backups, restore testing, link redundancy and FinOps.
- **🔄 Business Systems (ERP/CRM) and Data Flow:** assesses integration between departments and the use of metrics. It guides the move away from spreadsheets, CRM and ERP integration through APIs, a single source of truth and management dashboards.
- **🤖 Generative AI and No-Code Automation:** assesses how repetitive tasks are handled and how the team uses AI. It guides bottleneck mapping, pilots with measured gains and human review (human-in-the-loop) to catch hallucinations.
- **🛡 Governance, Ethics and Digital Security (LGPD):** assesses access control and the handling of personal data. It recommends MFA, least privilege, an AI usage policy, anonymization and compliance with the LGPD, Brazil's data protection law, adjusted for sector and company size.

### Scoring engine rules

| Rule | How it works |
| :--- | :--- |
| Scoring | Each answer is worth 0 to 3 points. Pillar = sum of its 2 questions ÷ 6. Overall index = sum of all 8 questions ÷ 24. |
| Stages | Beginner up to 34%, In Transition from 35% to 59%, Connected from 60% to 84%, Digital Leader from 85%. |
| Risk lock | With no backup, shared passwords or personal data in public AI tools, the stage is capped at In Transition, whatever the score. |
| Action priority | Weight = points missing on the question, doubled for critical questions (backup, access and LGPD). Weight 4 or more: within 30 days. Weight 2 or 3: 30 to 90 days. Weight 1: 90 to 180 days. |
| Personalization | The text changes with each answer, the sector, the number of employees and the type of software. |

### Requirements met

| Requirement | Implementation |
| :--- | :--- |
| RF01 Identification | Company name, sector, number of employees and main software. |
| RF02 Data collection by pillar | 8 questions, 2 per pillar, one per screen, with keyboard shortcuts. |
| RF03 Scoring engine | Overall score and pillar scores in JavaScript, with no page reload. |
| RF04 Dashboard | Dynamic circular gauge (Chart.js), with one quadrant and one score per pillar. |
| RF05 Report | Best practice plan generated from the answers. |
| RF06 Demo and export | Each click on "Load sample case" generates a new fictitious company from 9 realistic scenarios, such as "Legacy at risk", "AI without a policy" and "After ransomware". Each scenario has a score tendency per pillar, and the answers vary around it, always from 0 to 3. Names never repeat within a session, the same scenario never appears twice in a row, and the report states the scenario and its story. The risk lock shows up only in some scenarios. "Print / save report as PDF" uses `window.print()`. |
| Light and dark themes | Sun and moon toggle in the header. On the first visit the site follows the system preference (`prefers-color-scheme`), and the theme is applied before the first paint, with no flash. Both palettes meet WCAG AA contrast, the gauge is redrawn when the theme changes, and the printed report is always light. |
| Convention-ready opening | A live gauge with fictitious companies that change every 5 seconds, a QR code to take the assessment on a phone, a scrolling ticker of assessments, particles around the gauge, and a report with a stage stamp and confetti for Digital Leader. The "Who made it" section introduces the team. |
| Event mode | Header button or the F key: fullscreen, hidden cursor and, after 45 seconds without use, an automatic showcase of fictitious cases. The showcase clears the previous visitor's form and closes on any tap or key. Opening the page with `?evento` turns the mode on, and `?ocioso=30` changes the idle time. |
| RNF01 Static cloud hosting | Runs entirely in the browser from `index.html`, with Tailwind and Chart.js via CDN and no build step. CSS and JavaScript live in their own files (see Repository Structure). |
| RNF02 Responsive | Layout tested on desktop and mobile, including a 390 px width, in both themes. |
| RNF03 Privacy by Design | The company name never leaves the browser. Each report creates an anonymous record in Supabase (São Paulo region) only to count usage; sector, size and answers are stored only with permission (checkbox in the form) and feed the sector comparison, shown once there are 5 assessments. Sample cases and automated tests store nothing. The database only accepts inserts (RLS) and no outsider can read the records. The theme preference is kept in `localStorage`. The notice is in the footer. |
| RNF04 Documentation | This file. |

### Repository Structure

```text
├── index.html              Page structure and the script that applies the theme
├── style.css               Visual identity, themes, animations and print styles
├── app.js                  Questions, scoring engine, sample case, report, chart and theme
├── tailwind.config.js      Tailwind colors and fonts
├── logo.png                Original logo
├── logo-anel.png           Ring layer, used in the animations
├── logo-e.png              E layer, used in the animations
├── logo-nome.png           Light version of the name, for dark backgrounds
├── logo-nome-escuro.png    Dark version of the name, for light backgrounds
├── favicon.png             Browser tab icon
├── qr-site.svg             QR code for the site, generated once and saved as a file
├── package.json            Test dependency (not used by the site)
├── supabase/               schema.sql (table, RLS and functions) and consultas.sql (team reports)
├── tests/                  Playwright tests in Chromium, Firefox and WebKit
├── .github/workflows/      Workflow that runs the tests on every push
├── README.md               Documentation in Portuguese
└── README.en.md            Documentation in English
```

## 🛠 3. Generative AI and Tools Used

| Tool / AI | How it was used in the project |
| :--- | :--- |
| **Claude Code (Claude Opus 5.5)** | Reading the class PDFs, defining the questions, weights and business rules, writing the recommendations, generating the HTML/CSS/JS code, running automated tests and drafting this README. |
| **TailwindCSS & Chart.js (CDN)** | Styling base and the dynamic maturity gauge. |
| **GitHub & GitHub Pages** | Version control and static cloud hosting (PaaS/CDN). |
| **Playwright & GitHub Actions** | End-to-end tests in Chromium, Firefox and WebKit, run on every push. To run them locally: `npm install`, `npm run test:instalar` and `npm test`. |

## 🧠 4. Build Log: How We Built and Refined the App

1. **Concept and Prompt Engineering:** instead of typing a prompt, we sent the AI the two class PDFs (the slides and the requirements guide), which include the Master Prompt. The AI chose Option B because it is the one the Master Prompt describes, and went beyond it in three ways: the risk lock, the SaaS, PaaS or IaaS recommendation by type of software, and recommendations by sector and company size.
2. **Adjustments and Technical Refinements:** during the build, we asked the AI to rename the app to "Explicite", which changed the title, logo, report stamp and protocol prefix. After the first release, we asked it to make the site as beautiful as possible using CSS and JavaScript. The AI created a visual concept tied to the app's name (*explicitar* means to make explicit): redaction bars, highlighter marks, an ink-textured stamp and animated score counters. We then moved the CSS and JavaScript out of `index.html` into their own files, added the official logo, split into layers for the intro animation, and adopted Conventional Commits. Finally, we asked for a more modern, minimalist look: the form now shows one question at a time and the chart became the logo's ring, with one quadrant per pillar. Automated tests in Chromium, Firefox and WebKit checked the calculations, the risk lock, live report updates and the layout on simulated desktops, phones and tablets.
3. **Merging in features from Jumbitos:** Explicite became the project's main site and took in features from another team app, Jumbitos, with the request "I want to bring some of Jumbitos's features into Explicite while keeping Explicite's identity". Jumbitos was used only as a reference: none of its files or visual elements were copied. The sample case no longer shows the same company and the same critical risk every time. Each click now draws one of nine realistic scenarios, with a short story and answers that vary around each pillar's tendency, and the risk lock appears only when the scenario calls for it. The site also gained a light theme, with a toggle in the header, that follows the system preference on the first visit. The printed report is still always light. Finally, the automated tests were added to the repository (`tests/` folder) and now run on GitHub Actions on every push.
4. **Convention version:** to present the site at a booth, we asked the AI to make the main page more eye-catching. The opening now shows the product at work, with a live gauge, a QR code and a scrolling ticker of fictitious assessments. Event mode turns the screen into an automatic showcase when nobody is using it and clears the previous visitor's answers, keeping Privacy by Design.
5. **Main Takeaway:** I was surprised by AI's ability to create an entire page, with above-average quality and in little time, from simple instructions like "make a beautiful site, be creative and put it on GitHub". But I realized this only worked because the AI had access to the professor's PDF, with all the requirements clearly defined. In other words, even when developing through Vibe Coding, human thinking remains essential: it is what defines the problem, organizes the rules and decides whether the result makes sense. AI speeds up the work a lot, but the idea and the direction still need to come from someone who understands what they want to build.
