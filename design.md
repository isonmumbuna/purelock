# PureLock Mobile App Design

## Overview

PureLock is an offline-first pornography blocker designed for iOS and Android. The app protects users from explicit content through five independent protection layers, all operating locally on the device without requiring internet connectivity or cloud services.

**Design Philosophy:** The app should feel like a first-party iOS app with clean, minimal UI that conveys security and trust. All interactions must be intuitive and require minimal cognitive load. The app prioritizes privacy, reliability, and ease of use.

**Target Orientation:** Portrait (9:16) | **One-handed usage priority**

---

## Screen List

1. **Onboarding Flow** — First-time setup and protection activation
2. **Dashboard** — Main screen showing protection status and statistics
3. **Statistics** — Detailed activity logs and blocked content history
4. **Safe Browser** — Built-in browser with enforced safe search
5. **Settings** — Configuration, password management, and protection layers
6. **Accountability Mode** — Setup and management of accountability partner
7. **Focus Mode** — App blocking and distraction prevention
8. **Lock Screen** — Password/biometric authentication

---

## Primary Content and Functionality

### 1. Onboarding Flow

**Purpose:** First-time setup and user education about protection layers

**Content & Layout:**
- Welcome screen with app icon and tagline
- Five slides explaining each protection layer (DNS, keywords, AI images, app blocking, safe browser)
- Setup password screen with strength indicator
- Option to enable biometric authentication
- Option to invite accountability partner
- Final activation screen with protection status

**Functionality:**
- Swipeable card interface for layer education
- Password validation with strength meter
- Biometric enrollment (Face ID / Fingerprint)
- Skip accountability setup option
- One-tap activation to enable all protections

---

### 2. Dashboard (Home Screen)

**Purpose:** Real-time protection status and quick access to key features

**Content & Layout:**
- **Status Card** (top): Large visual indicator showing "Protection Active" / "Protection Inactive" with color coding (green = active, red = inactive)
- **Today's Statistics** (middle): Grid showing:
  - Blocked Sites (count)
  - Blocked Searches (count)
  - Filtered Images (count)
  - Blocked Apps (count)
- **Quick Actions** (bottom): Four buttons:
  - View Statistics (→ Statistics screen)
  - Protection Settings (→ Settings)
  - Focus Mode (→ Focus Mode)
  - Accountability Partner (→ Accountability Mode)
- **Status Indicators**: Small badges showing which protection layers are active

**Functionality:**
- Real-time update of statistics as content is blocked
- Tap status card to view detailed protection info
- Pull-to-refresh to sync statistics
- Visual feedback when protection is toggled
- Haptic feedback on interactions

---

### 3. Statistics Screen

**Purpose:** Detailed activity history and blocked content analysis

**Content & Layout:**
- **Time Period Selector**: Tabs for Today, This Week, This Month, All Time
- **Summary Cards**: Total blocked items by category:
  - Websites (with top 5 blocked domains)
  - Search Queries (with top 5 keywords)
  - Images (with count and confidence scores)
  - Apps (with app names)
- **Activity Timeline**: Chronological list of blocked events with:
  - Timestamp
  - Content type (website/search/image/app)
  - Blocked item name
  - Reason for block
- **Export Button**: Share statistics report (privacy-safe)

**Functionality:**
- Swipe between time periods
- Tap blocked item to see details
- Search/filter activity by type
- Scroll through timeline
- Haptic feedback on interactions

---

### 4. Safe Browser

**Purpose:** Built-in browser with enforced filtering and safe search

**Content & Layout:**
- **Address Bar** (top): URL input with "https://" prefix, search icon
- **Safe Search Badge**: Always-visible indicator showing "Safe Search: ON"
- **Web Content Area** (main): Rendered webpage with:
  - Automatic image filtering
  - Blocked domain detection
  - Keyword filtering on page content
- **Browser Controls** (bottom):
  - Back button
  - Forward button
  - Refresh button
  - Bookmarks button
  - Settings button
