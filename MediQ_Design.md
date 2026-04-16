# MediQ — AI-Based Doctor–Patient Platform
## Design & Product Specification Document

---

## 1. Product Overview

**MediQ** is an AI-powered healthcare marketplace that works like Foodpanda — but for doctors. Patients find, compare, and instantly book verified doctors. An embedded AI agent guides the entire experience from symptom to specialist.

**Tagline:** *Find the Right Doctor, Instantly.*

---

## 2. Design Philosophy

| Principle | Description |
|-----------|-------------|
| **Trust First** | Healthcare requires confidence. Clean, clinical aesthetic with warm accents |
| **Speed** | Booking in under 3 minutes — like ordering food |
| **AI-Augmented** | AI guides every step without replacing human doctors |
| **Mobile-First** | 80%+ of users are on mobile in Pakistan |
| **Accessible** | Clear typography, high contrast, large tap targets |

---

## 3. Visual Design System

### 3.1 Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `--teal` | `#0D9B78` | Primary brand, CTAs, links |
| `--teal-light` | `#E0F5EE` | Backgrounds, hover states |
| `--teal-dark` | `#085041` | Hover on primary buttons |
| `--coral` | `#E85D3A` | Accent, alerts, logo dot |
| `--coral-light` | `#FFF0EB` | Soft alert backgrounds |
| `--navy` | `#0F1F3D` | Dark sections, AI panel bg |
| `--navy-mid` | `#1E3560` | Gradient partner |
| `--slate` | `#6B7FA3` | Secondary text, labels |
| `--slate-light` | `#F4F6FB` | Page background |
| `--danger` | `#EF4444` | Emergency alerts |
| `--warn` | `#F59E0B` | Ratings, caution tags |
| `--success` | `#10B981` | Available now, confirmations |

### 3.2 Typography

| Role | Font | Weight | Size |
|------|------|--------|------|
| Logo & Display | Sora | 700 | 22–56px |
| Section Headings | Sora | 700 | 18–28px |
| UI Labels | Sora | 600 | 13–16px |
| Body Text | DM Sans | 400 | 14–16px |
| Muted / Secondary | DM Sans | 300 | 12–13px |

### 3.3 Spacing & Radii

- Base unit: `8px`
- Border radius small: `10px` (inputs, tags)
- Border radius default: `16px` (cards, modals)
- Border radius pill: `100px` (chips, availability badges)
- Card padding: `1.5rem`
- Section padding: `2.5rem 2rem`

### 3.4 Shadows

```css
--shadow: 0 4px 24px rgba(15, 31, 61, 0.08);
--shadow-hover: 0 8px 32px rgba(15, 31, 61, 0.14);
```

---

## 4. Information Architecture

```
MediQ
├── Home / Find Doctors
│   ├── Hero section
│   ├── Search bar (name, symptom, specialty, city)
│   ├── AI Symptom Widget
│   ├── Specialty Filter Pills
│   └── Doctor Cards Grid
│       └── → Booking Modal
├── AI Agent (Chat)
│   ├── Symptom checker
│   ├── Doctor recommendation
│   ├── Emergency detection
│   └── Quick prompts
├── Rx Explainer
│   ├── Upload prescription
│   └── AI explanation output
├── Doctor Profile (full page)
│   ├── Bio, specialization
│   ├── Availability calendar
│   ├── Reviews
│   └── Book CTA
└── Dashboard (post-auth)
    ├── Patient: Appointments, history
    └── Doctor: Queue, patients, availability
```

---

## 5. Key Screens & Components

### 5.1 Hero Section
- Dark navy gradient background
- Animated subtle radial orbs (teal + coral)
- Headline: large Sora bold, teal accent on keyword
- 2 CTAs: Primary (Try AI Agent) + Outline (Browse Doctors)
- Stats bar: 4 key numbers (doctors, satisfaction, booking time, 24/7)

### 5.2 Search Bar
- Sticky below hero
- Text input: symptom/name/specialty
- City dropdown filter
- Search button (teal)
- Responsive: stacks on mobile

