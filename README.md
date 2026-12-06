# Seekr — Intelligent Career Pipeline & AI Evaluator

<div align="center">

![Seekr Logo](/public/assets/seekr%20logo%201.webp)

**Track, evaluate, and land your next tech or academic role.**  
*An all-in-one career intelligence platform and AI agent pipeline.*

[![Version](https://img.shields.io/badge/version-4.5.0-blue.svg?style=flat-square)](https://github.com/PatrickJan88/Seekr)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&style=flat-square)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&style=flat-square)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&style=flat-square)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-v12-FFCA28?logo=firebase&style=flat-square)](https://firebase.google.com/)
[![Gemini API](https://img.shields.io/badge/Google_Gemini-API-8E75B2?logo=google&style=flat-square)](https://ai.google.dev/)
[![Node/Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&style=flat-square)](https://expressjs.com/)

[**Live Application Preview**](https://seekr-v5am.onrender.com/) • [**Portfolio**](https://pofeiportfolio.vercel.app/) • [**Report an Issue**](https://github.com/PatrickJan88/Seekr/issues)

</div>

---

## Overview

**Seekr** bridges the gap between passive job application tracking and active, AI-assisted career strategy. Engineered for software engineers, data scientists, researchers, and tech professionals, Seekr combines high-performance client-side visual pipelines with server-side AI engines to analyze job postings, evaluate CV compatibility, generate tailored application materials, and track interview milestones.

---

## What's New in Version 4.5.0

Version `4.5.0` introduces a redesigned **Collapsed Floating Bottom Dock** with 1-click direct workspace navigation and hover-revealed sub-tab shortcuts, a modular **Card-Based Settings & Analytics Architecture**, always-on **Interview Preparation Automation**, and expanded **CWUR & All-Continent Job Market Discovery**.

### Major Highlights

*   **Jobs for You & Automated Job Alert Pipeline**:
    *   **5-Step Job Alert Configuration Wizard**: Configure **Target Role** (multi-select roles, keywords, and **Visa Sponsorship** toggle, defaulting to **All Roles**), multi-select **Location**, **Date Posted**, optional **CV Upload**, and recurring **Schedule** cadence with **Reset**, **Back**, **Next**, and **Done** navigation.
    *   **Visa Sponsorship & Work Authorization Screening**: When **Visa Sponsorship** is enabled, candidate roles are screened for local/EU/EEA citizenship exclusions, existing work-authorization requirements without sponsorship, and explicit sponsorship/work-permit exclusions, while quoting available employer wording in tailored picks.
    *   **Scheduled AI Tailoring (`/api/market-tailor`)**: Generates personalized **Jobs for You** cards inside a unified single-row tabbed header alongside **Job Market**, with extracted work model, compensation, key requirements, CV match badges (when a CV is uploaded), and automated in-app notifications.
    *   **Shareable Opportunities & Search History**: Generate direct share links and formatted briefs for individual listings or filtered search results, plus persistent Academic search history.

*   **AI Evaluator & Studio Enhancements**:
    *   **Prioritized Assessment Layout**: Places **Score Overview** and **Resume Scoring & Keyword Highlighting** directly beneath the target position header, followed by the 3-column **Cover Letter Studio**, **Interview Prep Studio**, and **Resume Tailoring Studio** cards.
    *   **Streamlined Keyword Highlighting**: Features compact category filters (**Hard Skills**, **Tools & Frameworks**, **Soft Skills**, **Domain Knowledge**) and balanced, equal-height **Matched in Resume** and **Missing Keywords** panels.
    *   **Personal Story Studio & Command Search**: Includes dedicated **Personal Story Studio** alongside all career studios and global keyboard command navigation.

*   **Collapsed Floating Bottom Dock & Direct Entry Navigation**:
    *   **1-Click Primary Destinations**: Restructured the floating dock with direct single-click entry icons for **Overview**, **AI Evaluator**, and **Company 360**, paired with upward expandable drawers for **Tracker**, **Studios**, **Actions**, and **More**.
    *   **Hover Sub-Tab Deep-Linking (`1, 2, 3`)**: Hovering over multi-tab dock items or drawer rows surfaces numbered quick-jump choices (e.g., `Overview -> Application Process / Industries & Roles`, `My Applications -> Active Progress / Closed / Wishlist`, `AI Evaluator -> Assessment / Evaluation History`, `Company 360 -> Teardown / Saved`, `Cover Letter Studio -> Modern / Classic / Executive`, and `Resume Studio -> Live Preview / Edit Content`).
    *   **Left-Aligned Active Route Indicator**: Placed the cobalt active dot indicator directly to the left of each active option label across both dock bar menus and expandable drawers for instant scannability.

*   **Modular Card-Based Settings & Analytics Architecture**:
    *   **Standalone Settings Cards**: Redesigned the Settings view into centered, compact standalone cards (`max-w-3xl`) featuring flush left/right footer alignment, a radio-card selector for **Tracking System** (**Industry Seekr** vs. **Academic Seekr**), a streamlined **Role** selector, **My Resume** management, inline **Customer Support**, and clear destructive action cards.
    *   **Standalone Analytics Cards**: Separated **Global Application Map**, **Active Progress Summary**, and **Current Status** into independent sibling cards directly on the workspace canvas with tabular counters (`tabular-nums`) and unified surface borders.
    *   **Always-On Interview Prep Automation**: Enabled automatic generation of structured, resume-grounded interview preparation guides whenever tailored resumes are saved, removing redundant manual toggle overhead from Settings.

*   **Global Job Market & Academic Rankings Upgrades**:
    *   **Full-Visibility Location Menu**: Renamed the default location selector option to **All Locations** and expanded menu height so every region—including Oceania—appears immediately by default without clipping.
    *   **CWUR World University Rankings Integration**: Added CWUR global university rank lookup and search autocomplete alongside QS World University Rankings inside **Academic Seekr** feeds and `/api/cwur-universities`.

---

## What's New in Version 4.2.0

Version `4.2.0` introduces a refined **Dynamic 30-Day Auto-Ghosting System** with user modification detection and active interview protection, comprehensive **Studio UI Standardization** across all document generators, and a rebuilt **Direct PDF Export Engine** eliminating sandboxed browser pop-up conflicts and contentEditable artifact lines.

### Major Highlights

*   **Dynamic 30-Day Auto-Ghosting Pipeline**:
    *   **30-Day Lifecycle Automation**: Replaced legacy 60-day interval with a responsive 30-day lifecycle matching standard industry hiring response timelines.
    *   **Adaptive Manual Update Recalculation**: If an application is created and never modified, the 30-day countdown is calculated strictly from the initial application date (`appliedDate`). When a user manually edits the application ticket (such as scheduling or updating a **Next Interview** date, modifying notes, updating status, or adjusting details), the 30-day timer dynamically resets and recalculates from that latest activity event.
    *   **Active Interview Protection**: Applications with an upcoming interview scheduled in the future (`nextInterviewDate > today`) remain marked as active in progress and are strictly shielded from automatic ghosting.
    *   **Automated Background Task Isolation**: Background automated tasks (such as automated interview reminder checks) no longer touch user activity timestamps, preventing dormant applications from having their countdowns artificially prolonged.
    *   **Revival Grace Period**: Manually moving an application from Ghosted back to an active stage (e.g. Applied or Screening) immediately refreshes `lastManualUpdate`, granting a full fresh 30-day evaluation window.
    *   **Kanban Board Clarity**: Updated Kanban column information tooltip to clearly explain the 30-day manual update rule to users.

*   **Studio Layout & Header Standardization**:
    *   **Unified Studio Navigation Header**: Standardized spacing (`px-4 sm:px-6 py-4`), background, and border metrics across **Interview Prep Studio**, **Resume Tailoring Studio**, and **Cover Letter Studio**.
    *   **Cohesive Action System**: Normalized button hierarchies across all studios with uniform pill radii (`rounded-full shadow-2xs`), consistent icon styling, and unified close interactions.
    *   **Evaluation History Streamlining**: Removed the redundant "New Evaluation" button from the Evaluation History header bar, keeping the search filter and evaluation counter cleanly focused and uncluttered.

*   **PDF Export Engine & Print Preview Overhaul**:
    *   **Native Direct Print Flow**: Upgraded `triggerDirectPdfExport` to immediately invoke the browser's native print preview dialog without opening orphan browser tabs, equipped with automated post-print teardown (`window.onafterprint = () => window.close()`).
    *   **ContentEditable Ghost Line Elimination**: Integrated the `sanitizePrintHtml` sanitization pipeline to strip empty headings (`<h2><br></h2>`, `<h1></h1>`), ghost blockquotes, and empty list elements generated when users clear starter text in the rich editor.
    *   **CSS Print Isolation**: Added strict `:empty` print rules (`.content h1:empty, .content h2:empty { display: none !important; border: none !important; }`), ensuring exported PDF documents render with clean, professional typography and zero visual line artifacts.

*   **Arbetsförmedlingen Platsbanken (JobTech Dev) Open API Ingestion**:
    *   **Live Swedish Labor Market & Public Enterprise Feeds**: Integrated direct open data ingestion from Sweden's national public employment service (Arbetsförmedlingen) via the official JobTech Dev JobSearch API (`jobsearch.api.jobtechdev.se`) operating under a Creative Commons Zero (CC0) license with zero API keys or authentication required.
    *   **Unified Schema Alignment**: Automatically normalizes Swedish tech and business postings into the Seekr `MarketJob` schema (`AggregatedJob`), extracting verified employer details, org numbers, city and region coordinates, salary descriptions, and direct portal links.
    *   **Dual Industry & Academic Track Routing**: Intelligently routes engineering, software, and IT posts into the **Industry Seekr** market feed, while automatically categorizing Swedish university research, postdoctoral, and faculty positions (Uppsala Universitet, Lunds Universitet, KTH, Karolinska Institutet, Göteborgs Universitet, Chalmers) into the **Academic Seekr** market feed.
    *   **Dedicated On-Demand Endpoint**: Added `/api/arbetsformedlingen-jobs` supporting live query parameters (`q`, `municipality`, `limit`, `remote`) for real-time Swedish job search.

*   **Interactive Sankey Chart to Applications List View Navigation**:
    *   **Direct Category Drilldown**: Clicking on any category in the Sankey diagram (Applied, Screening, Technical, Final, Offer, Ghosted, Rejected, or connecting flow links) automatically navigates to **My Applications**.
    *   **Automated List View & Tab Activation**: Switches the layout to **List View** and instantly activates the corresponding category tab (**Active Progress** for active stages, **Closed** for Ghosted/Rejected, and **Wishlist** for Wishlist).
    *   **Granular Status Filtering with 1-Click Clear**: Automatically filters the applications table to display only entries matching the clicked status, accompanied by an inline status badge (e.g., `Status: Applied ✕`) for effortless clearing back to all records in that tab.
    *   **Scope & Cleanliness Enforcement**: Kept the aggregate "Total Applications" (or "Total Submissions") node informational and non-clickable with a default cursor, and maintained a clean, minimal hover tooltip.

---

## What's New in Version 4.1.0

Version `4.1.0` introduces a guided **New User 3-Step Onboarding Experience**, dedicated **Role Preferences in Settings**, independent multi-track role persistence, and automated alignment between selected candidate roles and default Job Market algorithmic feeds.

### Major Highlights

*   **Universal Multi-Board & Direct ATS Aggregation Engine ($0 Cost)**:
    *   **Top 500 Enterprise & Tech Ingestion**: Direct integration with open, zero-cost public ATS JSON endpoints across Greenhouse, Ashby, and Lever (including Stripe, OpenAI, Anthropic, Databricks, Airbnb, Figma, Cloudflare, Pinterest, Discord, GitLab, Coinbase, MongoDB, Elastic, Reddit, Datadog, Scale AI, Linear, Perplexity, Notion, Ramp, PostHog, Spotify, and Palantir).
    *   **Dedicated Academic Seekr Feeds & QS World Rankings Directory**: Ingests authenticated research, faculty, and postdoctoral positions across the official **QS World University Rankings Top 50** global institutions (including MIT, Imperial College London, Oxford, Harvard, Cambridge, Stanford, ETH Zurich, NUS, UCL, Caltech, Penn, UC Berkeley, Melbourne, Peking University, NTU, Cornell, HKU, Sydney, UNSW, Tsinghua, Chicago, Princeton, Yale, PSL Paris, Toronto, EPFL, Edinburgh, TUM, McGill, ANU, Seoul National, Tokyo, Johns Hopkins, Manchester, Columbia, CUHK, Monash, UBC, Fudan, Kyoto, NYU, KCL, LSE, KAIST, UCLA, CMU, TU Delft, Northwestern, Bristol, and Shanghai Jiao Tong) linked directly to their authentic institutional career and recruitment portals, combined with live academic feeds via Adzuna and Reed.
    *   **Strict Schema Alignment**: All ingested postings strictly pass through a unified normalizer and location parser to match the existing `MarketJob` schema without altering a single frontend component, ensuring instant compatibility with search, category filtering, date ranges, and CV Matched Up scoring.

*   **New User 3-Step Guided Onboarding Experience**:
    *   **Step 1: Select Seekr**: Interactive track selection between **Industry Seekr** and **Academic Seekr** cards with direct primary blue highlighting.
    *   **Step 2: Target Role**: Dynamic role selection displaying roles matching the chosen sector, organized by clear category groups with single-selection radio buttons and an **All Roles (Default)** option.
    *   **Step 3: Upload CV**: Encourages uploading a PDF CV for automated Matched Up rankings and AI intelligence. Starts completely blank and clean from scratch, ensuring zero mock or personal data leaks.
    *   **Flexible Navigation**: Every step supports **Back**, **Next**, **Skip**, and **Close (X)**, with a celebratory toast notification upon completing via **Done**.
    *   **Strict First-Time Login Gating**: Appears strictly once for genuine new registrations and new guest sessions. Safely skipped for established accounts, returning users, and accounts with existing data or applications.

*   **Role Preference Management in Settings**:
    *   **Direct Role Configuration**: Configured directly beneath the Tracking System section in Settings.
    *   **Dynamic Sector Matching**: Strictly displays only the career roles relevant to the active system (Industry or Academic).
    *   **Job Market Algorithm Synchronization**: When a role is selected, the Job Market feed automatically defaults to filtered listings matching that specific role; clearing to "All Roles" reverts to the full chronological feed.

*   **Independent Track Role Persistence**:
    *   Switching between Industry Seekr and Academic Seekr in the sidebar navigation preserves each track's pre-selected role preferences independently without accidental resets or overwriting.

---

## What's New in Version 4.0.0

Version `4.0.0` introduces dedicated standalone left-panel access for Company 360 Intelligence and Tailored Application Studios, alongside a suite of Advanced Rich Document Studio editing tools featuring interactive link management, bullet list formatting, and multi-page persistence, plus the new Job Market "Matched Up" intelligent ranking engine.

### Major Highlights

*   **Company 360 Intelligence Studio**:
    *   **Direct Workspace Access**: Accessible directly from the collapsible left navigation panel for comprehensive enterprise and startup research.
    *   **Holistic Teardowns**: Generates strategic company teardowns, core product loop analysis, SWOT matrices, AI positioning assessments, and tailored interview pitch talking points on demand.
    *   **Stand-Alone Exploration**: Research any global target company independently without requiring an active application entry.

*   **Tailored Application Studios**:
    *   **Direct Navigation Access**: Instant entry to **Cover Letter Studio**, **Interview Prep Studio**, and **Resume Tailoring Studio** directly from the primary left sidebar.
    *   **Versatile Ad-Hoc Generation**: Craft tailored cover letters, targeted STAR-method question frameworks, and ATS-optimized resume sections on demand for any opportunity without needing to bind to an existing job application entry first.

*   **Job Market "Matched Up" Intelligent Ranking & Recommendations**:
    *   **Automated Relevance Ordering**: Compares the user's uploaded CV against live market listings, automatically sorting and ranking roles from most to least relevant.
    *   **Tailored Opportunity Suggestions**: Highlights customized matching job suggestions based on skill alignment, domain qualifications, and experience level.

*   **Advanced Rich Document Studio Tools**:
    *   **WYSIWYG Editing Suite**: Full-featured formatting toolbar equipped with Bold, Italic, Underline, Strikethrough, Headings (H1/H2), Blockquotes, Text Color picker, Highlighter, and dedicated **Bullet Point List Formatting** (`List`) with active selection state tracking.
    *   **Interactive Link Navigation & Re-Click Removal**:
        *   *Click-to-Open*: Direct single-click navigation for validated links to open in a secure external tab (`target="_blank" rel="noopener noreferrer"`).
        *   *Re-Click to Unlink*: Seamlessly toggle off link styling and attributes by clicking the link tool on any active linked selection, instantly converting text back to standard body formatting.
    *   **Multi-Page Canvas & Print Engine**: Multi-page document canvas with automatic page overflow pagination, live word counter, one-click copy, print-to-PDF formatting, and continuous local and cloud document persistence.

*   **Dual Tracking Framework (Industry & Academic Systems)**:
    *   Switch between **Industry Seekr** and **Academic Seekr** workflows with dedicated pipeline stages (e.g., Screening, Job Talks, Campus Visits, Committee Reviews, Grant proposals).

*   **Enhanced Document & Media Attachment Engine**:
    *   **Client-Side Canvas Compression**: High-res images are automatically resized and compressed client-side (~40KB–90KB) to ensure lightning-fast Firestore operations and stay well within cloud document quotas.
    *   **Instant Eye Preview & Lightbox**: Interactive preview button with full-screen lightbox modal for viewing images and document attachments.
    *   **Multi-Format File Support**: Native handling for PDF, DOC, DOCX, XLS, XLSX, CSV, and image files.

*   **Global Job Market Explorer**:
    *   Live aggregated listings across continents and countries with remote filters and one-click pipeline import.

*   **Interactive Sankey Pipeline & Analytics**:
    *   Visual flow tracking from initial application to offer or rejection with conversion funnel analytics.

---

## Tech Stack

### **Frontend**
*   **Framework**: [React 19](https://react.dev/) + [TypeScript 5.8](https://www.typescriptlang.org/)
*   **Build Tooling**: [Vite 6](https://vitejs.dev/) with native ES module compilation
*   **Styling & UI**: [Tailwind CSS v4](https://tailwindcss.com/), Radix UI Primitives, Lucide Icons
*   **Animations**: [Motion](https://motion.dev/) (Framer Motion v13)
*   **Visualizations**: [Recharts 3](https://recharts.org/), [Apache ECharts 6](https://echarts.apache.org/), D3 Sankey Diagrams
*   **Client-Side Document Parsing**: `pdfjs-dist` (Zero-server PDF extraction for privacy and speed), `xlsx`, `papaparse`

### **Backend & APIs**
*   **Server Runtime**: [Node.js](https://nodejs.org/) with [Express](https://express.js.org/) + `tsx` / `esbuild`
*   **AI Engine**: [@google/genai](https://www.npmjs.com/package/@google/genai) (Google Gemini 2.5 Flash / 2.0 Flash) with universal OpenAI-compatible fallback adapters
*   **Web Scraping & Extraction**: `jsdom`, `rss-parser`

### **Database & Authentication**
*   **Database**: [Google Cloud Firestore](https://firebase.google.com/docs/firestore) with custom deep sanitization
*   **Authentication**: [Firebase Authentication](https://firebase.google.com/docs/auth) (Google OAuth & Anonymous Guest Login)

---

## Core Features & Modules

```
├── Pipeline & Overview (Sankey Flow Chart & Activity Funnel)
├── Global Job Market (Job Market Feed, Jobs for You & Job Alert Automation)
├── Applications Manager (Kanban Board & Data Table ListView)
├── Deep Analytics (Global Map, Progress Summary & Status Distribution)
├── AI Career Studios
│   ├── CV Match & Evaluator (Score Overview, Keyword Highlighting & History)
│   ├── Company 360 Intelligence Studio (Teardowns, SWOT & Interview Pitch)
│   ├── Cover Letter Studio (Custom AI Generation)
│   ├── Interview Prep Studio (STAR Guides & Custom Q&A)
│   ├── Resume Tailoring Studio (Section-by-Section ATS Alignment)
│   └── Personal Story Studio (Narrative & Pitch Builder)
├── Smart Document Attachment System (Client-Side Compression & Lightbox)
└── Settings & System Customization (Industry vs. Academic Tracking)
```

### 1. The Intelligent Pipeline
*   **One-Click Job Extraction**: Paste raw job text, LinkedIn/Indeed URLs, or job descriptions to auto-extract company, role, location, salary, and notes.
*   **Interactive Kanban & List Views**: Drag-and-drop workflow with customizable stages, filters, search, and bulk export.
*   **Interview Reminders**: Configurable reminders with calendar integration for upcoming rounds.

### 2. AI Evaluator & Studios
*   **CV vs. Job Alignment**: Instant scoring across skills, experience, and educational requirements.
*   **Actionable Gap Identification**: Pinpoints missing keywords and suggested bullet-point improvements.
*   **Evaluation History**: Revisit previous evaluation reports and track resume revisions over time.

### 3. Attachments & Asset Management
*   **Smart Canvas Compression**: In-browser client-side compression prevents multi-megabyte payloads from exceeding Firestore document boundaries.
*   **Dedicated Eye Preview**: Preview attached mockups, offer letters, resumes, or interview assignments in an integrated lightbox modal.

---

## Getting Started

### Prerequisites
*   **Node.js**: v18.0.0 or higher
*   **npm** / **yarn** / **pnpm** / **bun**

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/PatrickJan88/Seekr.git
   cd Seekr
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the root directory (refer to `.env.example`):
   ```env
   # Google Gemini API
   GEMINI_API_KEY=your_gemini_api_key_here

   # Firebase Client Config (Exposed to browser)
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

4. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the application.

5. **Build for Production:**
   ```bash
   npm run build
   npm start
   ```

---

## Version History & Changelog

### **v4.5.0** — *Current Release*
*   Added **Jobs for You & Job Alert Automation** with a 5-step configuration modal (**Target Role** with **Visa Sponsorship** toggle, multi-select **Locations**, **Date Posted**, optional **CV Upload**, and recurring **Schedule**), **Back / Next / Done** navigation, and AI-tailored opportunity cards via `/api/market-tailor`.
*   Implemented **Visa Sponsorship Screening** to filter out roles requiring EU/EEA or local citizenship, requiring existing work authorization without sponsorship, or ruling out visa sponsorship/work-permit support.
*   Aligned **Job Market** and **Jobs for You** tabs into a unified responsive top toolbar matching **My Applications**, hid CV match percentages when no CV is uploaded, and added shareable opportunity/results links.
*   Refined **AI Evaluator** layout by placing **Score Overview** and **Resume Scoring & Keyword Highlighting** directly beneath the position card, restoring the 3-column Studio cards below, and equalizing **Matched in Resume** / **Missing Keywords** panel heights.
*   Added **Personal Story Studio** and **Command Search** for fast workspace navigation and pitch crafting.
*   Redesigned **Collapsed Floating Bottom Dock** with 1-click direct entry icons (**Overview**, **AI Evaluator**, **Company 360**), renamed **Tracker** drawer group, hover-revealed numbered sub-tab deep-links (`1, 2, 3`), and left-aligned cobalt active dot indicators.
*   Rebuilt **Settings Page** into compact, centered standalone cards (`max-w-3xl`) with radio-card **Tracking System** selection, clean icon-free selectors, flush left/right footer alignment, and streamlined account/resume/support sections.
*   Enabled **Interview Preparation Automation** by default for all saved tailored resumes without manual settings toggles.
*   Separated **Analytics** into standalone sibling cards for **Global Application Map**, **Active Progress Summary**, and **Current Status** matching Seekr's card system.
*   Upgraded **Job Market Location Dropdown** with the **All Locations** default option and expanded viewport height displaying all continents including Oceania immediately.
*   Integrated **CWUR World University Rankings** dataset and `/api/cwur-universities` endpoint alongside QS World Rankings for **Academic Seekr** search autocomplete and rank badges.

### **v4.2.0**
*   Integrated **Arbetsförmedlingen Platsbanken (JobTech Dev) Open API Ingestion** ($0 cost, CC0 license) into Job Market feeds with automated schema normalization across Swedish tech enterprises and top university research postings (Uppsala, Lund, KTH, Karolinska).
*   Added dedicated **`/api/arbetsformedlingen-jobs` Proxy Endpoint** for live on-demand query execution with municipality and remote filters.
*   Implemented **Dynamic 30-Day Auto-Ghosting Pipeline** with adaptive manual update recalculation (`lastManualUpdate`), active upcoming interview shielding, and automated background task isolation.
*   Updated **Kanban Board Ghosted Tooltip** to clearly explain the 30-day manual update rule.
*   Added **Interactive Sankey Chart Category Drilldown** enabling 1-click navigation directly into **My Applications** List View filtered by the clicked status with automatic tab switching (Active Progress, Closed, Wishlist).
*   Added **Inline Status Filter Badge with 1-Click Dismissal** in List View when drilling down from pipeline diagrams.
*   Enforced **Scope & Tooltip Cleanliness** on Sankey charts by keeping Total Applications non-clickable and maintaining a clean hover tooltip.
*   Standardized **Studio Header Layouts & Typography** across Interview Prep Studio, Resume Tailoring Studio, and Cover Letter Studio.
*   Streamlined **Evaluation History Header** by removing the redundant "New Evaluation" button to keep the search bar and counter cleanly focused.
*   Upgraded **PDF Export Engine** with seamless native print preview dialog invocation and automated temporary window cleanup.
*   Implemented **`sanitizePrintHtml` and CSS `:empty` Print Isolation** eliminating contentEditable artifact lines in PDF exports.

### **v4.1.0**
*   Added **New User 3-Step Guided Onboarding Experience** with animated stepper progress line, track selection (Industry Seekr vs. Academic Seekr), single-selection role preferences grouped by parent categories, and blank CV upload dropzone.
*   Implemented **Strict First-Time Login Gating** ensuring the onboarding pop-up only displays once for brand new user signups and fresh guest sessions, and automatically stays hidden for established users with existing data or applications.
*   Added **Role Preference Selection in Settings** positioned immediately after the Tracking System, strictly matched to Industry and Academic role classifications.
*   Integrated **Job Market Feed Role Algorithm Synchronization** defaulting live job listings to the user's selected role with full keyword matching.
*   Added **Independent Track Role Isolation & Persistence** preserving separate Industry and Academic role selections across view transitions.

### **v4.0.0**
*   Added **Job Market "Matched Up" Intelligent Ranking & Recommendations**, automatically sorting live market listings from most to least relevant and delivering tailored role matches for uploaded candidate CVs.
*   Added **Left-Panel Access for Company 360 Studio** for on-demand company intelligence, business loop teardowns, SWOT analysis, and interview alignment.
*   Added **Left-Panel Access for Tailored Application Studios** (Cover Letter, Interview Prep, Resume Tailoring) for standalone, ad-hoc career generation without pre-existing application constraints.
*   Added **Advanced Rich Document Studio Tools** with WYSIWYG text styling, **Bullet Point List Formatting** (`List`), color palettes, highlight tools, and **Multi-Page Auto-Pagination & Persistence**.
*   Added **Interactive Link Navigation & Re-Click Unlink** (open links in new tab, re-click to remove link styling).

### **v3.0.0**
*   Added **Company 360 Studio** for deep strategic company analysis and interview preparation.
*   Added **Dual Tracking Systems** (Industry vs. Academic Seekr pipelines).
*   Introduced **AI Cover Letter Studio**, **Interview Prep Studio**, and **Resume Tailor Studio**.
*   Built **Client-Side Canvas Compression** for image attachments with zero storage lag.
*   Added **Interactive Eye Preview Lightbox** for visual file inspection.
*   Redesigned **Links & Notes** layout with clean typographic hierarchy and full-width actions.
*   Upgraded to **React 19** and **Tailwind CSS v4**.
*   Hardened Firestore serialization layer with deep map sanitization.

### **v2.0.0**
*   Integrated Google Gemini 2.0 Flash SDK on backend API endpoints.
*   Introduced Sankey Pipeline flow diagram and geographic application mapping.
*   Added PDF client-side parsing via `pdfjs-dist` for zero-server resume extraction.
*   Implemented Firebase Firestore real-time cloud data synchronization.

### **v1.0.0**
*   Initial release of Seekr job tracker with Kanban board and Google Authentication.

---

## Security & Privacy

*   **Zero-Leak PDF Extraction**: All resume text parsing runs entirely client-side inside Web Workers using `pdfjs-dist`. Raw PDF files never leave your browser unless explicitly saved as an attachment.
*   **Server-Side AI Proxies**: API keys (`GEMINI_API_KEY`) remain strictly on the backend and are never exposed to browser clients.
*   **Granular Firestore Security Rules**: Ensures users can only query, write, and mutate their own personal records.

---

## License

This project is licensed under the [MIT License](LICENSE).

Seekr is an open-sourced research project and is free for everyone to use, study, enhance, and build upon in order to improve the career exploration experience and contribute to the community.

---

## Author & Acknowledgments

*   **Creator**: [POFEI (Ran Pofei)](https://pofeiportfolio.vercel.app/)
*   **LinkedIn**: [@pofei-r-79586395](https://www.linkedin.com/in/pofei-r-79586395)
*   **GitHub**: [@PatrickJan88](https://github.com/PatrickJan88)

---

<div align="center">
  <sub>Seekr is an AI-assisted open-source portfolio project designed for career enhancement and research purposes.</sub>
</div>
