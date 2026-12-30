> Historical release report. The current installation uses email-only verification. See README.md for current behavior and test commands.

# Khao Piyo Pro | Verification release

This ZIP builds on the previous Updated release. The earlier ZIP and private settings are unchanged. Open README.md first. The archive contains 286 code files, with a maximum of 245 lines per file. Dependency locks are generated JSON. The archive excludes installed dependencies, build caches and private environment files.

## What changed

- Individual and corporate registration, Google profile completion, sign-in, password reset and profile security share validation rules. Invalid fields show their own message. Password inputs use a single outer error border.
- New password registrations require email and SMS verification. Trusted Google identities skip the extra email step. A Khao Piyo password enables verified mobile login. Existing records have a completion flow. Admin sign-in requires an email code. Previous sessions require fresh authentication.
- Server-side expiry is 60 seconds per code. A fresh code is available on request after expiry, subject to quotas. Ticket and code signatures are stored server-side. One-time use and attempt counts are enforced in MongoDB. Phone changes require password confirmation and a code to the replacement number.
- Activation, security, customization, complaint and management alerts use the existing notification system. Keep automatic WhatsApp disabled as planned. The earlier management-only admin role, editable landing sections, weekday meal text, quotes, billing, delivery and renewal workflows remain included.

## Tests in isolation

- The final standalone MongoDB test passed 156 HTTP checks. A separate 155-check run passed on a MongoDB replica set. The one-minute run rejected a code after 60.11 seconds and allowed a new request. Two concurrent confirmations produced one success. Expiry, wrong attempts, reused codes, disabled accounts, provider failure, duplicate registration, phone replacement and old session rejection were exercised.
- Frontend lint and production build passed. PowerShell checks passed for menu setup, delivery generation and subscription and price validation. The SMS request format, provider rejection, admin SMTP adapter and notification routing were exercised with test doubles.
- Chrome covered 38 route visits, mobile navigation, role restrictions, two registration types, stacked Google controls and profile layouts at five widths, customer checkout, payment proof, staff review and activation. Device emulation cannot verify actual Google popup behavior on a phone.
- In the final isolated API run sampled successful password login requests took 105–465 ms and customization submissions took 13 ms. These local samples exclude network and real provider delays. They are not production guarantees.

## Before launch

Use a staging copy and verify your existing configuration, admin mailbox, Google origins, real SMS delivery to authorized Pakistani numbers, customer and admin receipt delivery, real mobile browsers, HTTPS, backup restoration, simultaneous traffic and worker operation. No live email, SMS, WhatsApp, external account creation or deployment was performed. Keep existing admin access available until you have confirmed the new email challenge works. See README.md for the required environment settings and repeatable commands.
