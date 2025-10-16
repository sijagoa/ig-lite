# Lovable Lite - Comprehensive Design Guidelines

## Design Approach: Reference-Based (Instagram + Mobile-First Social Apps)

**Primary References**: Instagram, TikTok (for Reels), Snapchat (for Stories)
**Design Philosophy**: Clean, content-first interface optimized for mobile with minimal visual overhead to support the "Lite" performance goals

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary)**
- Background Primary: 0 0% 0% (Pure black for OLED optimization)
- Background Secondary: 0 0% 8% (Cards, elevated surfaces)
- Background Tertiary: 0 0% 12% (Hover states, input fields)
- Text Primary: 0 0% 98%
- Text Secondary: 0 0% 65%
- Border/Divider: 0 0% 18%

**Light Mode**
- Background Primary: 0 0% 100%
- Background Secondary: 0 0% 98%
- Background Tertiary: 0 0% 95%
- Text Primary: 0 0% 10%
- Text Secondary: 0 0% 45%
- Border/Divider: 0 0% 90%

**Brand & Accent Colors**
- Primary Action: 216 98% 52% (Instagram-inspired blue for primary actions)
- Like/Heart: 0 100% 50% (Classic red for likes)
- Interactive Elements: 216 98% 52%
- Success: 142 71% 45%
- Warning: 38 92% 50%

**Data Efficiency Indicators**
- Low Quality Badge: 45 93% 47% (Amber - indicating compressed image)
- HD Available: 142 71% 45% (Green - tap to load HD)

### B. Typography

**Font Families**
- Primary: 'Inter' (via Google Fonts) - Clean, modern, excellent readability
- Fallback: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui

**Type Scale**
- Display (Profile Names): text-2xl font-bold (24px)
- Heading (Section Titles): text-lg font-semibold (18px)
- Body (Captions, Comments): text-sm font-normal (14px)
- Small (Timestamps, Metadata): text-xs font-normal (12px)
- Button Text: text-sm font-medium (14px)

**Character Limits for Performance**
- Captions: Show first 100 characters, "...more" to expand
- Comments: Full display with efficient lazy loading

### C. Layout System

**Spacing Primitives** (Tailwind units)
- Primary spacing: 2, 3, 4, 6, 8, 12, 16
- Component padding: p-4 (standard), p-6 (spacious)
- Section spacing: space-y-4 for tight groups, space-y-6 for sections
- Edge margins: px-4 (mobile standard)

**Grid System**
- Feed: Single column, full width
- Profile Posts: grid-cols-3 gap-1 (minimal gap for image density)
- Explore: grid-cols-3 gap-1 (consistent with profile)
- Story Bar: Horizontal scroll, gap-3

