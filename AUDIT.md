# Session and activity history

Admin → Website Settings → Account activity logs covers all accounts. Customer and corporate Profile → My activity only covers the signed-in account. Opening the panel loads the newest records. Choose Search to refresh or Show older activity for the next page.

## Reviewing a dispute

1. Search by exact customer email or complaint record ID. Select Complaints and the date in Pakistan time. The timestamp reflects when the backend prepared its response.
2. Select the session reference on the complaint. This clears the other filters so you can review earlier actions associated with that sign-in. Select a record reference to see related updates across sessions. An administrator may also see staff actions on the same record.
3. Compare the reported browser and OS, public IP, approximate country and network operator. A reference identifies a login session. It cannot identify who held the phone. A shared internet connection, VPN or mobile network can affect these details. Browser versions may be shortened, and the network operator may be a proxy. The application does not request GPS or read Wi-Fi names.
4. If someone else may have access, use Log out from all devices and change the account password. Use a separate login per staff member.

## Operations

- Install backend dependencies from the updated lockfile with npm ci before deployment. No geolocation API key is required. Local lookups use the packaged IP Location DB country and ASN datasets, including [DB-IP](https://db-ip.com/) and [RouteViews](https://www.routeviews.org/). Update the datasets periodically. Check the trusted proxy topology before relying on production IP addresses.
- MongoDB stores audit events in auditevents. The server keeps events for 90 days by default. Set AUDIT_RETENTION_DAYS to an integer from 1 to 3650 for new events. Existing events retain their original expiry. MongoDB removes expired documents asynchronously. Restrict database and backup access and explain the data collection and retention to users before rollout.
- Account-related JSON writes, including known-account login failures, are recorded. A pending challenge is separate from a completed sign-in. A failed attempt against an account does not mean its owner made that attempt. Anonymous requests, reads, background activity pings, passive timeouts and scheduler jobs are outside this history.
- The API has no edit or delete endpoint for history. Database administrators can modify data. Audit writes are separate from application transactions. The API preserves the original response if logging fails. It attempts to queue the sanitized event in MongoDB with its original timestamp, expiry and ID. The worker runs on startup and every 15 seconds with retry backoff. Reusing the event ID prevents duplicate history after an ambiguous write. If MongoDB also rejects queue writes, the process buffers up to 500 events in memory. A restart or a full buffer can still cause loss. Monitor server errors and the pendingaudits collection. The worker needs a running service. No historical records are reconstructed.
- Admin sessions expire after 15 idle minutes or 3 hours total. Customer and corporate sessions expire after 30 idle minutes or 8 hours total. Deploy the backend and frontend together. Users with older sessions will sign in again.
