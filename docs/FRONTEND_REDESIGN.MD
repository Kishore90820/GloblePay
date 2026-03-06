# PayFlow - Complete Design Specification for Cursor AI

## TABLE OF CONTENTS
1. Color System
2. Typography System
3. Spacing & Sizing System
4. Navigation Structure (Header & Footer)
5. Component Library
6. Page-by-Page Breakdown
7. Interactive States
8. Responsive Behavior

---

## 1. COLOR SYSTEM (EXACT HEX CODES - DO NOT DEVIATE)

### Background Colors
- **Body Background**: `#0E0C0A` (deep charcoal black)
- **Card Background**: `#1C1A17` (dark warm brown)
- **Surface Background**: `#252220` (for tabs, toggles, nested elements)
- **Input Background**: `#141210` (darker than cards, for input fields)

### Border Colors
- **Card Border (Default)**: `#2C2926` (subtle warm gray)
- **Card Border (Hover)**: `#3C3733` (lighter warm gray)
- **Card Border (Orange Hover)**: `#E8722A` with 40% opacity (`rgba(232, 114, 42, 0.4)`)

### Brand Colors
- **Primary Orange**: `#E8722A` (vibrant burnt orange)
- **Dark Orange**: `#C85510` (for gradient start)
- **Light Orange**: `#F09040` (for gradient end)

### Text Colors (IN ORDER OF HIERARCHY)
- **Primary Text (Headings)**: `#FFFFFF` (pure white)
- **Secondary Text**: `#F5F5F5` (slightly dimmed white)
- **Tertiary Text**: `#E5E5E5` (light gray for labels)
- **Body Text**: `#9A9490` (medium gray)
- **Disabled Text**: `#6B6B6B` (dark gray)
- **Very Muted Text**: `#555250` (even darker gray)
- **Placeholder Text**: `#6B6B6B` (for input placeholders)

### Semantic Colors
- **Success/Money In**: `#4ADE80` (bright green)
- **Money Out/Error**: `#E8722A` (reuses brand orange)
- **White Overlay (70%)**: `rgba(255, 255, 255, 0.7)`
- **White Overlay (50%)**: `rgba(255, 255, 255, 0.5)`
- **White Overlay (20%)**: `rgba(255, 255, 255, 0.2)`
- **Black Overlay**: `rgba(0, 0, 0, 0.25)` (for buttons on gradient)
- **White Overlay (5%)**: `rgba(255, 255, 255, 0.05)` (hover state)
- **Orange Overlay (10%)**: `rgba(232, 114, 42, 0.1)` (active nav background)
- **Green Overlay (12%)**: `rgba(74, 222, 128, 0.12)` (success backgrounds)

### Gradients (EXACT CSS)

#### Primary Brand Gradient
```css
background: linear-gradient(135deg, #C85510 0%, #E8722A 60%, #F09040 100%);
```
- **Direction**: 135 degrees (diagonal top-left to bottom-right)
- **Color Stop 1**: `#C85510` at 0%
- **Color Stop 2**: `#E8722A` at 60%
- **Color Stop 3**: `#F09040` at 100%
- **Used For**: Balance card, primary buttons, step indicators

#### Ambient Background Glow
```css
background: radial-gradient(ellipse 80% 50% at 50% 0%, rgba(180, 80, 20, 0.18) 0%, transparent 70%);
```
- **Type**: Radial gradient
- **Shape**: Ellipse 80% width, 50% height
- **Position**: 50% horizontal, 0% vertical (top center)
- **Color**: Orange `rgba(180, 80, 20, 0.18)` at 0%
- **Fade**: Transparent at 70%
- **Applied To**: Fixed position overlay covering entire viewport

#### Card Internal Glow
```css
background: radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.2) 0%, transparent 55%);
```
- **Type**: Radial gradient
- **Shape**: Circle
- **Position**: 80% horizontal, 20% vertical (top-right corner)
- **Color**: White `rgba(255, 255, 255, 0.2)` at 0%
- **Fade**: Transparent at 55%
- **Applied To**: Absolute positioned overlay inside gradient cards
- **Effect**: Creates glossy, premium look

---

## 2. TYPOGRAPHY SYSTEM

### Font Family
```css
font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
```
**NO CUSTOM FONTS** - Use system default stack only

### Font Sizes (WITH EXACT PIXEL VALUES)
- **text-xs**: 12px (0.75rem) - Timestamps, helper text, badges, subtitles
- **text-sm**: 14px (0.875rem) - Body text, button labels, card text
- **text-base**: 16px (1rem) - Default paragraph text
- **text-lg**: 18px (1.125rem) - Small headings
- **text-xl**: 20px (1.25rem) - Card headings, stats
- **text-2xl**: 24px (1.5rem) - Page titles, success messages
- **text-3xl**: 30px (1.875rem) - Currency symbols
- **text-4xl**: 36px (2.25rem) - Main balance display
- **text-5xl**: 48px (3rem) - Large amount input

### Font Weights (WITH NUMERIC VALUES)
- **font-normal**: 400 - Body text, inputs
- **font-medium**: 500 - Labels, buttons, navigation items
- **font-semibold**: 600 - Card headings, user names, important text
- **font-bold**: 700 - Page titles, amounts, balances

### Line Heights
- **Default**: 1.5 (150% of font size)
- **leading-snug**: 1.375 - For transaction text
- **tracking-tight**: -0.025em - For large balance numbers

### Text Application Rules
1. **Page Titles (H1)**: `text-2xl font-bold text-white`
2. **Card Headings (H2)**: `text-xl font-semibold text-white`
3. **Section Headings (H3)**: `text-sm font-semibold text-gray-100`
4. **User Names**: `text-sm font-semibold text-white`
5. **Body Text**: `text-sm text-gray-200`
6. **Muted Text**: `text-sm text-gray-400`
7. **Timestamps**: `text-xs text-gray-500`
8. **Button Labels**: `text-sm font-semibold text-white`
9. **Input Text**: `text-sm text-gray-200`
10. **Placeholder**: `text-sm text-gray-600`

---

## 3. SPACING & SIZING SYSTEM

### Border Radius (EXACT VALUES)
- **rounded-xl**: 12px (0.75rem) - Logo icon, inputs, small elements
- **rounded-2xl**: 16px (1rem) - Regular cards, buttons
- **rounded-3xl**: 24px (1.5rem) - Balance card (large)
- **rounded-full**: 9999px - Pills, avatars, toggles

### Padding (EXACT VALUES)
- **p-1**: 4px
- **p-2**: 8px
- **p-3**: 12px - Small cards/buttons
- **p-4**: 16px - Medium cards (MOST COMMON)
- **p-6**: 24px - Large cards (balance card)
- **px-3**: 12px horizontal
- **px-4**: 16px horizontal
- **px-6**: 24px horizontal
- **py-1**: 4px vertical
- **py-1.5**: 6px vertical
- **py-2**: 8px vertical
- **py-2.5**: 10px vertical
- **py-3**: 12px vertical
- **py-6**: 24px vertical