### 5.3 AI Recommendation Panel
- Dark navy card (stands out from white page)
- Robot emoji icon in teal gradient avatar
- Quick-action chips (symptom shortcuts)
- Leads to AI Chat page

### 5.4 Doctor Card
```
┌─────────────────────────────────┐
│ [AI Pick badge] (if featured)   │
│                                 │
│ [Avatar]  Dr. Name              │
│           Specialty · City      │
│                                 │
│ ★ 4.9 (312)  Exp: 12yrs  Fee   │
│                                 │
│ 🟢 Available Now                │
│                                 │
│ [    Book Appointment     ]     │
└─────────────────────────────────┘
```

**States:** Default → Hover (teal border, lift shadow) → Featured (AI Pick badge)

### 5.5 Booking Modal
- Doctor summary header
- Date picker
- Time slot grid (6 slots, selectable)
- Consultation type selector (Video / In-person / Chat)
- Reason for visit input
- Cancel + Confirm actions
- Success state: animated confirmation

### 5.6 AI Chat Interface
- Header: AI avatar, name, status indicator
- Messages: user (right, teal bubble) / AI (left, white bubble)
- Emergency messages: red alert card with bold warning
- Typing indicator: animated 3-dot bounce
- Quick prompt chips below input
- Disclaimer bar (yellow background)

### 5.7 Prescription Explainer
- Dashed upload zone (click to upload)
- Results card: per-medicine breakdown
  - Medicine name (bold)
  - Purpose, Dosage, Duration, Instructions
  - Side effect badges (amber pills)

---

## 6. AI Agent Features

### 6.1 Symptom Checker
**Input:** Free text ("I have headache and fever")
**Output:**
- Possible causes (ranked by likelihood)
- Recommended specialist type
- Immediate home care tips
- CTA to book recommended doctor

### 6.2 Emergency Detection
**Trigger keywords:** chest pain, difficulty breathing, stroke, unconscious, severe bleeding
**Response:**
- Immediate full-screen alert style
- Emergency services number (1122 Pakistan)
- Nearest hospital guidance
- No booking CTA — always emergency redirect

### 6.3 Smart Doctor Recommendation
After symptom analysis → suggests filtered doctor list based on:
- Matched specialty
- User's city
- Rating (highest first)
- Availability (now > later)

### 6.4 Prescription Explainer (AI)
**Input:** PDF or image upload
**Output per medicine:**
- Trade name + generic name
- Purpose / therapeutic category
- Dosage schedule
- Food/drug interactions
- Common side effects (badge format)
- Warnings

### 6.5 AI Disclaimers (Required)
All AI features must display:
> "MediQ AI is not a substitute for professional medical advice. Always consult a licensed physician for diagnosis and treatment."

---

## 7. User Flows

### Patient Flow
```
Land on Home
  → See AI Panel or Browse
  → Click "Try AI Agent"
    → Type symptoms
    → AI responds + recommends specialist
    → Click "View Doctors"
  → Browse filtered doctor cards
  → Click "Book Appointment"
    → Modal: Select date + time + type
    → Confirm → Success screen
    → Receive confirmation (SMS/email)
```

### Doctor Flow
```
Sign Up → Create Profile
  → Add specialty, bio, photo
  → Set weekly availability
  → Go Live
  ← Receive booking notifications
  → Accept / Reject / Reschedule
  → Start consultation (video/chat)
  → Add notes / prescription
  → Mark complete
```

---

## 8. Tech Stack

### Frontend
```
Framework:     React (Vite)
Styling:       Tailwind CSS + CSS Variables
Fonts:         Google Fonts (Sora + DM Sans)
Icons:         Lucide React
Animation:     Framer Motion
State:         Zustand
Routing:       React Router v6
```

### Backend
```
Runtime:       Node.js
Framework:     Express.js
Auth:          JWT + Refresh Tokens
ORM:           Prisma
Validation:    Zod
Email:         Resend / SendGrid
SMS:           Twilio
```

### Database
```
Primary:       PostgreSQL (via Supabase)
File Storage:  Supabase Storage (prescriptions)
Cache:         Redis (session, rate limiting)
```

