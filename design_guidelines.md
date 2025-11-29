# Kylo AI Website Builder & Automation Platform - Design Guidelines

## Design Approach

**Reference-Based Approach**: Drawing inspiration from leading productivity and automation platforms:
- **Linear**: Clean typography, sophisticated spacing, purposeful animations
- **Vercel**: Bold gradients, modern aesthetic, developer-focused clarity
- **Notion**: Intuitive hierarchies, flexible layouts, workspace feel

**Design Principles**:
- Sophistication through simplicity - AI power should feel effortless
- Confidence and professionalism - enterprise-grade trust
- Automation as magic - hide complexity, showcase results

---

## Typography

**Font Stack**: 
- Primary: Inter (via Google Fonts) - Interface text, body copy, UI elements
- Accent: Space Grotesk (via Google Fonts) - Headlines, hero sections, bold statements

**Hierarchy**:
- Hero Headlines: text-5xl md:text-6xl lg:text-7xl, font-bold, Space Grotesk
- Section Headers: text-3xl md:text-4xl, font-semibold, Space Grotesk
- Subheadings: text-xl md:text-2xl, font-medium, Inter
- Body: text-base md:text-lg, font-normal, Inter
- UI Elements: text-sm, font-medium, Inter
- Captions/Meta: text-xs, font-normal, Inter

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **4, 6, 8, 12, 16** for consistent rhythm
- Component padding: p-4 to p-8
- Section spacing: py-12 md:py-16 lg:py-24
- Element gaps: gap-4, gap-6, gap-8
- Container max-widths: max-w-7xl for full sections, max-w-4xl for content

**Grid Strategy**:
- Dashboard: Sidebar (w-64) + Main content area (flex-1)
- Feature showcases: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Project cards: grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
- Workflow builder: Two-column split (triggers/actions)

---

## Component Library

### Navigation
- **Top Navigation Bar**: Fixed header with logo, main nav links, user profile dropdown
- **Dashboard Sidebar**: Collapsible sidebar with icons and labels, active state indicators, nested navigation for projects
- **Breadcrumbs**: For deep navigation hierarchy in editor views

### Dashboard Components
- **Project Cards**: Elevated cards with thumbnail preview, project name, status badge, last edited timestamp, quick actions menu
- **Stats Dashboard**: 4-column grid showing key metrics (websites built, content generated, automations running, time saved)
- **Activity Feed**: Timeline-style list showing recent AI generations, deployments, workflow triggers
- **Quick Actions Panel**: Prominent CTAs for "New Website", "Generate Content", "Create Automation"

### AI Generation Interface
- **Template Selector**: Large cards with preview images, template name, use case description
- **Brand Kit Builder**: Multi-step form with AI-generated previews updating in real-time
- **Content Generator**: Split view - input form on left, AI output preview on right
- **Website Editor**: Canvas-based preview with floating toolbar and properties panel

### Automation Workflows
- **Workflow Cards**: Visual representation showing trigger → actions flow
- **Workflow Builder**: Node-based interface with drag connections between trigger and action blocks
- **Schedule Picker**: Calendar UI for time-based triggers
- **Action Configurator**: Modal/panel with form inputs specific to each action type

### Forms & Inputs
- **Text Inputs**: Rounded borders (rounded-lg), generous padding (px-4 py-3), clear focus states
- **Textareas**: Same styling, min-h-32 for descriptions
- **Select Dropdowns**: Custom-styled with Heroicons chevron-down
- **Toggle Switches**: Modern toggle design for on/off settings
- **File Upload**: Drag-and-drop zone with image preview

### Buttons
- **Primary CTA**: Rounded-full, px-8 py-3, bold font-semibold, prominent sizing
- **Secondary**: Rounded-lg, px-6 py-2.5, outlined variant
- **Ghost/Text**: Minimal styling, hover underline
- **Icon Buttons**: Circular (rounded-full), p-2, icon-only for actions

### Data Display
- **Generated Content Previews**: Card-based with syntax highlighting for code, rich text preview for copy
- **Website Previews**: Device frame mockups (desktop/mobile) showing generated sites
- **Template Gallery**: Masonry grid layout with hover zoom effect
- **Export Options**: List with checkboxes and format badges (HTML, JSON, ZIP)

### Modals & Overlays
- **Modal Dialogs**: Centered overlay with backdrop blur, max-w-2xl, rounded-xl
- **Slide-out Panels**: Right sidebar for properties/settings, full height
- **Toast Notifications**: Top-right positioned, rounded-lg, auto-dismiss with progress bar

---

## Landing Page Design

**Hero Section** (Full viewport height):
- Large hero image: Abstract gradient mesh or AI-themed visualization (brain networks, flowing data streams)
- Headline overlay with backdrop-blur for readability
- Bold headline: "Automated Content. Automated Growth."
- Subheading explaining the platform value
- Dual CTAs: "Start Building Free" (primary) + "Watch Demo" (secondary)
- Trust indicator: "Trusted by 500+ businesses" with logo carousel

**Features Section** (3-column grid):
- Icon + Title + Description cards
- Features: AI Website Generation, Brand Kit Creator, Content Automation, Workflow Engine
- Subtle hover lift effect on cards

**How It Works** (Horizontal timeline):
- 4 steps with numbered badges
- Screenshots showing: Input → AI Processing → Preview → Deploy
- Connecting line between steps

**Templates Showcase** (Full-width carousel):
- Large preview images of generated websites
- Category tags (Landing Page, Portfolio, E-commerce, Service Business)
- "Browse All Templates" CTA

**Automation Benefits** (2-column layout):
- Left: List of automation capabilities with checkmarks
- Right: Animated workflow visualization or dashboard screenshot

**Pricing Section** (3-tier cards):
- Free, Pro, Enterprise tiers
- Feature comparison list
- Highlighted "Most Popular" tier

**Social Proof** (2-column testimonial grid):
- Customer photos, quotes, name, company
- Star ratings

**Footer** (Multi-column):
- Product links, Resources, Company, Contact
- Newsletter signup with inline form
- Social icons, copyright, "Built by Komarai" badge

---

## Icons

**Library**: Heroicons (outline for navigation, solid for buttons/badges)
- Navigation: home, folder, cog, lightning-bolt, chart-bar
- Actions: plus-circle, arrow-right, download, share
- Status: check-circle, clock, exclamation-triangle

---

## Images

**Hero Image**: Full-width gradient mesh with neural network patterns, abstract AI visualization, or flowing particle effects - establishes tech-forward brand

**Feature Section Icons**: Use abstract illustrations or icon graphics for website generation, brand creation, automation

**Template Previews**: High-fidelity mockups of generated websites in browser frames

**Dashboard Screenshots**: Real interface screenshots showing the platform in action

**Team/About**: Professional photo of founder Kyle Komar (if available) or team workspace shots

---

## Animations

**Minimal & Purposeful**:
- Page transitions: Subtle fade-in on route change
- Card hover: Slight lift (translate-y-1) and shadow increase
- Button states: Scale on press (scale-95)
- Loading states: Spinner or skeleton screens
- Success states: Check icon with scale bounce
- NO scroll-triggered animations or parallax effects