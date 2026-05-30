# FILLÉT - Fillet with Rice Delivery System

## Product Offering
**Single Product Focus**: Fillet with Rice (Base: $8.99)
- Delicious fillet served with perfectly steamed rice
- Customers customize by selecting:
  - **Sauce** (with images & pricing $1.25-$1.99): Teriyaki, Garlic Butter, Lemon Herb, Spicy Mayo, BBQ, or Honey Mustard
  - **Drink** (with images, size options & pricing $1.49-$3.49): Coke, Sprite, Iced Tea, Lemonade, Water, or Orange Juice
- Total order price: $11.73 - $14.47 (before delivery & tax)

## Aesthetic Stance
**iOS-Inspired Premium** — A refined, modern food delivery experience inspired by Apple's iOS design language. Features glassmorphism, smooth animations, clean typography, and premium interactions that feel native and intuitive.

## Typography
- **Display**: SF Pro Display (iOS system font) - Bold, clean, modern
- **Body**: SF Pro Text (iOS system font) - Readable, refined
- **Mono**: SF Mono - For pricing, order numbers, and data
- **Font smoothing**: -webkit-font-smoothing: antialiased
- **Letter spacing**: Tight tracking on headlines (-0.02em to -0.01em)
- **Font weights**: 400 (regular), 600 (medium), 700 (bold)

## Color Palette (iOS-Inspired)
- **Background**: Light Gray (#F2F2F7) - iOS light mode background
- **Card**: White with transparency rgba(255, 255, 255, 0.95)
- **Primary**: iOS Blue (#007AFF) - trust, action, CTAs
- **Secondary**: iOS Red (#FF3B30) - urgency, highlights
- **Accent**: iOS Green (#34C759) - success, confirmation
- **Muted Foreground**: Light Gray (#8E8E93) - secondary text
- **Border**: Subtle rgba(0, 0, 0, 0.08)

## Glassmorphism
- **Glass effect**: backdrop-filter: blur(20px) saturate(180%)
- **Translucent backgrounds**: rgba with 70-95% opacity
- **Applied to**: Header, cards, modals, overlays
- **Safari compatible**: -webkit-backdrop-filter support

## Layout Principles
- Mobile-first responsive design
- Generous whitespace (8px base unit)
- Rounded corners (1rem = 16px standard, 1.25-1.5rem for cards)
- Sticky glassmorphic header
- Full-screen modals and drawers
- Safe area insets for iOS devices

## Shadows (iOS-Style)
- **Soft layered shadows**: Multiple shadow layers for depth
- **Light shadows**: rgba(0, 0, 0, 0.04-0.12) opacity range
- **Blur radius**: 8px to 32px for different elevations
- **No harsh drop-shadows**: Soft, organic depth

## Component Patterns
- **Buttons**: 
  - Rounded (1-1.5rem border-radius)
  - Scale animation on press (transform: scale(0.95))
  - Shadow elevation on hover
  - Semibold text (600 weight)
  
- **Cards**:
  - Glass effect with backdrop-blur
  - Soft shadows for elevation
  - 1rem border-radius minimum
  - Subtle borders rgba(0, 0, 0, 0.08)
  
- **Selection States**:
  - 2px ring in primary color
  - Scale transform (1.02)
  - Checkmark badge with shadow
  - Smooth transitions (200ms cubic-bezier)

- **Icons**:
  - Rounded app icon style
  - Contained in colored backgrounds
  - Consistent sizing (w-10 h-10 for logos)

## Interaction Details
- **iOS-style buttons**: Active state with scale(0.95) transform
- **Smooth transitions**: cubic-bezier(0.4, 0, 0.2, 1)
- **Haptic-feel interactions**: Quick, responsive feedback
- **Slide animations**: Drawers slide in from edges
- **Backdrop blur**: Modals with blurred backgrounds
- **No sharp edges**: All interactive elements rounded

## Accessibility
- Font smoothing for retina displays
- High contrast ratios (WCAG AA compliant)
- Clear focus states
- Adequate touch targets (44x44px minimum)

## iOS Design Principles Applied
1. **Clarity**: Bold typography, ample spacing, sharp visuals
2. **Deference**: Content-first, UI fades into background
3. **Depth**: Layering with shadows and blur creates hierarchy
4. **Consistency**: Familiar iOS patterns and behaviors