### Gaps (SPACING BETWEEN ELEMENTS)
- **gap-1**: 4px - Very tight (inline icons)
- **gap-2**: 8px - Tight (button content)
- **gap-3**: 12px - Standard (MOST COMMON - cards, flex items)
- **gap-4**: 16px - Loose (major sections)
- **gap-6**: 24px - Extra loose (page sections)

### Heights (EXACT PIXEL VALUES)
- **Top Navigation**: 56px (`h-14`)
- **Bottom Navigation**: 64px (`h-16`)
- **Avatar Small**: 36px (`w-9 h-9`)
- **Avatar Medium**: 40px (`w-10 h-10`)
- **Avatar Medium+**: 44px (`w-11 h-11`)
- **Avatar Large**: 48px (`w-12 h-12`)
- **Avatar XL**: 56px (`w-14 h-14`)
- **Avatar Profile**: 96px (`w-24 h-24`)
- **Icon Container**: 32px (`w-8 h-8`)
- **Toggle Switch Width**: 40px (`w-10`)
- **Toggle Switch Height**: 20px (`h-5`)
- **Toggle Knob**: 16px (`w-4 h-4`)
- **Step Indicator**: 24px (`w-6 h-6`)
- **Small Badge**: 16px (`w-4 h-4`)
- **Medium Badge**: 20px (`w-5 h-5`)
- **Help Button**: 48px (`w-12 h-12`)

### Icon Sizes (LUCIDE-REACT SIZE PROP)
- **Tiny**: 8px (`size={8}`) - Inside tiny badges
- **Extra Small**: 10px (`size={10}`)
- **Small**: 12px (`size={12}`) - Activity feed icons
- **Small-Medium**: 14px (`size={14}`) - Stat card icons
- **Medium**: 15px (`size={15}`) - Navigation icons
- **Medium**: 16px (`size={16}`) - Search, chevrons
- **Medium+**: 18px (`size={18}`) - Filter icon
- **Large**: 20px (`size={20}`) - Mobile nav icons
- **Help Icon**: 20px (`size={20}`)

### Container Widths (MAX-WIDTH)
- **Max Width 5xl**: 1024px (`max-w-5xl`) - Main content container (Home page)
- **Max Width 2xl**: 672px (`max-w-2xl`) - Activity page
- **Max Width md**: 448px (`max-w-md`) - Send, Request, Wallet, Profile pages

### Grid Layouts
- **Homepage**: `grid-cols-1 lg:grid-cols-3` - 1 column mobile, 3 columns desktop
  - Left column: `lg:col-span-2` (takes 2/3 width)
  - Right column: 1/3 width (sidebar)
- **Stats Cards**: `grid-cols-2` - Always 2 columns
- **Profile Stats**: `grid-cols-3` - Always 3 columns

---

## 4. NAVIGATION STRUCTURE (HEADER & FOOTER)

### TOP NAVIGATION BAR (DESKTOP ONLY - HIDDEN ON MOBILE)

**Container Structure:**
```jsx
<header 
  className="sticky top-0 z-50 hidden md:flex" 
  style={{ 
    backgroundColor: '#0E0C0A',
    borderBottom: '1px solid #2C2926',
    height: '56px'
  }}
>
  <div className="max-w-5xl mx-auto px-4 w-full flex items-center justify-between">
    {/* Logo Section */}
    {/* Navigation Items */}
  </div>
</header>
```

**Specifications:**
- **Position**: Sticky, top-0, z-index 50
- **Visibility**: `hidden md:flex` (only visible on desktop 768px+)
- **Height**: 56px EXACTLY
- **Background**: #0E0C0A (body background color)
- **Border Bottom**: 1px solid #2C2926
- **Inner Container**: max-w-5xl (1024px), mx-auto, px-4, full width
- **Layout**: Flex with justify-between (logo left, nav right)

### LOGO SECTION (LEFT SIDE)

```jsx
<div className="flex items-center gap-2">
  <div 
    className="w-8 h-8 rounded-xl flex items-center justify-center"
    style={{ background: 'linear-gradient(135deg, #C85510 0%, #E8722A 60%, #F09040 100%)' }}
  >
    <span className="text-white font-bold text-sm">P</span>
  </div>
  <span className="text-lg font-semibold">PayFlow</span>
</div>
```

**Logo Icon Specifications:**
- **Size**: 32px × 32px (w-8 h-8)
- **Border Radius**: 12px (rounded-xl)
- **Background**: Gradient `linear-gradient(135deg, #C85510 0%, #E8722A 60%, #F09040 100%)`
- **Letter**: "P" in white, 14px (text-sm), font-bold
- **Display**: Flex, centered both ways

**Logo Text:**
- **Text**: "PayFlow"
- **Size**: 18px (text-lg)
- **Weight**: Font-semibold (600)
- **Color**: White (inherits from parent)
- **Gap**: 8px (gap-2) between icon and text

### NAVIGATION ITEMS (RIGHT SIDE)

**Container:**
```jsx
<nav className="flex items-center gap-1">
  {/* Navigation buttons */}
</nav>
```

**Navigation Items in Order (LEFT TO RIGHT):**
1. **Home** - Home icon
2. **Send** - Send icon
3. **Request** - TrendingDown icon
4. **Activity** - Activity icon
5. **Wallet** - Wallet icon
6. **Profile** - User icon

**Each Navigation Button:**
```jsx
<button
  onClick={() => setActiveNav("home")}
  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
    activeNav === "home" 
      ? "text-[#E8722A] bg-[#E8722A]/10" 
      : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
  }`}
>
  <Home size={15} />
  <span>Home</span>
</button>
```

**Button Specifications:**
- **Layout**: Flex row, items-center, gap-2 (8px between icon and text)
- **Padding**: px-3 (12px horizontal), py-1.5 (6px vertical)
- **Border Radius**: 8px (rounded-lg)
- **Icon Size**: 15px EXACTLY
- **Text Size**: 14px (text-sm)
- **Font Weight**: 500 (font-medium)
- **Gap Between Buttons**: 4px (gap-1 on container)

**Active State:**
- **Text Color**: #E8722A (orange)
- **Background**: rgba(232, 114, 42, 0.1) (10% orange opacity)

**Inactive State:**
- **Text Color**: #9A9490 (gray-400)
- **Background**: Transparent

**Hover State (Inactive Only):**
- **Text Color**: #E5E5E5 (gray-200)
- **Background**: rgba(255, 255, 255, 0.05) (5% white opacity)

**Transition**: transition-all (smooth animation)

### BOTTOM NAVIGATION BAR (MOBILE ONLY - HIDDEN ON DESKTOP)

**Container Structure:**
```jsx
<nav 
  className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around pb-safe"
  style={{ 
    backgroundColor: '#1C1A17',
    borderTop: '1px solid #2C2926',
    height: '64px'
  }}
>
  {/* Navigation buttons */}
