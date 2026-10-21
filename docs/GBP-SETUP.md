# Google Business Profile setup for SevaCoin

Everything a Google Business Profile needs, drawn from the website. Values marked `[[TODO]]` are not on the site and were not invented: fill them from the business records before creating the profile. The NAP (name, address, phone) you choose here must then be copied character-for-character into the footer of `index.html`, the Organization block in its `<head>`, `llms.txt` and `docs/SECURITY.md`.

## Should SevaCoin have a profile at all?

A Business Profile is for businesses that serve customers at a location or in a service area. SevaCoin is a token project backed by a pain management network (sevahealthcare.com) in Tulsa, Dallas and New Mexico. Two sensible options:

1. **No separate profile for SevaCoin.** Keep the clinics' existing profiles (if any) and add sevacoin.com as a link in their descriptions. Simplest and avoids a profile with no physical premises.
2. **A profile for the organisation behind SevaCoin** at its registered office. Only if customers can visit or call there about SevaCoin.

`[[TODO: decide option 1 or 2]]`. The rest of this document assumes option 2.

## NAP (must match everywhere)

| Field | Value |
|---|---|
| Business name | SevaCoin `[[TODO: confirm; the site uses both "SevaCoin" and "SEVA Coin"]]` |
| Legal name | `[[TODO]]` |
| Street address | `[[TODO]]` |
| City / State / Postcode / Country | `[[TODO]]` |
| Phone (one format everywhere, e.g. +1 918 000 0000) | `[[TODO]]` |
| Public email | `[[TODO]]` |
| Website (UTM-tagged for GBP) | `https://sevacoin.com/?utm_source=google&utm_medium=organic&utm_campaign=gbp` |
| Map coordinates | `[[TODO: lat, long from Google Maps]]` |

## Categories

- Primary: `[[TODO: choose one]]`. Candidates Google offers: "Software company", "Non-profit organization", "Foundation", "Health consultant". There is no "cryptocurrency" category; pick what the legal entity actually is.
- Secondary: "Medical clinic" only if the profile is the clinic itself.

## Business description (750 characters max; this draft is 712)

SevaCoin is a healthcare blockchain token built to create healthcare equity. It supports the secure exchange of patient data, rewards people for taking part in wellness programmes, and gives the community a real say in how the health ecosystem is run. Transactions confirm in under three seconds, use Proof-of-Stake so they need 99% less energy than mining, and work anywhere in the world. SevaCoin is backed by a pain management network serving Tulsa, Dallas and New Mexico. Every holder will soon be verified as one real person through World ID, privately, so rewards and votes reach people rather than bots. Getting started takes three steps: choose a wallet, configure it with our guide, and get some SevaCoin. Learn more at sevacoin.com.

## Services to list

- Secure patient data exchange
- Wellness program incentives
- Community governance
- SevaWear medical apparel (scrubs, jackets, t-shirts) at sevawear.com

## Hours

`[[TODO]]`. The site promises "support 24/7 through sevahealthcare.com", which is a support claim, not opening hours.

## Attributes

- Online appointments / online estimates: not applicable
- Identifies as: `[[TODO]]`
- Accessibility: `[[TODO: from the premises]]`

## Photos checklist

- Logo: `assets/brand/favicon-512.png` (square, 512 px) or the light SVG `assets/brand/seva-coin-logo-light.svg`
- Cover: `assets/brand/og-image.jpg` (1200×630)
- Exterior and interior photos of the premises: `[[TODO]]`
- Team photo: `[[TODO]]`

## After creating the profile

1. Verify by postcard, phone or video, whichever Google offers.
2. Paste the NAP above into the website footer and schema (`LocalBusiness` replaces `Organization` once an address exists) and into `llms.txt`.
3. Add the profile URL to the `sameAs` list in the `<head>` JSON-LD.
4. Post one update a month (announcements from the site) to keep the profile active.
