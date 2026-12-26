import { Router } from "express";
import { z } from "zod";
import { collections } from "../../config/db.js";
import { USER_STATUS } from "../../constants/user.js";
import { bloodGroup, text } from "../../utils/validation.js";

const searchQuery = z.object({
  bloodGroup,
  district: text("District", 60),
  upazila: text("Upazila", 60),
});

const router = Router();

// Public search. Emails are left out so the list cannot be harvested.
router.get("/", async (req, res) => {
  const filter = searchQuery.parse(req.query);
  const donors = await collections.users
    .find(
      { ...filter, status: USER_STATUS.ACTIVE },
      { projection: { name: 1, image: 1, bloodGroup: 1, district: 1, upazila: 1 } },
    )
    .sort({ name: 1 })
    .limit(60)
    .toArray();
  res.json(donors.map(({ _id, ...donor }) => ({ id: _id.toString(), ...donor })));
});

export default router;
