# Opportunities database — update ritual
Data lives in `lib/opportunities.ts`. Every entry needs: honest status
(Open / Opens soon / No portal yet / Check status), amount as reported,
deadline label + ISO date only when verified, official channel, scam check,
guide link, and last-checked date. Never upgrade REPORTED to confirmed.
Never publish a portal link that has not been verified on the official
channel. Review twice daily with the news scan; expired deadlines must be
relabelled the same day. Alerts: email via existing newsletter opt-in
(source `opportunities-alerts`), push via existing PushToggle; topic
choices are device-local until per-topic sending is built.
