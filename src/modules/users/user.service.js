import { ObjectId } from "mongodb";
import { collections } from "../../config/db.js";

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
