# 🎨 Premium Game UI Strategy: "Santa's Delivery"
**Design System for Mobile-First, Fixed-Canvas Puzzle Games**

## 1. Responsive Layout Strategy
**Goal:** Identical gameplay logic on all devices, with immersive visuals that never scroll.

- **Viewport Locking:** `fixed inset-0 overflow-hidden` prevents body scroll entirely.
- **Aspect Ratio Locking:** The logical game board (Map) maintains a fixed aspect ratio (e.g., 4:3) using `aspect-ratio` CSS or SVG `viewBox`.
- **Scaling Behavior:**
  - **Mobile:** Width matches screen width, height adjusts. If screen is too tall, background fills space.
  - **Desktop:** Canvas is centered with a max-width (e.g., `1024px`) so it feels like a "board" on a desk.
- **Layering:**
  - Layer 0: Atmospheric Background (Full screen)
  - Layer 1: Game Canvas (Centered, Scaled)
  - Layer 2: UI Overlay (Floating Elements, HUD)

## 2. Safe-Area Handling
Mobile devices (especially iPhones) have notches and home indicator bars.
- **Container:** `safe-area-inset` utility class (padding-top/bottom using `env(safe-area-inset-*)`).
- **Bottom Zone:** The bottom 20-30px is reserved. The "Start" button floats *above* this zone.
- **Top Zone:** Header elements have extra top padding to clear the notch.

## 3. Desktop Centering Behavior
- **Background:** High-quality gradient or pattern fills the *entire* browser window.
- **Game Board:** A clean "card" or transparent container centered via Flexbox (`items-center justify-center`).
- **Visual Anchor:** The board fits completely within `100vh` (minus UI padding). No scrolling required to see the whole map.

## 4. Button Placement Logic
- **Primary Action (Start Delivery):** 
  - **Position:** Bottom-Center (The "Thumb Zone").
  - **Style:** Large, floating pill-shape or wide bar. Shadowed to lift off the map.
  - **Logic:** Always visible.
- **Secondary Actions (Reset, Back):**
  - **Position:** Corners or adjacent to Primary in a smaller variant.
  - **Logic:** Less visual weight (Ghost or Outline variants).

## 5. Component Structure
```tsx
<GameContainer> (fixed inset-0)
  <BackgroundLayer />
  
  <GameCanvasWrapper> (absolute inset-0 flex-center pointer-events-none)
    <GameCanvas> (pointer-events-auto, aspect-ratio-4/3)
      <SantaMap />
    </GameCanvas>
  </GameCanvasWrapper>

  <UIOverlay> (absolute inset-0 pointer-events-none flex-col justify-between)
    <Header> (pointer-events-auto)
       <BackButton />
       <StatsStats />
    </Header>
    <Footer> (pointer-events-auto)
       <HintText />
       <PrimaryActionButton />
    </Footer>
  </UIOverlay>
</GameContainer>
```

---
**Visual Hierarchy:**
1. **The Map:** Brightest, highest contrast.
2. **Santa Character:** Animated, catches eye.
3. **Primary Button:** Large, green/red gradient, pulsing if ready.
4. **Stats:** Small capsules at the top, legible but unobtrusive.
