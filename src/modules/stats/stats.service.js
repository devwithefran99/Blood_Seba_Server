import { collections } from "../../config/db.js";
import { ROLES } from "../../constants/user.js";

const TIME_ZONE = "Asia/Dhaka";
const DAY = 24 * 60 * 60 * 1000;

export const getTotals = async () => {
  const [donors, requests, [funding]] = await Promise.all([
    collections.users.countDocuments({ role: ROLES.DONOR }),
    collections.donations.countDocuments(),
    collections.funds.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]).toArray(),
  ]);
  return { donors, requests, funding: funding?.total ?? 0 };
};

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());

const shiftDays = (day, count) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + count * DAY).toISOString().slice(0, 10);

const shiftMonths = (day, count) => {
  const date = new Date(`${day.slice(0, 7)}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + count);
  return date.toISOString().slice(0, 10);
};

/** First day of each bucket, oldest first. Weeks are 7-day blocks that end today. */
const bucketStarts = {
  daily: (now) => Array.from({ length: 14 }, (_, i) => shiftDays(now, i - 13)),
  weekly: (now) => Array.from({ length: 8 }, (_, i) => shiftDays(now, (i - 7) * 7 - 6)),
  monthly: (now) => Array.from({ length: 6 }, (_, i) => shiftMonths(now, i - 5)),
};

export const getRequestTrend = async (range) => {
  const buckets = bucketStarts[range](today()).map((start) => ({ start, count: 0 }));
  const days = await collections.donations
    .aggregate([
      // Dhaka is UTC+6 all year.
      { $match: { createdAt: { $gte: new Date(`${buckets[0].start}T00:00:00+06:00`) } } },
      {
        $group: {
          _id: { $dateToString: { date: "$createdAt", format: "%Y-%m-%d", timezone: TIME_ZONE } },
          count: { $sum: 1 },
        },
      },
    ])
    .toArray();

  for (const { _id: day, count } of days) {
    buckets.findLast(({ start }) => start <= day).count += count;
  }
  return buckets;
};
