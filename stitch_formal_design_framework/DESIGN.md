# Design System Strategy: The Empathetic Luminary

## 1. Overview & Creative North Star
The North Star for this design system is **"The Empathetic Luminary."** 

In the clinical space, digital products often feel cold and sterile (Pure White/Grey) or overly tech-focused (Cyber Blue). This system rejects those tropes. We are creating a high-end, editorial experience that feels like a premium private clinic—authoritative yet deeply human. 

By leveraging **Intentional Asymmetry** and **Tonal Depth**, we move away from the "standard dashboard" look. We use a "Navy-First" dark mode strategy to create a sense of calm and privacy, punctuated by Teal for clinical precision and Coral for human warmth. The layout isn't just a grid; it’s a series of layered planes that guide the eye through complex medical data with ease and sophistication.

---

## 2. Colors: Tonal Architecture
We define space through light and color, not lines.

### Palette Highlights
*   **Primary (Teal - #66dbb4):** Our "Clinical Precision" color. Use for progress, health indicators, and primary actions.
*   **Secondary (Coral - #ffb4a2):** Our "Human Pulse" color. Use sparingly for accents, critical alerts, or callouts that require emotional resonance.
*   **Neutral (Navy - #021230):** The foundation. It provides a sanctuary-like atmosphere that reduces eye strain for both patients and doctors.

### The "No-Line" Rule
**Explicit Instruction:** Do not use 1px solid borders to section off content. 
Structure is achieved through **Background Shifts**. A `surface-container-high` card should sit on a `surface` background to define its boundary. If a visual break is needed, use a `surface-variant` color shift or an 8px-16px margin of empty space.

### The "Glass & Gradient" Rule
To elevate the UI beyond a flat template, use **Glassmorphism** for floating elements (like navigation bars or modals). 
*   **Formula:** `surface-container` @ 70% opacity + 20px Backdrop Blur.
*   **Signature Textures:** For Hero sections or large CTAs, use a subtle radial gradient: `primary` (#66dbb4) fading into `primary_container` (#20a380) at a 45-degree angle. This adds "soul" and depth.

---

## 3. Typography: Editorial Authority
We use a high-contrast scale to differentiate between "Data" and "Instruction."

*   **Display & Headlines (Plus Jakarta Sans):** Chosen for its modern, geometric clarity. Use `display-lg` (3.5rem) for high-impact welcome screens or health scores. Use `headline-md` (1.75rem) for section titles to command attention without shouting.
*   **Body & Titles (Manrope):** A highly legible sans-serif. Use `body-lg` (1rem) for patient notes and `title-sm` (1rem) for labels.
*   **Hierarchy Note:** Always pair a large `display` heading with a `body-md` description. The extreme size difference creates a premium, editorial feel that mimics high-end medical journals.

---

## 4. Elevation & Depth: The Layering Principle
We move away from the "shadow-everything" approach of the early 2010s.

*   **Tonal Layering:** Depth is achieved by "stacking" surface tiers.
    *   Base: `surface` (#021230)
    *   Sections: `surface_container_low` (#0a1b39)
    *   Interactive Cards: `surface_container_high` (#1a2948)
*   **Ambient Shadows:** When an element must "float" (e.g., a diagnostic modal), use an ultra-diffused shadow:
    *   `box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25);`
    *   The shadow color should never be pure black; it should be a deep tint of the background Navy.
*   **The "Ghost Border" Fallback:** If accessibility requires a border, use `outline_variant` (#3d4944) at **15% opacity**. It should be felt, not seen.

---

## 5. Components: Precision Primitives

### Buttons
*   **Primary:** Solid `primary` (#66dbb4) with `on_primary` (#003829) text. 10px radius. No shadow.
*   **Secondary:** Ghost style. `outline` border with `primary` text.
*   **The Signature Action:** For the "Book Appointment" or "Start AI Consultation," use the **Coral Accent** (`secondary`) to draw immediate, warm attention.

### Cards & Containers
*   **Radius:** 16px (`xl` or `1rem`).
*   **Spacing:** Use the 8px unit strictly. Internal card padding should be a minimum of 24px (`3 units`).
*   **Strict Rule:** No dividers. Separate patient history from vitals using a `surface_container_highest` background block or 32px of vertical whitespace.

### Input Fields
*   **Radius:** 10px (as requested).
*   **States:** Default state uses `surface_container_highest`. On focus, transition to a `primary` "Ghost Border" (2px, 30% opacity) and a subtle inner glow.

### Additional Signature Component: The "Health Glow"
For AI-driven insights, use a component with a `tertiary_container` background and a soft `tertiary` outer glow to signify that the AI is "thinking" or providing a live recommendation.

---

## 6. Do’s and Don'ts

### Do:
*   **Do** use asymmetrical layouts. Place a large headline on the left and a small data card offset to the right.
*   **Do** use "Breathing Room." If you think a section needs more space, double the padding.
*   **Do** use the `primary_fixed` teal for positive medical trends.

### Don’t:
*   **Don’t** use 100% opaque borders. They create "visual noise" that increases patient anxiety.
*   **Don’t** use standard "Drop Shadows." Use tonal shifts first, ambient blurs second.
*   **Don’t** use the Coral (`secondary`) for routine tasks. It is reserved for human connection and urgent notifications.
*   **Don’t** use a flat grid. Allow elements to overlap slightly (e.g., an image of a doctor overlapping a background container) to create 3D depth.

---

## 7. Tokens Reference Summary
*   **Base Spacing:** 8px
*   **Radius (Input):** 10px
*   **Radius (Card):** 16px
*   **Typography:** Sora (Headings), DM Sans (Body) — *Note: Implementation uses Plus Jakarta Sans/Manrope as the closest high-end equivalent for the specific token scale provided.*
*   **Main Background:** #021230 (Navy)