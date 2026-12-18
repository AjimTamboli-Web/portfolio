# Ajim.Dev — Interactive 3D Scroll Portfolio

A one-page interactive developer portfolio for **Ajim Tamboli**, built with **React 19, TypeScript, Vite, and custom WebGL 1 shaders**. Scrolling scrubs smoothly through a 120-frame depth-mapped ice cave sequence with real-time pointer parallax, frosted-glass project cards, a noise-driven burn preloader, and a custom trailing cursor.

**[View Live Portfolio](https://portfolio-nbvesp0en-ajimtamboli-webs-projects.vercel.app/)** · **[GitHub](https://github.com/AjimTamboli-Web)** · **[LinkedIn](https://www.linkedin.com/in/ajim-java-developer)**

---

## Features

- **Scroll-Driven WebGL Sequence:** Scrubs smoothly through 120 rendered frames (`cave-000.jpg` – `cave-119.jpg`) paired with grayscale depth maps (`depth-000.webp` – `depth-119.webp`) for real-time 2.5D pointer parallax.
- **Custom Burn-Transition Preloader:** Waits for fonts and the opening frame before melting away from the center outward using a 5-octave fBM noise shader with a glowing white rim.
- **Dynamic Frosted Glass:** Real-time blurred Canvas 2D copies of the underlying WebGL cave render behind the navigation pill and project cards without relying on `backdrop-filter`.
- **Fluid Typography & Intro Choreography:** Uses `Instrument Sans` (91% width) and `Instrument Serif` italic with `text-box: trim-both cap alphabetic`, word-by-word blur-in reveals, and scroll-linked transitions.
- **Custom Ring Cursor:** Pointer-fine trailing ring cursor with contextual hover states (`Download`, `Live`, `Code`).
- **One-Click Resume Download:** Directly serves `public/resume.pdf` from both the top navigation pill and the hero CTA button.
- **Reduced Motion & Responsive Support:** Adapts to mobile/tablet layouts (`< 1024px`) and respects `prefers-reduced-motion`.

---

## Featured Projects

| Project | Stack | Links |
| :--- | :--- | :--- |
| **TeleMultiPorts** | Java 17, Spring Boot, PostgreSQL, JWT, `@WebMvcTest` | [GitHub](https://github.com/AjimTamboli-Web/teleprompter) |
| **Student Grader** | Spring Boot, MySQL, Redis, SendGrid, React (Vercel) | [GitHub](https://github.com/AjimTamboli-Web/Student-Grader-BackEnd) |
| **AI Job-Search Agent** | Spring Boot, PostgreSQL, Playwright, Ollama, Docker | [GitHub](https://github.com/AjimTamboli-Web) |

---

## Tech Stack

- **Core:** React 19, TypeScript (Strict Mode), Vite
- **Graphics & Motion:** Plain WebGL 1 (GLSL shaders), Canvas 2D blur pipeline, `requestAnimationFrame` loop
- **Styling:** Plain CSS with custom design tokens (`tokens.css`) and CSS Modules (zero CSS frameworks)
- **Deployment:** Vercel

---

## Project Structure

```text
├── index.html                    # Google Fonts, metadata, frame-0 preloads
├── public/
│   ├── resume.pdf                # Downloadable resume
│   └── profile-ai.png            # Optional portrait image
└── src/
    ├── main.tsx                  # Global CSS & StrictMode entry
    ├── config.ts                 # Asset URLs, frame count, motion constants
    ├── App.tsx                   # Stage, preloader lifecycle, scroll & render loop
    ├── data/
    │   └── portfolio.ts          # Profile info, social links & featured projects
    ├── styles/
    │   ├── tokens.css            # Responsive design tokens (--u scaling unit)
    │   └── global.css            # Reset, typography base & trim utilities
    ├── lib/
    │   ├── sequence.ts           # Priority-batched CORS image & depth loader
    │   ├── depthRenderer.ts      # WebGL 1 depth-parallax renderer
    │   ├── burnRenderer.ts       # WebGL 1 fBM noise melt preloader shader
    │   ├── glassBlur.ts          # Off-axis blurred glass canvas copies
    │   └── motion.ts             # Math, damping & scroll state helpers
    └── components/
        ├── Header.tsx            # Brand mark, glass nav pill & CV download
        ├── CopyState.tsx         # Scroll-choreographed headline & CTA blocks
        ├── GlassCards.tsx        # Frosted-glass project cards & optional avatar
        ├── Preloader.tsx         # Counter, progress track & burn canvas host
        └── Cursor.tsx            # Trailing ring cursor with hover labels
```

---

## Run Locally

```bash
# 1. Clone the repository
git clone [https://github.com/AjimTamboli-Web/portfolio.git](https://github.com/AjimTamboli-Web/portfolio.git)
cd portfolio

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

---

## Customizing Content

All personal information, links, and project entries are centralized in **`src/data/portfolio.ts`**:

- Update `PROFILE` to change your name, email, resume filename, GitHub/LinkedIn URLs, or optional portrait image.
- Edit the `PROJECTS` array to add or update featured project cards (setting `live: ""` automatically hides the **Live Demo** button).
- Replace `public/resume.pdf` with your latest resume file.
- Adjust preloader and scroll timings inside **`src/config.ts`**.

---

## Contact

**Ajim Tamboli** — Java Backend & Full Stack Developer (Pune, India)  
[GitHub](https://github.com/AjimTamboli-Web) · [LinkedIn](https://www.linkedin.com/in/ajim-java-developer)