</nav>
```

**Specifications:**
- **Position**: Fixed, bottom-0, full width (left-0 right-0), z-index 50
- **Visibility**: `md:hidden` (only visible on mobile, below 768px)
- **Height**: 64px EXACTLY
- **Background**: #1C1A17 (card background color)
- **Border Top**: 1px solid #2C2926
- **Layout**: Flex with justify-around (equal spacing)
- **Safe Area**: pb-safe (adds padding for iOS notch area)

**Navigation Items in Order (LEFT TO RIGHT):**
1. **Home** - Home icon
2. **Send** - Send icon
3. **Activity** - Activity icon
4. **Wallet** - Wallet icon
5. **Profile** - User icon

**NOTE**: Request is NOT in mobile nav (only 5 items vs 6 in desktop)

**Each Navigation Button:**
```jsx
<button
  onClick={() => setActiveNav("home")}
  className={`flex flex-col items-center gap-1 ${
    activeNav === "home" ? "text-[#E8722A]" : "text-gray-400"
  }`}
>
  <Home size={20} />
  <span className="text-xs">Home</span>
</button>
```

**Button Specifications:**
- **Layout**: Flex column, items-center, gap-1 (4px between icon and text)
- **Icon Size**: 20px EXACTLY
- **Text Size**: 12px (text-xs)
- **Font Weight**: Normal (400)
- **No Padding**: Buttons have no explicit padding

**Active State:**
- **Color**: #E8722A (orange) - applies to BOTH icon and text

**Inactive State:**
- **Color**: #9A9490 (gray-400) - applies to BOTH icon and text

**No Hover State**: Mobile doesn't have hover effects

### HELP BUTTON (FLOATING)

**Structure:**
```jsx
<button 
  className="fixed bottom-20 md:bottom-8 right-8 w-12 h-12 rounded-full flex items-center justify-center transition-colors" 
  style={{ backgroundColor: '#1C1A17', border: '1px solid #2C2926' }}
>
  <HelpCircle size={20} className="text-gray-400" />
</button>
```

**Specifications:**
- **Position**: Fixed
- **Bottom Position**: 
  - Mobile: 80px from bottom (bottom-20) - above nav bar
  - Desktop: 32px from bottom (md:bottom-8)
- **Right Position**: 32px from right (right-8)
- **Size**: 48px × 48px (w-12 h-12)
- **Shape**: Circular (rounded-full)
- **Background**: #1C1A17 (card background)
- **Border**: 1px solid #2C2926
- **Icon**: HelpCircle, 20px, gray-400 color
- **Layout**: Flex, centered both ways
- **Transition**: transition-colors

### NAVIGATION ICON REFERENCE

**Lucide React Icons Used:**
- **Home**: `<Home />`
- **Send**: `<Send />`
- **Request**: `<TrendingDown />`
- **Activity**: `<Activity />`
- **Wallet**: `<Wallet />`
- **Profile**: `<User />`
- **Help**: `<HelpCircle />`

**Import Statement:**
```jsx
import { 
  Home, 
  Send, 
  TrendingDown, 
  Activity, 
  Wallet, 
  User,
  HelpCircle 
} from "lucide-react";
```

---

## 5. COMPONENT LIBRARY (EXACT SPECIFICATIONS)

### Primary Button (Gradient)
```jsx
<button
  className="px-6 py-2.5 rounded-full text-sm font-semibold text-white"
  style={{ background: 'linear-gradient(135deg, #C85510, #E8722A)' }}
>
  Button Text
</button>
```
- **Shape**: Pill (rounded-full)
- **Padding**: 24px horizontal, 10px vertical
- **Text**: 14px, font-weight 600, white
- **Background**: Gradient (135deg, #C85510 → #E8722A)

### Secondary Button (On Gradient Background)
```jsx
<button
  className="px-4 py-2 rounded-full text-white text-sm font-medium"
  style={{ backgroundColor: 'rgba(0,0,0,0.25)' }}
>
  Button Text
</button>
```
- **Shape**: Pill (rounded-full)
- **Padding**: 16px horizontal, 8px vertical
- **Text**: 14px, font-weight 500, white
- **Background**: Semi-transparent black 25%

### Tertiary Button (Surface Background)
```jsx
<button
  className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all"
  style={{ backgroundColor: '#252220', color: '#6B6B6B' }}
>
  Button Text
</button>
```
- **Shape**: Pill (rounded-full)
- **Padding**: 16px horizontal, 6px vertical
- **Text**: 14px, font-weight 600, gray (#6B6B6B)
- **Background**: Surface color #252220

### Small Button (Pay/Send)
```jsx
<button
  className="px-4 py-1.5 rounded-full text-xs font-semibold text-white"
  style={{ background: 'linear-gradient(135deg, #C85510, #E8722A)' }}
>
  Pay
</button>
```
- **Shape**: Pill (rounded-full)
- **Padding**: 16px horizontal, 6px vertical
- **Text**: 12px, font-weight 600, white
- **Background**: Gradient

### Transaction Card (Default State)
```jsx
<div
  className="rounded-2xl p-4 transition-all hover:border-[#3C3733]"
  style={{ backgroundColor: '#1C1A17', border: '1px solid #2C2926' }}
>
  {/* Content */}
</div>
```
- **Border Radius**: 16px (rounded-2xl)
- **Padding**: 16px all sides
- **Background**: #1C1A17
- **Border**: 1px solid #2C2926
- **Hover Border**: #3C3733

### Balance Card (Gradient with Glow)
```jsx
<div
  className="rounded-3xl p-6 text-white relative overflow-hidden"
  style={{ background: 'linear-gradient(135deg, #C85510 0%, #E8722A 60%, #F09040 100%)' }}
>
  {/* Internal Glow Overlay */}
  <div
    className="absolute inset-0 pointer-events-none"
    style={{
      background: 'radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.2) 0%, transparent 55%)'
    }}
  />
  
  {/* Content with relative z-10 */}
  <div className="relative z-10">
    {/* Content here */}
  </div>
</div>
```
- **Border Radius**: 24px (rounded-3xl)
- **Padding**: 24px all sides
- **Background**: Gradient 135deg
- **Glow Overlay**: Absolute positioned, radial gradient white 20% opacity
- **Content**: Relative positioned with z-10

### Stats Card
```jsx
<div
  className="rounded-2xl p-4"
  style={{ backgroundColor: '#1C1A17', border: '1px solid #2C2926' }}
>
  <div className="flex items-center gap-2 text-[#4ADE80] mb-2">
    <TrendingUp size={14} />
    <span className="text-xs font-medium">Money In</span>
  </div>
  <p className="text-xl font-bold text-white mb-1">+$85.00</p>
  <p className="text-gray-400 text-xs">This period</p>