**Container Constraints**
- Max width: max-w-lg (Instagram's mobile-first width ~512px)
- Full bleed for media: w-full for images/videos
- Form inputs: w-full with max-w-sm for focused inputs

### D. Component Library

#### Navigation
**Bottom Tab Bar** (Fixed at bottom on mobile)
- Height: h-16
- Background: backdrop-blur-xl with bg-black/80 (dark) or bg-white/80 (light)
- Icons: 24x24 from Heroicons (outline default, solid when active)
- 5 Tabs: Home, Search, Create (+), Reels, Profile
- Active indicator: Text color changes to primary blue, icon solid

**Story Bar** (Top of Feed)
- Horizontal scroll container with snap-x snap-mandatory
- Story Avatar: w-16 h-16 with gradient ring (seen) or solid blue ring (unseen)
- Own story: Shows '+' badge overlay
- Spacing: gap-3 with px-4 container padding

#### Feed Cards
**Post Card Structure**
- Header: User avatar (w-8 h-8), username, timestamp, menu (•••)
- Image/Video: w-full, aspect-square or aspect-video (optimized)
- Actions Row: Like (heart), Comment (speech bubble), Share (paper plane), Bookmark
- Likes Count: Clickable, font-semibold
- Caption: Username in font-semibold, text expandable
- Comments Preview: Show 2 recent, "View all X comments" link
- Time Posted: text-xs text-gray-500

**Reels Player** (Full Screen)
- Viewport: min-h-screen flex container
- Video: object-cover w-full h-full
- Overlay UI: Gradient overlays top/bottom
- Right Side Actions: Like, Comment count, Share (stacked vertically)
- Bottom Info: Username, caption (truncated), audio attribution
- Swipe Navigation: Vertical scroll between reels

#### Stories Viewer
**Full Screen Experience**
- Background: Black with image/video centered
- Progress Bars: Top of screen, segmented per story item
- Navigation: Tap left 1/3 (previous), tap right 2/3 (next), hold to pause
- Story Info: Top-left shows username, timestamp
- Close Button: Top-right X icon

**Self Story View Additions**
- View Count: Bottom-left "👁 123 views"
- Swipe Up: Shows viewer list modal with avatars, usernames, timestamps

#### Profile Page
**Header Section**
- Avatar: w-20 h-20 circular
- Stats Row: Posts, Followers, Following (grid-cols-3, text-center)
- Bio: text-sm, max 3 lines with expand
- Action Button: Edit Profile (self) or Follow/Following (others)
- Spacing: space-y-4

**Posts Grid**
- Layout: grid-cols-3 gap-1
- Items: aspect-square thumbnails
- Video indicator: Small play icon overlay
- Multi-photo indicator: Stacked pages icon

#### Search/Explore
**Search Bar**
- Height: h-12
- Rounded: rounded-full
- Icon: Magnifying glass (Heroicons) leading
- Placeholder: "Search users, hashtags..."
- Background: bg-secondary with focus:ring-2 ring-primary

**Explore Grid**
- Same as profile grid (grid-cols-3 gap-1)
- Mixed media: Photos, videos, reels
- Tap to open: Full screen view with interactions

#### Forms & Inputs
**Upload Interface**
- File Input: Hidden, triggered by custom button
- Preview: aspect-square container showing selected media
- Caption Input: textarea with char counter (2200 max)
- Post Button: Primary blue, rounded-lg, font-medium

**Comment Input**
- Bottom sheet/modal design
- Input: rounded-full bg-secondary with emoji button
- Send: Primary blue when text present

#### Modals & Overlays
**Likers List Modal**
- Sheet from bottom on mobile
- Header: "Liked by" with close button
- List: Avatar + Username + Follow button per row
- Infinite scroll for large lists
- Background: bg-primary with rounded-t-3xl

**Action Sheets**
- Bottom sheet: rounded-t-3xl
- Options: List items with icons (Heroicons)
- Destructive actions: text-red-500
- Cancel: Always at bottom with border-t

### E. Interactions & Micro-animations

**Use Sparingly - Performance Priority**
- Like Animation: Simple scale transform (scale-110) on tap, return to scale-100
- Story Transition: Slide animation (translate-x) between stories
- Infinite Scroll: Smooth scroll with loading spinner at bottom
- Image Load: Fade-in (opacity 0 to 1, 200ms) when loaded
- Button Press: Simple opacity-80 active state

**No Heavy Animations**
- Avoid 3D transforms
- No complex spring animations
- No particle effects
- Minimal use of backdrop-blur (only for navigation bars)

### F. Responsive Behavior

**Mobile First (320px - 480px)**
- Single column layouts throughout
- Bottom navigation fixed
- Full-width media
- Touch-friendly targets (min 44x44px)

**Tablet (768px+)**
- Center content with max-w-lg
- Stories bar can show more items
- Slightly larger typography (scale by 1.1)

**Desktop (1024px+)**
- Maintain mobile-like experience centered
- Optional: Side navigation replacing bottom nav
- Modal dialogs instead of bottom sheets

### G. Performance Optimizations

**Image Strategy**
- Default Load: Low resolution (480px width) with quality badge
- HD Load: Tap indicator to load full resolution (1080px)
- Format: WebP with JPEG fallback
- Lazy Loading: Intersection Observer for feed images

**Video Strategy**
- Reels: Preload next video while current plays
- Feed Videos: Load on viewport entry, pause on exit
- Quality: 720p max for Lite version
- Autoplay: Muted by default

**Data Indicators**
- Show small badge "SD" on compressed images
- Tap to show "Load HD" option
- Count data saved in user profile

---

## Images

**Profile Avatars**: Circular, consistent sizes (w-8, w-10, w-16, w-20 based on context), fallback to colored initials if no image

**Feed Images**: No hero image needed (content IS the hero). Posts are user-generated, aspect-square or aspect-video

**Story Content**: Full screen vertical format (9:16), user-generated photos/videos

**Explore/Search**: Grid thumbnails, aspect-square, tappable to full view

**Empty States**: Simple illustrations or icons (from Heroicons) with text, no complex graphics

---

## Critical Constraints

1. **Mobile-First Priority**: Every design decision optimized for mobile touch interaction
2. **Data Efficiency**: Always show compressed version first, HD on demand
3. **Loading States**: Skeleton screens (bg-secondary with animate-pulse) for all async content
4. **Accessibility**: High contrast text (WCAG AA), touch targets 44x44px minimum
5. **Consistent Spacing**: Stick to defined spacing primitives (2, 4, 6, 8, 12, 16)
6. **Icon Library**: Heroicons only (outline for default, solid for active states)
7. **No Gradients**: Except for story ring indicators (unseen stories)