import { readFileSync } from "node:fs";
import { z } from "zod";
import { BLOOD_GROUPS } from "../constants/donation.js";

const locations = JSON.parse(
  readFileSync(new URL("../constants/locations.json", import.meta.url), "utf8"),
);

export const text = (label, max) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} is too long`);

export const bloodGroup = z.enum(BLOOD_GROUPS, { error: "Choose a valid blood group" });

export const isUpazilaOf = (district, upazila) =>
  Object.hasOwn(locations, district) && locations[district].includes(upazila);
