# Khao Piyo Pro

Open this folder in Visual Studio Code. Use Node.js 24 and npm. The customer-facing KHAAO PYEEO branding is preserved.

## Review plans locally on Windows

Run the following from PowerShell on the development machine. The existing QA launcher uses the test database and browser cache on E.

~~~powershell
Set-Location "E:\WEB\Khao Piyo Pro"
.\Run-KhaoPiyo-E.cmd preview
~~~

Keep the terminal open. Three separate Chrome windows open with temporary admin, corporate and individual sessions. Use only sample data and a dummy proof image. This mode uses temporary MongoDB, simulated authentication and no email delivery. Close all preview windows to discard the preview. Use the normal development servers only when you intend to work with the database configured in backend/.env.

1. Edit a plan under Plans & Menus. Check the cover, features and weekday food selectors. Switch to four weeks and change a dish in week 2. Preview and save.
2. Refresh the customer catalogue. Preview a menu, open the plan, switch duration and inspect each week. Try Buy Now and Add to Cart separately.
3. In the corporate window compare 9 and 10 people. This preview has a sample 10% discount starting at 10 people.
4. Submit a test order and dummy payment proof. Open Payments as admin, review and verify. Refresh the customer subscription and schedule pages. Edit a plan and verify that the existing purchase keeps its original price and dishes.

## Before publishing the new catalogue

The example schedules exist only in the preview. Older typed meal lists do not identify food records. Add missing dishes in Food Items, then review each existing plan in Plans & Menus. Exact dish names can be suggested in weekday order. Confirm or correct each selection. A complete menu requires five available dishes or four weeks of five choices. The same dish may appear on multiple days. Confirm prices and preview before saving. Incomplete plans stay out of the storefront. Prepare these records before switching customer traffic to the new workflow.

## One free Render service for the website and API

1. Use a private GitHub repository with render.yaml, backend and frontend at its root. Git ignores private .env files. Never upload those files, dependency folders or test data.
2. Use an Atlas Free database. Back up the existing data. A fresh database starts empty. To retain settings, use your existing Atlas database and matching encryption key. A localhost database cannot be reached from Render.
3. In Brevo verify your sender and enable transactional mail. Generate a Brevo API key, separate from the SMTP password. Render Free blocks Gmail SMTP. Keep these variables empty locally to use saved SMTP. With Brevo configured, email uses the HTTPS API and the business name in place of the embedded logo.
4. In Render select New > Blueprint and connect the private repository. Review the single Free service. Supply MONGODB_URI, JWT_SECRET, EMAIL_ENCRYPTION_KEY and GOOGLE_CLIENT_ID from your backend configuration, plus BREVO_API_KEY and BREVO_SENDER_EMAIL. Keep credentials in Render. Never paste the whole backend environment into the frontend.
5. Allow the service's outbound IP ranges in Atlas Network Access. Redeploy after updating access if needed. The service sets the frontend address automatically. Do not copy a local FRONTEND_URL or PORT.
6. Add the exact https://...onrender.com origin to the Google web client under Authorized JavaScript origins. Visit /api/health on that domain, check database connected, and test customer login, admin email codes, test email and a request before sharing. Share only the public URL. Admin access still needs an admin account.
7. Free instances sleep after inactivity. Background work resumes on wake. Keep backups and monitor email limits. This setup is for a demonstration or pilot.

## Landing page settings

Open Admin → Website Settings. Under Business Contact Details, enter the public WhatsApp Number separately from the Contact Number. Use 03XX XXXXXXX or +92 3XX XXXXXXX. Save Settings and reload the landing page. Contact Us displays the saved number. Tapping the link opens WhatsApp and leaves sending to the visitor. Clear the WhatsApp field to hide the link.

Under Social Media Links, choose Add Facebook, Add Instagram or Add Social Link. Paste the full https:// address of each public profile. Save Settings. The links appear in About Us. Edit existing rows to change destinations or remove a row and save to hide it.

## Alternative deployment on separate hosts

