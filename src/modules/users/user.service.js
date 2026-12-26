import { ObjectId } from "mongodb";
import { collections } from "../../config/db.js";
import { ApiError } from "../../utils/ApiError.js";

const toPublicUser = ({ _id, name, email, image, role, status, bloodGroup, district, upazila }) => ({
  id: _id.toString(),
  name,
  email,
  image,
  role,
  status,
  bloodGroup,
  district,
  upazila,
});

export const findUserById = async (id) => {
  if (!ObjectId.isValid(id)) return null;
  const user = await collections.users.findOne({ _id: new ObjectId(id) });
  return user && toPublicUser(user);
};

export const listUsers = async ({ page, limit, status }) => {
  const filter = status ? { status } : {};
  const [users, total] = await Promise.all([
    collections.users
      .find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    collections.users.countDocuments(filter),
  ]);
  return { items: users.map(toPublicUser), total, page, pages: Math.ceil(total / limit) };
};

export const updateUser = async (id, change) => {
  if (!ObjectId.isValid(id)) throw new ApiError(404, "User not found");
  const user = await collections.users.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { ...change, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  if (!user) throw new ApiError(404, "User not found");
  return toPublicUser(user);
};
