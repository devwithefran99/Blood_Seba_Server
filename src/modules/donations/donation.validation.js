import { z } from "zod";
import { DONATION_STATUS } from "../../constants/donation.js";
import { bloodGroup, isUpazilaOf, text } from "../../utils/validation.js";

// Unknown keys are dropped, so a client cannot send its own status or requester.
export const donationBody = z
  .object({
    recipientName: text("Recipient name", 80),
    district: text("District", 60),
    upazila: text("Upazila", 60),
    hospital: text("Hospital name", 120),
    address: text("Full address", 200),
    bloodGroup,
    date: z.iso.date("Choose a donation date"),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a donation time"),
    message: text("Request message", 1000),
  })
  .refine(({ district, upazila }) => isUpazilaOf(district, upazila), {
    message: "Choose an upazila from the selected district",
  });

const statuses = Object.values(DONATION_STATUS);

export const statusBody = z.object({
  status: z.enum(statuses, { error: "That is not a valid status" }),
});

const page = z.coerce.number().int().min(1).catch(1);

export const listQuery = z.object({
  page,
  limit: z.coerce.number().int().min(1).max(50).catch(10),
  status: z.enum(statuses).optional().catch(undefined),
});

export const publicListQuery = z.object({
  page,
  limit: z.coerce.number().int().min(1).max(24).catch(9),
});