1. Reserve two HTTPS addresses for the web app and API. Use Node 24. Keep both private .env files outside the upload and set variables using the hosting controls.
2. Back up MongoDB. Use the existing database and encryption key to retain the saved contact, SMTP and account settings. Check database network access from the API host. Startup runs the subscription expiry sweep.
3. Deploy the backend folder as one persistent Node service. Set MONGODB_URI, JWT_SECRET, EMAIL_ENCRYPTION_KEY, GOOGLE_CLIENT_ID, NODE_ENV=production and FRONTEND_URL to the exact web origin without a trailing slash. Use the port supplied by the host. Keep SMS_VERIFICATION_ENABLED=false. Allow outbound SMTP.
4. Install with npm ci --omit=dev and start with npm start. Check that /api/health reports the database as connected.
5. Set VITE_API_BASE_URL to the API HTTPS address ending in /api and VITE_GOOGLE_CLIENT_ID to the matching public client ID. Keep VITE_GOOGLE_OPTIONAL_PASSWORD=false. Add the exact web origin to the Google OAuth client's authorized JavaScript origins.
6. Build in frontend with npm ci --include=dev followed by npm run build. Publish only dist with the SPA fallback. Rebuild after changing any VITE variable. Keep Google sign-in popups allowed.
7. Before accepting orders, check admin email codes, Google login, customer registration, a test request, email delivery and the public links on a phone. The qa directory is for local testing only.

## Configure locally

1. Extract into a new folder. Keep the original project and private environment files safe.
2. Place your original backend configuration at `backend/.env` and your original frontend configuration at `frontend/.env`. The .env.example files list the names. Keep all credentials out of source control. Only public configuration belongs in VITE_ variables.
3. Keep MONGODB_URI, JWT_SECRET and EMAIL_ENCRYPTION_KEY unchanged for your existing database, sessions and stored SMTP settings. Test on a staging copy of your data before switching the application to production.
4. For Google, the public VITE_GOOGLE_CLIENT_ID must correspond to GOOGLE_CLIENT_ID on the backend. Include the exact frontend origin in the OAuth client settings. FRONTEND_URL should match that origin, normally http://localhost:5173. VITE_API_BASE_URL normally ends in /api.
5. Start MongoDB if you use a local instance. Allow the application user to create indexes. Use a replica set or Atlas for transactional multi-document writes. Existing data is not migrated by these setup steps. Starting the application runs the existing scheduled expiry process.

## Before your first sign-in

Keep the included package.json and package-lock.json in each folder. Restore only your private environment values. Never replace the new source or dependency files with older copies. Restart the backend after editing its environment. Earlier sessions will require a new login.

### Email

Every admin login requires a one-minute email code. It goes to the email on the individual admin account. The sender normally comes from your enabled MongoDB SMTP settings. Keep the existing encryption key. For a new installation or if saved SMTP is inaccessible, set ADMIN_SMTP_USER and ADMIN_SMTP_PASSWORD in backend/.env to a Gmail sender and its app password. This override only sends admin sign-in codes. Clear both after testing saved SMTP if you want to use it for admin codes too. Ensure you can read the admin mailbox before switching.

Customer codes, recovery links, receipts and alerts use Admin → Website Settings → Email Settings. Enable SMTP and send a test to your inbox. For Gmail use smtp.gmail.com with port 465 and secure enabled, an authorized sender, its full email as username and its app password. Never use your ordinary Google password. If you cannot receive an admin code, check the recipient account, sender configuration, spam and provider logs. No default code is provided.

### Email-only verification

SMS_VERIFICATION_ENABLED defaults to false. Leave it unset or false in backend/.env. No SMS provider or balance is needed. Adding a provider key alone cannot enable SMS. The dormant adapter is for Twilio. SendPK is not integrated. Changing the environment requires restarting the backend.