</div>
```
- **Border Radius**: 16px
- **Padding**: 16px
- **Icon**: 14px, green (#4ADE80) or orange (#E8722A)
- **Label**: 12px, font-weight 500
- **Amount**: 20px, font-weight 700, white
- **Subtitle**: 12px, gray-400

### Input Field (Search/Text)
```jsx
<div className="relative">
  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
  <input
    type="text"
    placeholder="Search..."
    className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none text-gray-200 placeholder-gray-600"
    style={{ backgroundColor: '#141210', border: '1px solid #2C2926' }}
  />
</div>
```
- **Container**: Relative positioning
- **Icon**: 16px, absolute positioned left-3, gray-500
- **Input Padding**: 36px left (for icon), 16px right, 10px vertical
- **Border Radius**: 12px (rounded-xl)
- **Background**: #141210 (darker than card)
- **Border**: 1px solid #2C2926
- **Text**: 14px, gray-200
- **Placeholder**: gray-600
- **Outline**: None (remove default focus outline)

### Large Amount Input (Wallet Page)
```jsx
<div className="flex items-center justify-center">
  <span className="text-3xl text-gray-500 mr-2">$</span>
  <input
    type="text"
    value="0.00"
    className="text-5xl font-bold text-white text-center outline-none w-48 bg-transparent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
  />
</div>
```
- **Dollar Sign**: 30px, gray-500, margin-right 8px
- **Input**: 48px, font-weight 700, white, centered
- **Width**: 192px (w-48)
- **Background**: Transparent
- **Remove Spinners**: Custom Tailwind classes
- **Outline**: None

### Toggle Switch
```jsx
<button
  onClick={() => setEnabled(!enabled)}
  className="relative w-10 h-5 rounded-full transition-colors"
  style={{ backgroundColor: enabled ? '#E8722A' : '#3A3633' }}
>
  <div
    className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all"
    style={{ left: enabled ? '22px' : '2px' }}
  />
</button>
```
- **Container**: 40px wide, 20px tall, pill shape
- **Background Active**: #E8722A (orange)
- **Background Inactive**: #3A3633 (dark gray)
- **Knob**: 16px circle, white, shadow
- **Knob Position Active**: left 22px
- **Knob Position Inactive**: left 2px
- **Knob Top**: 2px (top-0.5)

### Tab Pill (Inside Surface Container)
```jsx
<div className="flex gap-1 p-1 rounded-full" style={{ backgroundColor: '#252220' }}>
  <button
    className="px-3 py-1 rounded-full text-xs transition-all font-medium"
    style={active ? { backgroundColor: '#E8722A', color: 'white' } : { color: '#6B6B6B' }}
  >
    Friends
  </button>
</div>
```
- **Container**: Surface background #252220, pill shape, padding 4px, gap 4px
- **Tab Button**: Padding 12px horizontal, 4px vertical, pill shape
- **Active**: Orange background #E8722A, white text
- **Inactive**: Transparent, gray text #6B6B6B
- **Text**: 12px, font-weight 500

### Avatar Component
```jsx
<Avatar className="w-10 h-10">
  <AvatarImage src={imageUrl} />
  <AvatarFallback>{name[0]}</AvatarFallback>
</Avatar>
```
- **Sizes Available**:
  - Small: `w-9 h-9` (36px)
  - Medium: `w-10 h-10` (40px)
  - Medium+: `w-11 h-11` (44px)
  - Large: `w-12 h-12` (48px)
  - Profile: `w-24 h-24` (96px)

### Navigation Item (Top Nav)
```jsx
<button
  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
    active 
      ? "text-[#E8722A] bg-[#E8722A]/10" 
      : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
  }`}
>
  <Home size={15} />
  <span>Home</span>
</button>
```
- **Padding**: 12px horizontal, 6px vertical
- **Border Radius**: 8px (rounded-lg)
- **Gap**: 8px between icon and text
- **Icon**: 15px
- **Text**: 14px, font-weight 500
- **Active**: Orange text #E8722A, orange background 10% opacity
- **Inactive**: Gray-400 text
- **Hover**: Gray-200 text, white background 5% opacity

### Navigation Item (Bottom Nav Mobile)
```jsx
<button
  className={`flex flex-col items-center gap-1 ${
    active ? "text-[#E8722A]" : "text-gray-400"
  }`}
>
  <Home size={20} />
  <span className="text-xs">Home</span>
</button>
```
- **Layout**: Flex column, centered, gap 4px
- **Icon**: 20px
- **Text**: 12px
- **Active**: Orange text #E8722A
- **Inactive**: Gray-400 text

### Step Indicator
```jsx
{/* Active Step */}
<div className="flex items-center gap-2">
  <div
    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold text-white"
    style={{ background: 'linear-gradient(135deg, #C85510, #E8722A)' }}
  >
    1
  </div>
  <span className="text-sm font-medium text-white">Select</span>
</div>

{/* Inactive Step */}
<div className="flex items-center gap-2">
  <div
    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold"
    style={{ backgroundColor: '#252220', color: '#6B6B6B' }}
  >
    2
  </div>
  <span className="text-sm font-medium text-gray-500">Amount</span>
</div>
```
- **Circle Size**: 24px (w-6 h-6)
- **Number**: 12px, font-weight 600
- **Label**: 14px, font-weight 500
- **Active**: Gradient background, white text
- **Inactive**: Surface background #252220, gray text #6B6B6B

### Quick Send Avatar with Badge
```jsx
<button className="flex flex-col items-center gap-2 hover:opacity-80 transition-opacity group">
  <div className="relative">
    <Avatar className="w-11 h-11">
      <AvatarImage src={avatar} />
      <AvatarFallback>{name[0]}</AvatarFallback>
    </Avatar>
    <div
      className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
      style={{ backgroundColor: '#E8722A' }}
    >
      <ArrowRight size={8} className="text-white" />
    </div>
  </div>
  <span className="text-xs text-gray-400">{name}</span>
</button>
```
- **Avatar**: 44px (w-11 h-11)
- **Badge**: 16px circle, orange background, absolute positioned bottom-right
- **Badge Offset**: -2px from bottom and right (-bottom-0.5 -right-0.5)
- **Icon**: 8px white arrow
- **Badge Visibility**: Opacity 0 default, opacity 100 on hover
- **Label**: 12px, gray-400

### Friend List Item (Send/Request Page)
```jsx
<button
  className="w-full rounded-2xl p-4 transition-all hover:border-[#E8722A]/40 flex items-center justify-between"
  style={{ backgroundColor: '#1C1A17', border: '1px solid #2C2926' }}
>
  <div className="flex items-center gap-3">
    <Avatar className="w-10 h-10">
      <AvatarImage src={avatar} />
      <AvatarFallback>{name[0]}</AvatarFallback>
    </Avatar>
    <div className="text-left">
      <p className="font-semibold text-sm text-white">{name}</p>
      <p className="text-xs text-gray-500">{username}</p>
    </div>
  </div>
  <ChevronRight size={16} className="text-gray-500" />
</button>
```
- **Full Width**: w-full
- **Border Radius**: 16px
- **Padding**: 16px
- **Background**: #1C1A17
- **Border Default**: 1px solid #2C2926
- **Border Hover**: #E8722A with 40% opacity
- **Avatar**: 40px
- **Gap**: 12px
- **Name**: 14px, font-weight 600, white
- **Username**: 12px, gray-500
- **Chevron**: 16px, gray-500

