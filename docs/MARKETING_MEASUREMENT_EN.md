# Public website campaign measurement

The website records page views, booking-link clicks, phone and WhatsApp clicks, and the first focus inside a customer form. The last non-direct campaign source, medium, name, content and term persist while navigating within a browser session. This release does not introduce separate first-touch and last-touch histories. Internal offer and event attribution remains separate.

Successfully stored requests create one conversion row in the same transaction as the request. Honeypots, duplicate retries and failed storage do not create extra conversions. A corrected request with different meaningful details is a new request.

The `public_marketing_events` and `lead_marketing` tables contain only approved measurement metadata. They exclude customer names, phone numbers, form text, complete query strings and per-click advertising identifiers such as `fbclid` and `gclid`. Dedicated fields can contain public Meta campaign, ad-set, ad and post object IDs. These IDs must be decimal strings of 1–32 digits; numeric JSON values, unresolved macros and other characters are discarded. Campaign labels retain their existing privacy restrictions. Do Not Track and Global Privacy Control suppress source fields and produce a `disabled` status in the saved-request snapshot. Existing visitor analytics are unchanged.

Detailed event and conversion measurement records older than 90 days are deleted during subsequent measurement or request activity. This is activity-driven cleanup, not a newly configured scheduled job. A separate sanitized `attribution_json` snapshot remains with the saved customer request for as long as that request is retained. It does not contain a visitor ID, customer contact details or form contents. All timestamps are server UTC.

The existing admin request-source column and details now show the platform, explicit medium, campaign and ad/post names and IDs. This is a narrow addition to the existing request views; no dashboard redesign is included. The authenticated dashboard returns this data as a `marketing` object and falls back to older `lead_marketing` rows where a request has no snapshot. Requests without recorded metadata show `unavailable`; privacy suppression shows `disabled`, rather than being presented as a known direct visit. These queries provide a starting point for a later reporting workflow:

```sql
-- Campaign visits and interactions during the previous 30 days.
SELECT campaign_source, campaign_medium, campaign_name, event_type,
       COUNT(*) AS events, COUNT(DISTINCT visitor_id) AS visitors
FROM public_marketing_events
WHERE created_at >= (unixepoch('now') - 30 * 86400) * 1000
GROUP BY campaign_source, campaign_medium, campaign_name, event_type;

-- Genuine saved requests, not client-reported success events.
SELECT campaign_source, campaign_medium, campaign_name, request_type,
       COUNT(*) AS saved_requests
FROM lead_marketing
WHERE created_at >= (unixepoch('now') - 30 * 86400) * 1000
GROUP BY campaign_source, campaign_medium, campaign_name, request_type;
```

Example campaign link:

`https://esoticaegypt.com/en/booking?utm_source=instagram&utm_medium=paid_social&utm_campaign=service_campaign`

Each organic post needs its own stable `postId` or `postName` tag, plus separate Facebook and Instagram source tags. Paid ads can use Meta's dynamic campaign/ad-set/ad object IDs in their dedicated parameters. `campaignSource` normalizes `fb` and `ig` to `facebook` and `instagram`. Paid versus organic is determined only from an explicitly supplied medium; an ID or Facebook referrer alone never proves a paid ad. Attribution is source information supplied by the tagged link, not cryptographic proof of a particular impression or spend.

The wire contract preserves `campaignSource`, `campaignMedium`, `campaignName`, `campaignContent`, `campaignTerm`, `campaignLanding` and `campaignReferrer`, and adds `campaignId`, `adsetId`, `adId`, `adName`, `adsetName`, `postId`, `postName` and `campaignStatus`. Status is one of `tagged`, `referrer`, `direct`, `disabled` or `unavailable`. Campaign fields must contain campaign labels only. Never put a customer name, email address or phone number in a UTM parameter.

## Booking requests and WhatsApp

New booking forms send `bookingMode=center|mobile` and a supported `carBrand`. Mobile requests require a service `region` and derive `serviceType=mobile-service`; they never invent a branch or confirmed date. Centre requests require a listed branch and service type. Model, model year, preferred date and preferred time are optional; supplied values are still validated. Clients without `bookingMode` retain the previous required-field contract.

A genuine stored booking returns a reference such as `ES-B-123`, based on the real saved request ID. Honeypots and duplicate retries never return a fabricated new reference. Staff see the same reference, and the metadata-only email alert includes the reference and campaign summary without customer contact details.

A WhatsApp click remains an interaction event, not a saved request or confirmed booking. A reference in a prefilled WhatsApp message can help staff match a conversation to a website request. The website cannot prove that a prefilled message was sent, received or confirmed without a separate incoming-message/CRM integration.