- New individual and corporate accounts created with a password require a six-digit email code. A verified Gmail or Google Workspace identity can activate directly after profile completion. Other Google email addresses may require email verification.
- Existing customers can sign in with email and password or a linked Google account. Returning customers are never asked for a phone number at sign-in while SMS is disabled. New Google customers see the email from their selected account and can add a separate Khao Piyo password if desired. A Google-only user can set a password later using the email recovery link. New profiles still need a delivery contact. If an old verification screen is open, restart sign-in.
- Use 11 local digits starting with 03. The app checks format and uniqueness, and does not verify SIM ownership. A contact number cannot be used to sign in unless it was previously verified. Changing the contact requires the current password and a code sent to the existing account email. The replacement number is unverified.
- Admin sign-in still requires an email code. Codes expire 60 seconds after issuance, including delivery time. Five incorrect attempts exhaust the code. After the countdown, use Resend code. Pending verification closes after 30 minutes. The password recovery link has its own expiry.
- Keep the saved SMTP configuration enabled for customer codes. Test from a separate inbox before public launch. Do not share OTPs or secrets.

## Start the application

From the root, in one terminal run

```powershell
cd backend
npm ci
npm run dev
```

In a second terminal from the root run

```powershell
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173 and check http://localhost:5000/api/health for the connected database status. Use your configured ports if different. On Windows, npm.cmd also works if PowerShell blocks npm.ps1. For a production frontend build run `npm run build` in frontend. For the backend without nodemon run `npm start` in backend.

## First use

- Use an existing administrator. For an empty database only, run `node src/scripts/createAdmin.js` inside backend to create one interactively. No default admin password is shipped.
- Set up food categories and available dishes. In Plans & Menus, select the weekday schedule and set weekly or monthly prices. A monthly term spans 28 days and 20 weekday meals. Week 1 starts on activation day.
- New individual and corporate plan orders retain their price and meal names at checkout. Verify proof once in Payments to activate all included plans. Rejecting proof allows resubmission. Only older orders without a stored schedule still need manual menu assignment after verification.
- Custom requests retain the separate quote and approval process in Customization.
- Generate deliveries in Admin → Deliveries. A verified payment, active subscription, date within the term and valid meal are required. End dates are exclusive. Renewals create a new subscription period and keep expired records.

## Repeat verification

On this E-drive installation run the following commands in PowerShell. The local launcher uses isolated MongoDB test data under E:/WEB/KhaoPiyo-QA-Data. It also needs a working Chrome installation and PowerShell 7.

```powershell
cd "E:\WEB\Khao Piyo Pro"
.\Run-KhaoPiyo-E.cmd all
```

Use browser instead of all for just the browser suite and its API prerequisites. For a fresh installation use npm ci inside qa and run npm test. A fresh setup may download the MongoDB binary. Google, email and WhatsApp are simulated. Tests check that email-only flows attempt zero SMS messages. The separate offline sender test also exercises the optional SMS adapter with a fake provider. It never sends a real SMS.

## Admin and customer alerts

1. Keep the working backend and frontend environment values. Check the new verification settings above. Test first on a copy of the database. Ensure that the active admin accounts have the intended private sign-in email addresses. Every active admin receives customer details.
2. In Admin → Website Settings → Email Settings, check that SMTP is enabled and send a test to a mailbox you control. Keep EMAIL_ENCRYPTION_KEY unchanged. An SMTP test checks outgoing mail. To verify routing, submit a customization with a separate customer account and check both inboxes.
3. In Notifications & WhatsApp, keep customer email updates on and automatic WhatsApp off. Expand Recent messages and click Refresh to inspect the queue. The customer toggle applies to ordinary customer updates. Admin and security mail still require working SMTP. No Zapier connection is used.
4. Check the customer message titled “Customization request submitted” and staff message titled “New Customization Request Received”. Staff recipients are read from active administrator accounts at dispatch. Business Email is a public contact address. Changing that field does not change the login address. When replacing an administrator, disable the old account and verify the new account. Existing jobs associated with a disabled admin are skipped.
5. The Chat with customer button opens a manual WhatsApp conversation. The Review button points to FRONTEND_URL. A localhost link in a mobile email only works if the website runs on that same device. For phone access, configure a reachable site URL and matching OAuth origins.
6. The admin bell records successful account and management actions. Give each staff member a separate account. A shared password means activity can only be attributed to the account. On unfamiliar activity, check the affected record and use password recovery to invalidate earlier application sessions. A login from an already linked Google account may also require reviewing that Google account.
7. On Login or Register, tap the Google icon in the center of the form. Password login remains available.

## Daily workflow

- Type each weekday meal on the Customization page. A corporate plan requires at least three people. Use Edit as new request to revise a menu while preserving history. Approval with a price creates a payable subscription. A quote alone leaves the request awaiting a decision. Existing active direct plans must finish before another direct approval.
- Review payment proof under Payments. Only verified active plans in their date range qualify for deliveries. Adjust the term dates before reactivating an expired subscription. Expiry runs at startup and hourly. Generate weekday deliveries from Deliveries.
- Use the bell for recent activity and Complaints for replies. A signed-in admin is restricted to management. Use a separate customer account for checkout.
- In Website Settings open Landing page editor. Upload, remove or restore images. Save after the preview changes. For a plan button use the path of a configured, active plan. Check public links after renaming or removing plans.

## Hosting checklist

Publish the frontend dist output after setting VITE_API_BASE_URL to the HTTPS API origin ending in /api. SPA fallback files are supplied for Netlify and Vercel. Deploy backend separately to a persistent Node host with MongoDB, outbound SMTP and HTTPS access. Set FRONTEND_URL to the exact production frontend origin without a trailing slash. Update Google authorized origins as well. Keep API secrets in the host environment. A frontend-only deployment will not run the API or workers.

Use a single backend instance initially for live bell updates. Allow unbuffered streaming for /api/alerts/events. Notifications are persisted, but live signals are process-local. Multi-instance hosting needs a shared event transport. Use a replica set, backups, monitoring and access controls. Test on staging before switching DNS.


## Optional future WhatsApp setup

Use Website Settings > Notifications & WhatsApp > Automatic admin WhatsApp alerts. Choose topics and Save notifications. This replaces the old environment switch. On first upgrade automatic sending stays off until an admin opts in. The switch works even before provider setup. Delivery needs the server credentials and an approved template. The public chat link works independently.\n

1. In Admin → Website Settings → Business Contact Details, save the public Contact Number and the WhatsApp Number separately. Use an international recipient number such as +92 followed by the number without its leading zero. The WhatsApp field also appears publicly on the website. Use a business number authorized to receive customer details.
2. For automated alerts, configure the WhatsApp Business Platform sender on the backend. Set WA_ACCESS_TOKEN to the server access token, WA_PHONE_NUMBER_ID to the sender phone ID, WA_GRAPH_VERSION to the supported version used by your Meta app including its v prefix, WA_TEMPLATE_NAME to your approved template name and WA_LANGUAGE to the exact language code. Keep the sender separate from the receiving account. Restart the backend after environment changes.
3. Use a body-only template with ten positional text parameters. A suggested body follows. Confirm approval and formatting in [Meta’s template documentation](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/template-messages).

> Khao Piyo update for request {{1}}. Customer {{2}}, contact {{3}}, account {{4}}, company {{5}}. Serving {{6}} people for {{7}}. Details — {{8}}. Contact and notes — {{9}}. Review at {{10}} using your administrator account.

4. Under Notifications & WhatsApp, enable automatic alerts, select Customization and any other topics, and save notifications. Use Send WhatsApp test only when ready to message the saved business number. Refresh Recent messages to check results. Each send and retry reads the latest saved WhatsApp number. Changes do not recall earlier messages. Long details are shortened in the template. Open the dashboard for the complete request.
5. Configure SMTP in Email Settings and enable customer email updates. Keep EMAIL_ENCRYPTION_KEY stable. Verification and password recovery are independent of the business email toggle. Review the inbox, spam folder and provider logs during staging. No provider secrets are included.
6. The backend must stay running. A MongoDB queue retries transient failures up to four total attempts. Submitted means the provider accepted the call. This app does not track delivery or read receipts. Failed submissions create an admin alert. A server crash during an external call can result in a repeat message. Check the reference before taking action.