---

## 6. PAGE-BY-PAGE BREAKDOWN (EXACT LAYOUTS)

### 🏠 HOME PAGE

**Layout Structure:**
- Container: `max-w-5xl mx-auto px-4 py-6`
- Grid: `grid grid-cols-1 lg:grid-cols-3 gap-6`
  - Left: `lg:col-span-2` (Balance + Stats + Feed)
  - Right: Sidebar (Quick Send + Recent)

**LEFT COLUMN COMPONENTS (TOP TO BOTTOM):**

**1. Balance Card**
- Class: `rounded-3xl p-6 text-white relative overflow-hidden`
- Background: `linear-gradient(135deg, #C85510 0%, #E8722A 60%, #F09040 100%)`
- Contains internal glow overlay
- Content (relative z-10):
  - "Your Balance" label: `text-white/70 text-xs mb-1`
  - Balance amount: `text-4xl font-bold tracking-tight mb-1` = `{userBalance}` (display actual user balance)
  - Username: `text-white/80 text-sm` = `{@username}` (display actual username with @ prefix)
  - 3 buttons (gap-3, margin-top 24px):
    - "Send" button (secondary style)
    - "Request" button (secondary style)
    - "Add Money" button (secondary style)

**2. Money In/Out Cards (Grid)**
- Grid: `grid-cols-2 gap-3`
- Each card: `rounded-2xl p-4` with #1C1A17 background

**Card 1 (Money In):**
- Icon + Label row: `flex items-center gap-2 text-[#4ADE80] mb-2`
  - TrendingUp icon (14px)
  - "Money In" text (12px, font-weight 500)
- Amount: `text-xl font-bold text-white mb-1` = `{calculatedMoneyIn}` (calculate from received transactions, show with + prefix)
- Subtitle: `text-gray-400 text-xs` = "This period"

**Card 2 (Money Out):**
- Same structure but:
  - Color: `text-[#E8722A]`
  - Icon: TrendingDown
  - Label: "Money Out"
  - Amount: `{calculatedMoneyOut}` (calculate from sent transactions, show with - prefix)

**3. Activity Feed Section**

**Header Row:**
- Class: `flex items-center justify-between mb-4`
- Left: `text-xl font-semibold text-white` = "Activity Feed"
- Right: Tab container
  - Container: `flex gap-1 p-1 rounded-full` with #252220 background
  - Tabs: "Friends" (active), "Global" (inactive)

**Feed Items (space-y-3):**
Each item is a card with:
- Class: `rounded-2xl p-4 transition-all hover:border-[#3C3733]`
- Background: #1C1A17, border: 1px solid #2C2926
- Layout: `flex items-start justify-between mb-3`

**Left Side (flex-1):**
- Avatar: 40px (w-10 h-10)
- Content column:
  - Name + Action row: `flex items-center gap-2 mb-1 flex-wrap`
    - User name: `font-semibold text-gray-100 text-sm` = `{transaction.userName}`
    - Action text: `text-gray-400 text-sm` = `{transaction.action}` (e.g., "paid", "charged", "requested from")
    - Emoji badge (if exists): Surface background #252220, rounded, padding = `{transaction.emoji}`
  - Note: `text-gray-200 text-sm mb-2` = `{transaction.note}`
  - Meta row: `flex items-center gap-4 text-xs`
    - Timestamp: `text-gray-500` = `{transaction.timestamp}` (e.g., "2h ago")
    - Emoji reaction (if exists): Button with emoji + count = `{transaction.reaction}`
    - Hearts: Heart icon (12px) + count = `{transaction.heartCount}`
    - Comments (if exists): MessageCircle icon (12px) + count = `{transaction.commentCount}`

**Right Side:**
- Amount: `text-lg font-bold` = `{transaction.amount}`
  - Green `text-[#4ADE80]` if received (+ prefix)
  - Orange `text-[#E8722A]` if sent (- prefix)

**RIGHT COLUMN COMPONENTS:**

