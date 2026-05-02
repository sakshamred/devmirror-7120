# devmirror — Design System

## Typography
- **Display/Headings**: JetBrains Mono — monospace, technical, hacker aesthetic
- **Body**: Geist Sans — clean, modern, readable
- **Hierarchy**: Large bold headings (clamp), medium subheads, small body text
- **Line height**: 1.2 headings, 1.6 body

## Colors
- `--bg: #0A0A0A` — near-black background
- `--card: #111111` — card surfaces
- `--card-elevated: #161616` — elevated cards
- `--border: #222222` — subtle borders
- `--border-accent: #333333` — stronger borders
- `--text: #FAFAFA` — primary text
- `--muted: #888888` — secondary text
- `--accent: #7C3AED` — purple accent (primary CTA, highlights)
- `--accent-glow: rgba(124, 58, 237, 0.15)` — purple glow for emphasis
- `--danger: #EF4444` — red for danger indicators
- `--warning: #F59E0B` — amber for medium risk
- `--success: #10B981` — green for good scores

## Layout
- Max width: 720px for result content (editorial feel)
- Generous vertical spacing between sections
- Asymmetric margins on insights for visual tension
- Full-bleed hero on landing

## Backgrounds
- Subtle noise texture overlay on hero
- Radial gradient behind archetype card (purple glow)
- Grid pattern on landing (very faint)

## Motion
- Page load: staggered fade-up reveals (50ms delay between elements)
- Score bars: animate from 0 to value on mount
- Typing effect on brutal summary
- No hover micro-interactions — keep it still and intense

## Anti-patterns (avoid)
- Rounded card grids
- Predictable layouts
- Over-decoration
- Generic fonts (Inter, Roboto)
