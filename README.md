# OZELIS Skincare E-Commerce

Next.js App Router, TypeScript, Tailwind CSS, Prisma, and PostgreSQL.

## Scheduled Jobs (VPS Crontab)

Protect cron endpoints with `CRON_SECRET` in `.env` and add these lines to your VPS crontab (`crontab -e`):

```cron
# Auto-approve influencer commissions 7 days after delivery (runs daily at 02:00 IST / 20:30 UTC)
30 20 * * * curl -fsS -H "Authorization: Bearer YOUR_CRON_SECRET" https://your-domain.com/api/cron/influencer-approve >/dev/null 2>&1

# Send 3-day expiry reminders to influencers (runs daily at 09:00 IST / 03:30 UTC)
30 3 * * * curl -fsS -H "Authorization: Bearer YOUR_CRON_SECRET" https://your-domain.com/api/cron/influencer-reminders >/dev/null 2>&1

# Abandoned cart reminders (runs every hour)
0 * * * * curl -fsS -H "Authorization: Bearer YOUR_CRON_SECRET" https://your-domain.com/api/cron/abandoned-carts >/dev/null 2>&1
```