- **Blocked Content Overlay**: Modal showing what was blocked and why

**Functionality:**
- Type URL or search query
- DNS blocking intercepts adult domains
- Keyword filtering scans search queries
- AI image detection blurs/blocks explicit images
- No incognito mode
- No private browsing
- Auto-enable safe search on Google/Bing
- Haptic feedback on navigation
- Bookmark management (local)

---

### 5. Settings Screen

**Purpose:** Configuration of protection layers, password, and app behavior

**Content & Layout:**
- **Protection Layers** section:
  - Toggle: DNS Website Blocking
  - Toggle: Keyword Search Filtering
  - Toggle: Image Detection
  - Toggle: App Installation Blocking
  - Toggle: Safe Browser Enforcement
- **Security** section:
  - Change Password button
  - Enable/Disable Biometric
  - Disable Protection (with 24-hour delay warning)
- **Accountability** section:
  - Invite Accountability Partner
  - View Partner Status
  - Remove Partner
- **Data & Privacy** section:
  - Clear Statistics
  - Export Activity Report
  - About & Version

**Functionality:**
- Toggle each protection layer independently
- Password change with old password verification
- Biometric setup/removal
- 24-hour delay confirmation for disabling protection
- Accountability partner management
- Clear all statistics with confirmation
- Export report as JSON/PDF

---

### 6. Accountability Mode

**Purpose:** Allow a trusted friend to set/manage the protection password

**Content & Layout:**
- **Setup Screen**:
  - Input partner's phone number or email
  - Send invitation code
  - Partner receives code and confirms
  - Partner sets password (only they know it)
  - Confirmation screen showing partner is linked
- **Status Screen**:
  - Partner name and contact
  - Last activity timestamp
  - Option to remove partner (requires partner confirmation)
  - Partner can view activity reports

**Functionality:**
- Generate unique invitation codes
- Validate partner confirmation
- Partner sets password independently
- Sync password with partner device (if backend enabled)
- Partner can view activity logs
- Remove partnership with mutual confirmation

---

### 7. Focus Mode

**Purpose:** Block distracting apps for a set duration

**Content & Layout:**
- **Duration Selection** (top):
  - Buttons: 30 min, 1 hour, 3 hours, Custom
  - Custom input field for hours/minutes
- **App Selection** (middle):
  - List of installed apps with toggle switches:
    - Social media (TikTok, Instagram, Facebook, Snapchat)
    - Video streaming (YouTube, Netflix, etc.)
    - Gaming apps
    - Custom apps (user can add)
- **Active Focus Session** (during):
  - Countdown timer
  - "Focus Mode Active" banner
  - Blocked apps show "App blocked during focus mode"
  - Pause button (requires password)
  - Cancel button (requires password)

**Functionality:**
- Select apps to block
- Choose duration
- Start focus session
- Real-time countdown
- Block app launches with modal
- Require password to pause/cancel
- Haptic feedback when blocked

---

### 8. Lock Screen

**Purpose:** Authenticate user before accessing settings or disabling protection

**Content & Layout:**
- **Password Entry**:
  - Numeric or alphanumeric input
  - Dots/asterisks for privacy
  - Clear button
  - Submit button
- **Biometric Option**:
  - "Use Face ID" or "Use Fingerprint" button
  - Fallback to password if biometric fails
- **Error State**:
  - Red highlight on incorrect password
  - Attempt counter (e.g., "2 attempts remaining")
  - Lockout after 5 failed attempts (5-minute delay)

**Functionality:**
- Validate password against stored hash
- Biometric authentication (Face ID / Fingerprint)
- Attempt limiting with lockout
- Haptic feedback on success/failure
- Auto-dismiss after successful auth

---

## Key User Flows

### Flow 1: First-Time Setup
1. User launches app → Onboarding screen
2. Swipe through 5 protection layer explanations
3. Create password (with strength validation)
4. Optional: Enable biometric
5. Optional: Invite accountability partner
6. Tap "Activate Protection"
7. Dashboard shows "Protection Active"

