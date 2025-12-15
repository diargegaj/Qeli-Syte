# Design Guidelines: Qeli Syte - Albanian News & Politics Portal

## Design Approach
**Reference-Based + System Hybrid**: Drawing inspiration from modern news platforms like The Verge, Politico, and The Guardian, combined with clean design system principles for information-dense content presentation.

**Core Principles:**
- Content-first hierarchy with clear visual prioritization
- Professional credibility through clean typography
- Scannable layouts for rapid news consumption
- Modern aesthetic without sacrificing readability

---

## Typography System

**Font Families:**
- Headlines: Inter (Bold/Semibold) - clean, modern, excellent at all sizes
- Body Text: Inter (Regular/Medium) - optimized for reading
- Accents: Inter (Light) for metadata/timestamps

**Hierarchy:**
- Hero Headlines: text-4xl to text-6xl, font-bold
- Article Titles: text-2xl to text-3xl, font-semibold
- Section Headers: text-xl to text-2xl, font-semibold
- Body Text: text-base to text-lg, leading-relaxed
- Metadata: text-sm, font-normal (timestamps, author, category)
- Navigation: text-sm to text-base, font-medium

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 3, 4, 6, 8, 12, and 16 for consistent rhythm
- Component padding: p-4, p-6, p-8
- Section spacing: py-12, py-16, py-24
- Card gaps: gap-6, gap-8
- Content margins: mb-3, mb-4, mb-6

**Grid Structure:**
- Container: max-w-7xl mx-auto with px-4 to px-8
- Article content: max-w-3xl for optimal reading
- Multi-column grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 for article cards

---

## Component Library

### Navigation
**Header:**
- Sticky top navigation with backdrop-blur
- Logo "Qeli Syte" (left-aligned)
- Horizontal category links (Politics, Economy, Society, Culture, World, Analysis)
- Search icon (right-aligned)
- Mobile: Hamburger menu with slide-out panel

### Homepage Layout

**Hero Section (Above Fold):**
- Large featured story with full-width image (16:9 ratio)
- Image height: 60vh to 70vh on desktop, 50vh mobile
- Overlay gradient for text legibility
- Category badge (small pill with blur background)
- Headline overlaid (text-4xl md:text-6xl, bold, white)
- Brief excerpt (2 lines, text-lg)
- Timestamp and author metadata
- Blur-background CTA button "Lexo më shumë" (Read more)

**Secondary Featured (Below Hero):**
- 2-column layout (desktop) / stacked (mobile)
- Medium-sized images with overlays
- Shorter headlines (text-2xl)
- Category badges

**Latest News Grid:**
- Section header "Lajmet e fundit" (Latest News)
- 3-column grid on desktop, 2 on tablet, 1 on mobile
- Cards with:
  - Thumbnail image (4:3 ratio)
  - Category badge above headline
  - Headline (text-xl, 2-3 lines max)
  - Excerpt (2 lines, hidden on mobile)
  - Timestamp below

**Category Sections:**
- Multiple sections for different categories (Politics, Economy, etc.)
- Horizontal scrolling carousel or 4-column grid
- Smaller cards with images, headlines, timestamps

### Article Detail Page
- Breadcrumb navigation
- Category badge
- Headline (text-4xl to text-5xl, leading-tight)
- Author name and timestamp row
- Featured image (full-width, max-height: 70vh)
- Image caption (text-sm, italic)
- Article body (max-w-3xl, text-lg, leading-relaxed, generous paragraph spacing)
- Related articles sidebar or bottom section (3-4 items)

### Search Page
- Prominent search input at top
- Filter by category (horizontal pill buttons)
- Results in list format with small thumbnails
- Pagination at bottom

### Admin Panel
- Sidebar navigation (Articles, Categories, Settings)
- Data tables with action buttons
- Forms with clear labels and validation
- Rich text editor for article content
- Image upload with preview
- Category assignment dropdown

---

## Card Patterns

**Standard Article Card:**
- Image container with aspect-ratio-4/3
- Hover: subtle scale transform (scale-105)
- Category badge positioned top-left over image
- Content padding: p-4
- Headline with line-clamp-2 or line-clamp-3
- Metadata row (timestamp, author) with separator

**Featured Card (Larger):**
- Image with aspect-ratio-16/9
- More prominent headlines
- Excerpt text visible
- Generous spacing (p-6)

---

## Images

**Hero Section:** 
- Large, high-impact photojournalistic image
- Professional news photography showing relevant political/news scenes
- Image should convey authority and credibility
- Placement: Full-width background with text overlay

**Article Cards:**
- Thumbnail images for all news articles
- Mix of political events, city scenes, portrait shots
- Consistent aspect ratios (4:3 for grid, 16:9 for featured)

**Article Detail:**
- Full-width featured image at article top
- In-line images within article body as needed
- All images should have captions

**Category Icons:**
- Simple, minimal icons for category badges
- Use Heroicons for consistency

---

## Interaction Patterns

**Card Hover States:**
- Subtle elevation increase (shadow-lg to shadow-xl)
- Image slight zoom (transform scale-105)
- Transition duration-300

**Buttons:**
- Primary CTA: Solid with hover brightness increase
- Secondary: Border with hover fill
- Blur-background buttons on images: backdrop-blur-md with semi-transparent background

**Loading States:**
- Skeleton screens for article grids
- Progressive image loading with blur-up

**Search:**
- Instant results dropdown
- Debounced input for performance
- Clear button when input has text

---

## Accessibility
- Proper heading hierarchy (h1 → h2 → h3)
- Alt text for all images (descriptive for news context)
- Focus visible states for keyboard navigation
- ARIA labels for Albanian context ("Kërko" for search, "Meny" for menu)
- Sufficient contrast ratios for text over images

---

**Visual Tone:** Professional journalism with modern polish—trustworthy, clean, and content-focused without being sterile. The design should feel authoritative yet accessible, with clear information hierarchy that guides readers through breaking news and in-depth political analysis.