import { ObjectId } from "mongodb";
import { collections } from "../../config/db.js";
import { DONATION_STATUS } from "../../constants/donation.js";
import { ApiError } from "../../utils/ApiError.js";

const { PENDING, IN_PROGRESS, DONE, CANCELED } = DONATION_STATUS;

const toDonation = ({ _id, ...rest }) => ({ id: _id.toString(), ...rest });

const byId = (id) => {
  if (!ObjectId.isValid(id)) throw new ApiError(404, "Donation request not found");
  return { _id: new ObjectId(id) };
};

const paginate = async (filter, { page, limit }, options) => {
  const [items, total] = await Promise.all([
    collections.donations
      .find(filter, options)
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    collections.donations.countDocuments(filter),
  ]);
  return { items: items.map(toDonation), total, page, pages: Math.ceil(total / limit) };
};

/** Pending requests for the public page. Contact details stay private. */
export const listPending = (query) =>
  paginate({ status: PENDING }, query, {
    sort: { date: 1, time: 1, _id: 1 },
    projection: {
      recipientName: 1,
      district: 1,
      upazila: 1,
      bloodGroup: 1,
      date: 1,
      time: 1,
      status: 1,
    },
  });

export const listDonations = ({ status, ...query }, requesterId) =>
  paginate(
    { ...(requesterId && { requesterId }), ...(status && { status }) },
    query,
    { sort: { createdAt: -1, _id: -1 } },
  );

export const getDonation = async (id) => {
  const donation = await collections.donations.findOne(byId(id));
  if (!donation) throw new ApiError(404, "Donation request not found");
  return toDonation(donation);
};

export const createDonation = async (data, user) => {
  const donation = {
    ...data,
    requesterId: user.id,
    requesterName: user.name,
    requesterEmail: user.email,
    status: PENDING,
    donor: null,
    createdAt: new Date(),
  };
  const { insertedId } = await collections.donations.insertOne(donation);
  return toDonation({ ...donation, _id: insertedId });
};

export const updateDonation = async (id, data) => {
  await collections.donations.updateOne(byId(id), { $set: data });
  return getDonation(id);
};

export const deleteDonation = async (id) => {
  await collections.donations.deleteOne(byId(id));
};

// The status is part of each filter below, so when two people act at the
// same moment only the first one succeeds.
const move = async (id, from, change, message) => {
  const { matchedCount } = await collections.donations.updateOne(
    { ...byId(id), status: from },
    { $set: change },
  );
  if (!matchedCount) throw new ApiError(409, message);
  return getDonation(id);
};

export const donate = (id, user) =>
  move(
    id,
    PENDING,
    { status: IN_PROGRESS, donor: { id: user.id, name: user.name, email: user.email } },
    "Another donor has already answered this request",
  );

export const closeDonation = (id, status) => {
  if (status !== DONE && status !== CANCELED) {
    throw new ApiError(400, "You can only mark a request as done or canceled");
  }
  return move(id, IN_PROGRESS, { status }, "Only a request in progress can be closed");
};