### Flow 2: Viewing Statistics
1. User on Dashboard
2. Tap "View Statistics" button
3. Statistics screen loads with today's data
4. Swipe to "This Week" tab
5. Scroll through activity timeline
6. Tap blocked item for details
7. Tap back to return to Dashboard

### Flow 3: Using Safe Browser
1. Dashboard → Tap "Safe Browser" (or tab)
2. Address bar shows "Search or type URL"
3. User types search query
4. Keyword filter checks query
5. If safe: search results load with image filtering
6. If blocked: overlay shows "Search blocked for explicit keywords"
7. User can navigate back or try different search

### Flow 4: Disabling Protection (with 24-hour delay)
1. Dashboard → Settings
2. Tap "Disable Protection"
3. Password required → Enter password
4. Warning modal: "Protection will disable in 24 hours"
5. Confirmation: "Disable Protection" button
6. 24-hour countdown begins
7. User must confirm again after 24 hours to fully disable
8. Dashboard shows "Protection disabling in 23:45:30"

### Flow 5: Focus Mode Activation
1. Dashboard → Tap "Focus Mode"
2. Select apps to block (TikTok, Instagram, YouTube)
3. Choose duration (1 hour)
4. Tap "Start Focus Session"
5. Countdown timer starts
6. If user tries to open Instagram: "App blocked during focus mode" modal
7. Tap "Pause Focus Mode" → Password required
8. After 1 hour: Focus mode ends, apps available again

---

## Color Choices

**Brand Identity:** Trust, security, protection, discipline

| Color | Hex | Usage |
|-------|-----|-------|
| **Primary** | `#0A7EA4` | Buttons, active states, accents |
| **Success** | `#22C55E` | Protection active, positive states |
| **Warning** | `#F59E0B` | Caution states, 24-hour delays |
| **Error** | `#EF4444` | Protection inactive, blocked states |
| **Background** | `#FFFFFF` (light) / `#151718` (dark) | Screen backgrounds |
| **Surface** | `#F5F5F5` (light) / `#1E2022` (dark) | Cards, elevated surfaces |
| **Foreground** | `#11181C` (light) / `#ECEDEE` (dark) | Primary text |
| **Muted** | `#687076` (light) / `#9BA1A6` (dark) | Secondary text, hints |
| **Border** | `#E5E7EB` (light) / `#334155` (dark) | Dividers, borders |

---

## Typography

- **Headings**: System font, bold, 24-28px
- **Subheadings**: System font, semibold, 18-20px
- **Body**: System font, regular, 14-16px
- **Labels**: System font, medium, 12-14px
- **Monospace**: For statistics and codes

---

## Interaction Patterns

- **Press Feedback**: Scale 0.97 + haptic light impact
- **Toggle Feedback**: Haptic medium impact
- **Success**: Haptic success notification
- **Error**: Haptic error notification
- **Navigation**: Slide transition (left-to-right for back)

---

## Accessibility

- Minimum touch target: 44×44pt
- Color contrast: WCAG AA (4.5:1 for text)
- All interactive elements have labels
- Support for VoiceOver (iOS) and TalkBack (Android)
- Haptic feedback as supplement, not primary feedback

---

## Performance Optimization (Low-End Devices)

- Lazy load statistics data
- Debounce search queries
- Cache blocked domains in memory
- Minimize re-renders with React.memo
- Use FlatList for long lists (not ScrollView)
- Compress images before storage
- Batch database writes

---

## Data Storage (All Local)

- **AsyncStorage**: User preferences, settings, passwords (hashed)
- **SQLite**: Statistics, activity logs, blocked items history
- **File System**: Blocklists (domains, keywords), AI model weights
- **Secure Store**: Passwords, biometric keys, accountability tokens

---

## Future Enhancements

- Weekly discipline reports with charts
- Habit streak tracking
- Community accountability features
- Screen time analytics
- Custom blocklists per app
- VPN-free DNS filtering
- Real-time threat detection