**1. Quick Send Card**
- Card: `rounded-2xl p-4` with #1C1A17 background
- Heading: `font-semibold text-gray-100 mb-4 text-sm` = "Quick Send"
- Avatars: `flex gap-3`
  - Map through `{quickSendContacts}` array (user's frequent contacts)
  - Each avatar: 44px with hover badge (see component library)
  - Name label below: `text-xs text-gray-400` = `{contact.name}`

**2. Recent Card**
- Card: `rounded-2xl p-4` with #1C1A17 background
- Heading: `font-semibold text-gray-100 mb-4 text-sm` = "Recent"
- List: `space-y-3`

**Each List Item:**
- Layout: `flex items-center justify-between`
- Map through `{recentContacts}` array (user's recent transactions)
- Left:
  - Avatar: 36px (w-9 h-9) = `{contact.avatar}`
  - Name: `font-medium text-sm text-gray-100 truncate` = `{contact.name}`
  - Username: `text-xs text-gray-500` = `{contact.username}`
- Right:
  - "Pay" button (small gradient button, 12px text)

---

### 📤 SEND PAGE

**Layout Structure:**
- Container: `max-w-md mx-auto py-6 px-4`

**COMPONENTS (TOP TO BOTTOM):**

**1. Page Title**
- `text-2xl font-bold text-white mb-6` = "Send Money"

**2. Step Indicator**
- Layout: `flex items-center gap-3 mb-6`
- 3 steps (see step indicator component):
  - Step 1: Active (gradient) - "Select"
  - Step 2: Inactive (gray) - "Amount"
  - Step 3: Inactive (gray) - "Confirm"

**3. Search Bar**
- Container: `mb-4 relative`
- Search icon: 16px, absolute left-3, gray-500
- Input: Full width, pl-9, placeholder "Search friends..."
- (See input component for full specs)

**4. Friends List**
- Container: `space-y-3`
- Map through `{friendsList}` array (user's friends/contacts)
- Each item: Friend list button component (see component library)
  - Display `{friend.name}`, `{friend.username}`, `{friend.avatar}`

---

### 💰 REQUEST PAGE

**Layout Structure:**
- Container: `max-w-md mx-auto py-6 px-4`

**COMPONENTS (TOP TO BOTTOM):**

**1. Page Title**
- `text-2xl font-bold text-white mb-6` = "Request Money"

**2. Search Bar**
- Container: `mb-4 relative`
- Placeholder: "Who do you want to charge?"
- (See input component)

**3. Friends List**
- Container: `space-y-3`
- Map through `{friendsList}` array (same as Send page)
- Each item: Friend list button component (identical to Send page)
  - Display `{friend.name}`, `{friend.username}`, `{friend.avatar}`

---

### 📊 ACTIVITY PAGE

**Layout Structure:**
- Container: `max-w-2xl mx-auto py-6 px-4`

**COMPONENTS (TOP TO BOTTOM):**

**1. Header Row**
- Layout: `flex items-center justify-between mb-6`
- Title: `text-2xl font-bold text-white` = "Activity"
- Filter button: `p-2 hover:bg-white/5 rounded-lg transition-colors`
  - Filter icon: 18px, gray-400

**2. Summary Cards Grid**
- Grid: `grid-cols-2 gap-3 mb-6`

**Card 1 (Received):**
- Stats card component
- Icon: TrendingUp (14px), green
- Label: "Received"
- Amount: `{calculatedReceivedTotal}` (sum of all received transactions with + prefix, green)
- Subtitle: `{receivedCount} transactions`

**Card 2 (Sent):**
- Stats card component
- Icon: TrendingDown (14px), orange
- Label: "Sent"
- Amount: `{calculatedSentTotal}` (sum of all sent transactions with - prefix, orange)
- Subtitle: `{sentCount} transactions`

**3. Filter Tabs**
- Layout: `flex gap-2 mb-4`
- 3 buttons: "All", "Sent", "Received"
- Active tab: Gradient background, white text
- Inactive tab: Surface background #252220, gray text
- (See tertiary button component)

**4. Transaction List**
- Container: `space-y-3`
- Map through filtered `{transactions}` array based on active tab filter

**Each Transaction Card:**
- Card: `rounded-2xl p-4 transition-all hover:border-[#3C3733]`
- Background: #1C1A17, border: 1px solid #2C2926
- Layout: `flex items-center justify-between`

**Left Side:**
- Avatar: 40px = `{transaction.avatar}`
- Content:
  - Name: `font-semibold text-sm text-white` = `{transaction.userName}`
  - Note: `text-sm text-gray-300` = `{transaction.note}`
  - Time: `text-xs text-gray-500 mt-1` = `{transaction.timestamp}`

**Right Side:**
- Amount: `text-lg font-bold` = `{transaction.amount}`
  - Green if received (+ prefix)
  - Orange if sent (- prefix)
- Type label: `text-xs text-gray-500 capitalize` = `{transaction.type}` ("sent" or "received")

---

### 💳 WALLET PAGE

**Layout Structure:**
- Container: `max-w-md mx-auto py-6 px-4`

**COMPONENTS (TOP TO BOTTOM):**

**1. Page Title**
- `text-2xl font-bold text-white mb-6` = "Wallet"

**2. Balance Card**
- Identical to home page balance card but:
- Label: "PayFlow Balance"
- Amount: `{userBalance}` (display actual user balance)
- Subtitle: `text-white/60 text-xs mt-1` = "💳 FDIC Insured • Instant transfers"
- NO ACTION BUTTONS
- Margin bottom: 16px (mb-4)

**3. Mode Toggle**
- Layout: `flex gap-2 mb-6`
- 2 buttons (flex-1 each):
  - "Add Money" - Active by default
  - "Withdraw"
- Active: Gradient background, white text
- Inactive: Surface background, gray text
- Class: `flex-1 py-2.5 rounded-full text-sm font-semibold`

**4. Amount Input Card**
- Card: `rounded-2xl p-6 mb-4` with #1C1A17 background
- Label: `text-xs text-gray-500 text-center mb-2` = "Amount to add"
- Input section: `flex items-center justify-center mb-4`
  - Dollar sign: `text-3xl text-gray-500 mr-2`
  - Input: Large amount input (see component library)
- Quick amount buttons: `flex gap-2 justify-center`
  - 4 buttons: $20, $50, $100, $200
  - Class: `px-3 py-1 rounded-full text-xs font-medium`
  - Background: #252220, color: #9A9490

**5. Payment Methods Card**
- Card: `rounded-2xl p-4 mb-4` with #1C1A17 background
- Header: `text-xs text-gray-500 mb-3 uppercase font-medium` = "FUND FROM"
- List: `space-y-2`

**Each Payment Method:**
- Map through `{paymentMethods}` array (user's saved payment methods)
- Button: `w-full flex items-center gap-3 p-3 rounded-xl transition-all hover:bg-white/5`
- Background: #141210, border: 1px solid #2C2926
- Icon container: 32px square (w-8 h-8), rounded, colored background based on card type
  - Visa: #1A5AA6
  - Mastercard: #EB5A1E
  - Chase: #117A65
  - (Determine color from `{method.type}`)
- CreditCard icon: 16px, white
- Text: `text-sm text-white font-medium` = `{method.type} •••• {method.last4}`

**Add Payment Button:**
- Class: `w-full text-left p-3 text-sm font-medium transition-all hover:bg-white/5 rounded-xl flex items-center gap-2`
- Color: Orange #E8722A
- Plus icon: 16px
- Text: "Add payment method"

**6. Submit Button**
- Class: `w-full py-3 rounded-2xl font-semibold text-white text-sm`
- Background: Gradient
- Text: "+ Add"

---

### 👤 PROFILE PAGE

**Layout Structure:**
- Container: `max-w-md mx-auto py-6 px-4`

**COMPONENTS (TOP TO BOTTOM):**

**1. Profile Header**
- Layout: `text-center mb-6`

**Avatar Container:**
- Class: `relative inline-block mb-4`
- Avatar: 96px (w-24 h-24), border-2 with #2C2926 color
- Verification badge:
  - Class: `absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center border-2`
  - Background: Gradient
  - Border color: #0E0C0A (body background)
  - Icon: White checkmark (✓), 12px

**Name & Username:**
- Name: `text-2xl font-bold text-white mb-1` = `{currentUser.name}`
- Username: `text-sm text-gray-500` = `{@currentUser.username}`

**2. Stats Card**
- Card: `rounded-2xl p-4 mb-6` with #1C1A17 background
- Grid: `grid-cols-3`

**Each Stat Column:**
- Balance column: Left side = `{userBalance}` formatted
- Transactions: Center, bordered left & right with #2C2926 = `{transactionCount}` count
- Friends: Right side = `{friendsCount}` count
- Layout: `text-center`
- Number: `text-xl font-bold text-white`
- Label: `text-xs text-gray-500`

**3. Recent Activity Card**
- Card: `rounded-2xl p-4 mb-4` with #1C1A17 background
- Header: `font-semibold text-sm text-white mb-3` = "Recent Activity"
- List: `space-y-3`

**Each Activity Item:**
- Map through `{recentTransactions}` array (limit to 3-5 most recent)
- Layout: `flex items-center justify-between`
- Avatar: 36px (w-9 h-9) = `{transaction.avatar}`
- Content:
  - Note: `text-sm text-white font-medium truncate` = `{transaction.note}`
  - Time: `text-xs text-gray-500` = `{transaction.timestamp}`
- Amount: 14px, bold = `{transaction.amount}`
  - Green if received (+ prefix)
  - Orange if sent (- prefix)

**4. Friends Card**
- Card: `rounded-2xl p-4 mb-4` with #1C1A17 background
- Header: `font-semibold text-sm text-white mb-3` = `Friends ({friendsCount})`
- Layout: `flex gap-4`

**Each Friend:**
- Map through `{friendsList}` array (limit to 5 displayed)
- Layout: `text-center`
- Avatar: 44px (w-11 h-11), mb-1 = `{friend.avatar}`
- Name: `text-xs text-gray-400` = `{friend.name}`

**5. Preferences Card**
- Card: `rounded-2xl p-4` with #1C1A17 background
- Header: `font-semibold text-sm mb-3 uppercase text-gray-500` = "PREFERENCES"
- List: `space-y-3`

**Each Preference Row:**
- Layout: `flex items-center justify-between`

**Left Side:**
- Layout: `flex items-center gap-3`
- Icon container: `w-8 h-8 rounded-lg flex items-center justify-center`
  - Background: #252220
  - Icon: 14px, gray-400
  - Bell icon for notifications
  - Lock icon for private
- Label: `text-sm text-white`

**Right Side:**
- Toggle switch component (see component library)

---

## 7. INTERACTIVE STATES

### Hover States

**Card Hover:**
- Default border: `1px solid #2C2926`
- Hover border: `1px solid #3C3733`
- Transition: `transition-all`

**Card with Orange Hover:**
- Hover border: `1px solid rgba(232, 114, 42, 0.4)` (40% opacity orange)

**Navigation Hover (Inactive):**
- Default: `text-gray-400`
- Hover: `text-gray-200 bg-white/5`

**Quick Send Avatar Hover:**
- Badge opacity: 0 to 100
- Overall opacity: 80%

**Button Hover:**
- No specific hover state defined (buttons use active states)

**List Item Hover:**
- Background: Add `hover:bg-white/5`

### Active States

**Navigation Active:**
- Text: `text-[#E8722A]`
- Background: `bg-[#E8722A]/10` (10% opacity orange)

**Tab Active:**
- Background: `#E8722A`
- Text: `white`

**Tab Inactive:**
- Background: Transparent
- Text: `#6B6B6B`

**Toggle Active:**
- Background: `#E8722A`
- Knob left: `22px`

**Toggle Inactive:**
- Background: `#3A3633`
- Knob left: `2px`

### Focus States
- All inputs: `outline-none` (remove default outline)
- Custom focus states: NOT DEFINED (keep default behavior without outline)

### Disabled States
- Opacity: 30% (`disabled:opacity-30`)

### Transition Classes
- Most elements: `transition-all`
- Color only: `transition-colors`
- Opacity only: `transition-opacity`
- Duration: Default browser (~150-200ms, not specified)

---

## 8. RESPONSIVE BEHAVIOR

### Breakpoints
- Mobile: Default styles (below 768px)
- Desktop: `md:` prefix (768px and above)
- Large Desktop: `lg:` prefix (1024px and above)

### Navigation

**Top Navigation (Desktop Only):**
- Visibility: `hidden md:flex`
- Always visible at 768px+
- Sticky: `sticky top-0 z-50`

**Bottom Navigation (Mobile Only):**
- Visibility: `md:hidden`
- Only visible below 768px
- Fixed: `fixed bottom-0 left-0 right-0 z-50`
- Height: 64px
- Safe area padding: `pb-safe` (for iOS notch)

### Layout Changes

**Home Page Grid:**
- Mobile: `grid-cols-1` (single column, stacked)
- Desktop: `lg:grid-cols-3` (3 columns at 1024px+)
  - Left column: `lg:col-span-2` (2/3 width)
  - Right column: 1/3 width

**Content Width:**
- Mobile: Full width with px-4 padding
- Desktop: Centered with max-width constraint

**Sidebar (Quick Send + Recent):**
- Mobile: Stacks below main content
- Desktop: Side-by-side with main content

### Help Button Position
- Mobile: `bottom-20` (80px from bottom, above nav bar)
- Desktop: `md:bottom-8` (32px from bottom)

### Typography (No Changes)
- Font sizes remain consistent across breakpoints

### Spacing (No Changes)
- Padding and gaps remain consistent across breakpoints

---

## 9. TECHNICAL IMPLEMENTATION NOTES

### Required Packages
```json
{
  "lucide-react": "latest" // For icons
}
```

### ShadCN Components Used
- Avatar (from `./components/ui/avatar`)
- All other components are custom built

### Icon Usage (Lucide React)
- Import: `import { Home, Send, ... } from "lucide-react"`
- Usage: `<Home size={16} />` with specific size prop
- Never use default size, always specify

### Inline Styles vs Classes

**USE INLINE STYLES FOR:**
- All colors (backgrounds, borders, text colors with hex codes)
- Gradients
- Custom z-index values
- Any color that's not in Tailwind's default palette

**USE TAILWIND CLASSES FOR:**
- Spacing (padding, margin, gap)
- Sizing (width, height)
- Layout (flex, grid)
- Border radius
- Font sizes and weights
- Positioning
- Transitions

### Z-Index Layers
- Navigation: `z-50`
- Glow overlays: No z-index (default)
- Card content over glow: `z-10`
- Badge overlays: No z-index needed (absolute in relative container)

### Overflow Handling
- Balance card: `overflow-hidden` (to clip glow effect)
- Text truncation: `truncate` class (for long names/text)
- Flex containers: `min-w-0` on flex items to enable truncation

### State Management
```jsx
const [activeNav, setActiveNav] = useState("home");
const [activeTab, setActiveTab] = useState("friends");
const [pushNotifications, setPushNotifications] = useState(true);
const [privateByDefault, setPrivateByDefault] = useState(false);
const [amount, setAmount] = useState("0.00");
const [searchQuery, setSearchQuery] = useState("");
```

### Conditional Rendering
```jsx
{activeNav === "home" && <HomePage />}
{activeNav === "send" && <SendPage />}
// ... etc
```

### Data Structure Requirements (Use Actual User Data)

**IMPORTANT**: Do NOT use mock/static data. All data should come from actual user data sources.

**User Object:**
```javascript
{
  name: string,          // User's full name
  username: string,      // Username (without @ symbol in data, add @ in display)
  avatar: string,        // Avatar image URL
  balance: number,       // Current balance
  verified: boolean      // Whether user has verified badge
}
```

**Transaction Object:**
```javascript
{
  id: string,
  userName: string,      // Other party's name
  userAvatar: string,    // Other party's avatar
  action: string,        // "paid", "charged", "requested from", etc.
  amount: number,        // Transaction amount (positive number)
  isReceived: boolean,   // true if money received, false if sent
  note: string,          // Transaction note/message
  timestamp: string,     // Relative time like "2h ago", "1d ago"
  emoji?: string,        // Optional emoji badge
  reaction?: { emoji: string, count: number }, // Optional reaction
  heartCount: number,    // Number of hearts
  commentCount?: number, // Optional comment count
}
```

**Friend/Contact Object:**
```javascript
{
  id: string,
  name: string,          // Friend's name
  username: string,      // Friend's username
  avatar: string         // Friend's avatar URL
}
```

**Payment Method Object:**
```javascript
{
  id: string,
  type: string,          // "Visa", "Mastercard", "Chase", etc.
  last4: string,         // Last 4 digits of card
  color: string          // Brand color (#1A5AA6 for Visa, #EB5A1E for Mastercard, etc.)
}
```

**Data Fetching Notes:**
- `{userBalance}` - Current user's balance
- `{userName}` - Current user's display name
- `{@username}` - Current user's username with @ prefix
- `{transactions}` - Array of all user transactions
- `{friendsList}` - Array of user's friends/contacts
- `{quickSendContacts}` - Frequently contacted users (top 4-5)
- `{recentContacts}` - Recently transacted users
- `{paymentMethods}` - User's saved payment methods
- `{calculatedMoneyIn}` - Sum of received transactions
- `{calculatedMoneyOut}` - Sum of sent transactions
- `{transactionCount}` - Total number of transactions
- `{friendsCount}` - Total number of friends

---

## 10. CRITICAL DETAILS CHECKLIST

### Colors
- ✅ Body background: #0E0C0A
- ✅ Card background: #1C1A17
- ✅ Card border: #2C2926
- ✅ Surface: #252220
- ✅ Input background: #141210
- ✅ Primary orange: #E8722A
- ✅ Success green: #4ADE80
- ✅ Gradient: 135deg, #C85510 0%, #E8722A 60%, #F09040 100%

### Spacing
- ✅ Card padding: p-4 (16px)
- ✅ Balance card padding: p-6 (24px)
- ✅ Container padding: px-4 (16px)
- ✅ Gap between cards: gap-3 (12px)
- ✅ Gap between sections: gap-6 (24px)

### Border Radius
- ✅ Regular cards: rounded-2xl (16px)
- ✅ Balance card: rounded-3xl (24px)
- ✅ Inputs: rounded-xl (12px)
- ✅ Buttons/pills: rounded-full

### Typography
- ✅ Page titles: text-2xl font-bold
- ✅ Balance amount: text-4xl font-bold tracking-tight
- ✅ Card headings: text-sm font-semibold
- ✅ Body text: text-sm
- ✅ Timestamps: text-xs text-gray-500

### Effects
- ✅ Ambient glow on body
- ✅ Internal glow on gradient cards
- ✅ Hover border change on cards
- ✅ Orange active state on navigation
- ✅ Gradient buttons

### Icons
- ✅ Nav icons: 15px desktop, 20px mobile
- ✅ Stat icons: 14px
- ✅ Search icon: 16px
- ✅ Activity icons: 12px

### Navigation
- ✅ Top nav: 56px tall, hidden on mobile
- ✅ Bottom nav: 64px tall, mobile only
- ✅ Active state: Orange text + 10% orange background

### Layout
- ✅ Home: max-w-5xl, 3-column grid (2+1 split)
- ✅ Activity: max-w-2xl
- ✅ Other pages: max-w-md
- ✅ All: mx-auto px-4 py-6

---

## 11. COPY THIS PROMPT FOR CURSOR

When implementing in Cursor, use this exact prompt:

"Build a payment processor app called PayFlow using React and Tailwind CSS. Follow these specifications EXACTLY:

COLORS (use inline styles with these exact hex codes):
- Body: #0E0C0A
- Cards: #1C1A17 with 1px solid #2C2926 border
- Surface (tabs): #252220
- Input fields: #141210
- Primary orange: #E8722A
- Green (money in): #4ADE80
- Gradient: linear-gradient(135deg, #C85510 0%, #E8722A 60%, #F09040 100%)

Add ambient glow: fixed overlay with radial-gradient(ellipse 80% 50% at 50% 0%, rgba(180, 80, 20, 0.18) 0%, transparent 70%)

NAVIGATION:
Top nav (desktop only, 56px tall, sticky):
- Logo: 32px gradient square with rounded-xl corners, letter 'P', followed by 'PayFlow' text
- Nav items (left to right): Home, Send, Request, Activity, Wallet, Profile
- Icons: 15px, gap-2 with text
- Active state: text-[#E8722A] bg-[#E8722A]/10
- Inactive: text-gray-400, hover: text-gray-200 bg-white/5

Bottom nav (mobile only, 64px tall, fixed bottom):
- Background: #1C1A17, border-top: #2C2926
- Items: Home, Send, Activity, Wallet, Profile (NO Request)
- Icons: 20px, vertical layout with labels below
- Active: text-[#E8722A], Inactive: text-gray-400

Help button: Fixed bottom-20 md:bottom-8 right-8, 48px circle, #1C1A17 background, HelpCircle icon 20px

SPACING:
- Cards: rounded-2xl p-4
- Balance card: rounded-3xl p-6
- Container: max-w-5xl mx-auto px-4 py-6
- Gaps: gap-3 (12px) between cards

COMPONENTS:
1. Balance card: Gradient background with white radial glow overlay at top-right (radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.2) 0%, transparent 55%))

2. Stats cards (2 col grid): TrendingUp/Down icons (14px), amounts text-xl font-bold, labels text-xs

3. Activity feed: Cards with avatar (40px), user info, amounts (green if received with +, orange if sent with -)

Build 6 pages: Home (feed + sidebar), Send (search + list), Request (search + list), Activity (stats + filtered list), Wallet (balance + amount input + payment methods), Profile (avatar + stats grid + recent + friends + toggles).

DATA: Use ACTUAL user data - NO mock/static data. Pull from real data sources:
- User balance, name, username from current user object
- Transactions from user's transaction history
- Friends list from user's contacts
- Payment methods from user's saved cards
- Calculate totals (money in/out) from actual transactions

Use lucide-react for icons: Home, Send, TrendingDown (Request), Activity, Wallet, User (Profile), HelpCircle, TrendingUp, MessageCircle, Heart, CreditCard, Bell, Lock, Plus, ChevronRight, Search, Filter, ArrowRight, Check. Match the design system document EXACTLY - no variations."

---

## FINAL NOTES

This specification is COMPLETE and EXACT. Every measurement, color, and spacing value has been documented. When implementing:

1. Copy colors EXACTLY as hex codes
2. Use specified Tailwind classes for spacing
3. Match typography sizes precisely
4. Implement all hover/active states
5. Follow responsive breakpoints
6. Include all specified icons at correct sizes
7. Maintain component structure exactly
8. **USE ACTUAL USER DATA - NO static/mock data** (pull from real data sources)

DO NOT:
- Change any colors or create color variations
- Add custom spacing that's not specified
- Modify font sizes or weights
- Add additional visual effects
- Use hard-coded example data (like "$842.50", "Alex Johnson", "@alexj")
- Change border radius values
- Alter the layout grid structure

If Cursor deviates from ANY of these specifications, refer back to this document for the exact values.

This design system ensures a cohesive, professional fintech interface that matches the original PayFlow vision perfectly.
