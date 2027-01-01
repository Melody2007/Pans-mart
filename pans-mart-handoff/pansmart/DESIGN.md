# Pans Mart – Design Spec

A marketplace app for pharmacy faculty students to list and buy from each other's businesses (replaces WhatsApp group posts). Mobile first, artboards are 390 px wide.

## Instructions for the coding agent
- Rebuild the UI only. Keep my existing navigation, state and data logic.
- Build the shared components below first, then one screen at a time, matching the screenshots in `/screens`.
- Use the files in `/assets` for the logo and illustrations. Do not redraw them.
- All sample text (Business name, ₦ price, ₦0.00, counts of 0, chat messages, recent searches) is placeholder: bind it to real data.

## Colour tokens
| Token | Hex | Use |
|---|---|---|
| primary | #660D2E | buttons, active nav, links, focus border |
| bg | #FDFBF5 | screen background (Login, Forgot Password use #FFFFFF) |
| surface | #FFFFFF | cards, fields, nav bar |
| text | #2A0F19 | headings, body |
| text-muted | #5E4A52 | subtitles, captions (caption small text #6B5A60) |
| border | #D9C9CF | outlined buttons, chips |
| field-border | #B9A5AD | input default border |
| divider / card-border | #E4D6DB / #EFE3E7 | hairlines, card outlines |
| badge | #C62828 | unread dot on bell |
| danger | #B3261E | Log out |
| tint-pink / amber / lilac / mint | #F6E7EC / #FFF1D9 / #E8E4FA / #E3F1E6 | listing thumbnail backgrounds |
| banner-cream | #FBF1DD | Buyer dashboard and Purchase illustration cards |
| status-success | bg #DDF1E3, text #1B5E20 | "Ready for pickup" |
| status-pending | bg #FFE9BF, text #7A4A00 | "Pending" |
| unread-row | #FBF1F4 | unread notification background |

## Typography (Inter, weights 400 to 800)
- Screen title H1: 28 to 32 / 800 (Welcome 32, Login/Forgot 28, in-app headers 22 to 26)
- Section header H2: 18 / 700
- Body: 15 to 16 / 400 to 500
- Caption: 12 to 13
- Buttons: 16 / 700 (small buttons 14 / 700)

## Shape and spacing
- Screen side padding 20 (24 on Welcome, Login, Forgot)
- Radius: buttons and fields 14 to 16, cards 20, banners 24, chips 20, avatars fully round
- Minimum tap target 44 x 44, primary buttons 56 high
- Contrast: body text at least 4.5:1, icons and borders at least 3:1

## Components
- **Primary button:** burgundy fill, white label, 56 high, full width. **Ghost button:** transparent, 1.5 px burgundy border and label. **Small button:** 44 high, 14 px label.
- **Text field:** 52 high, 1.5 px #B9A5AD border, leading 20 px outline icon, label above. Focus: 2 px burgundy border and icon.
- **Chip:** 40 high, pill. Selected = burgundy fill with white text.
- **Listing card:** white, 20 radius, 112 px tinted thumbnail with logo placeholder, save (bookmark) button top right, business name 15/600, category 13 muted, price 15/700 burgundy.
- **Metric card:** white card, 13 muted label, 26/800 number.
- **Bottom nav (84 high):** Home, Explore, centre "+" circular button (56, raised 22 px), Chats, Profile. Active item is burgundy and bold.
- **Switch:** 46 x 26 pill, burgundy when on, #8C7A82 when off.
- **Status pill:** 12/700, 10 radius, colours from the status tokens.
- **Chat bubbles:** sent = burgundy with white text, received = white card; large radius with one 4 px corner.

## Screens and illustrations
| Screen | Illustration (in /assets/illustrations) | Notes |
|---|---|---|
| Welcome | welcome-fly.jpg | logo, 3 pagination dots, Get Started, I already have an account, Skip |
| Log In | login-pair.jpg | email focus state, password eye toggle, Forgot password, Continue with Google (replace the "G" with the official Google mark) |
| Home | home-skate.jpg, home-chat.jpg | search + filter, chips, "List your business" banner, Recent listings, Chat with sellers card, bottom nav |
| Forgot Password | forgot-lock.jpg | email, Send reset link |
| My Profile | profile-ribbon.jpg | avatar, Edit profile, Buyer dashboard, **Become a seller** button, menu rows, Log out |
| Explore | explore-cart.jpg | marketplace grid, Fresh listings |
| Seller Dashboard | dashboard-highfive.jpg | metrics, listings with on/off switch, recent orders |
| Buyer Dashboard | purchase-cart.jpg | metrics, your orders, saved items |
| Chat | none | listing context card with Buy now, message bar |
| Search | search-picnic.jpg | recent searches, popular categories |
| Purchase | purchase-cart.jpg | quantity stepper, pickup or delivery, meeting point, payment, total, Place order |
| Notifications | dashboard-highfive.jpg | filter chips, Today / Earlier groups, unread dots, Mark all read |

## Brand
- Logo: burgundy "P" mark in `assets/brand/logo-burgundy.png` (transparent background). White version provided for dark surfaces.
- Wordmark next to the logo: "Pans Mart", Inter 800, burgundy.