### AI & ML
```
LLM:           OpenAI GPT-4o (symptom checker, Rx explainer)
Embeddings:    text-embedding-3-small (doctor matching)
Vector DB:     Pinecone (semantic search)
```

### Infrastructure
```
Hosting:       Vercel (frontend) + Railway (backend)
CDN:           Cloudflare
Monitoring:    Sentry + PostHog
```

---

## 9. API Endpoints (Draft)

### Doctors
```
GET    /api/doctors              - List with filters
GET    /api/doctors/:id          - Doctor profile
GET    /api/doctors/:id/slots    - Available time slots
POST   /api/doctors/register     - Create doctor profile
PUT    /api/doctors/:id          - Update profile
```

### Appointments
```
POST   /api/appointments         - Create booking
GET    /api/appointments/:id     - Appointment details
PUT    /api/appointments/:id     - Update (accept/reject)
DELETE /api/appointments/:id     - Cancel
GET    /api/patients/:id/appointments - Patient history
```

### AI Agent
```
POST   /api/ai/symptom-check     - Analyze symptoms
POST   /api/ai/recommend         - Get doctor recommendations
POST   /api/ai/rx-explain        - Explain prescription
POST   /api/ai/chat              - General AI chat
```

### Auth
```
POST   /api/auth/register        - Sign up
POST   /api/auth/login           - Sign in
POST   /api/auth/refresh         - Refresh token
POST   /api/auth/logout          - Sign out
```

---

## 10. AI Prompt Design

### Symptom Checker System Prompt
```
You are MediQ's medical triage assistant. You help patients identify 
possible causes of their symptoms and recommend the appropriate specialist.

Rules:
- Always recommend seeking professional medical advice
- If symptoms suggest emergency (chest pain, breathing difficulty, 
  stroke, unconsciousness, severe bleeding), IMMEDIATELY flag as 
  EMERGENCY and instruct to call emergency services
- Provide 2-3 possible causes in plain language
- Recommend ONE specialist type
- Give 1-2 immediate home care tips
- Be warm, empathetic, and clear
- Never diagnose definitively
- Always end with disclaimer

Response format: JSON
{
  "isEmergency": boolean,
  "possibleCauses": string[],
  "recommendedSpecialist": string,
  "immediateAdvice": string[],
  "followUpQuestion": string
}
```

### Rx Explainer System Prompt
```
You are a pharmacist assistant. Given a prescription or medicine name, 
explain it clearly for a patient with no medical background.

For each medicine provide:
- Common name and purpose
- How and when to take it
- Important warnings or interactions
- Common side effects
- What to avoid while taking it

Use simple, friendly language. Never suggest stopping prescribed medicine.
Always advise following doctor's specific instructions.
```

---

## 11. Mobile Design Notes

- Minimum tap target: 44x44px
- Bottom navigation bar on mobile (Home / AI / Rx / Profile)
- Doctor cards: single column on mobile
- Modal: full-screen bottom sheet on mobile
- Chat input: fixed to bottom, keyboard-aware
- Hero stats: 2x2 grid on mobile

---

## 12. Future Roadmap

| Phase | Feature | Priority |
|-------|---------|----------|
| v1.0 | Doctor search, booking, AI chat | MVP |
| v1.1 | Video consultation integration | High |
| v1.2 | Prescription upload + AI explainer | High |
| v2.0 | Doctor dashboard + patient management | High |
| v2.1 | Medicine reminders + push notifications | Medium |
| v2.2 | Health history tracking | Medium |
| v3.0 | AI voice assistant | Low |
| v3.1 | Insurance integration | Low |
| v3.2 | Lab test booking | Low |

---

## 13. Compliance & Safety

- **Data Privacy:** HIPAA-inspired data handling (encrypted at rest + transit)
- **AI Disclaimer:** Mandatory on all AI-generated health content
- **Doctor Verification:** PMC (Pakistan Medical Commission) license verification required
- **Emergency Protocol:** Auto-escalate to emergency services for critical symptoms
- **Prescription Storage:** Encrypted, patient-controlled, deletable

---

*MediQ Design Document v1.0 — Prepared for Development*
