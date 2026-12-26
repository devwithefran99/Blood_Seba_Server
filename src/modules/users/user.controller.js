import { ApiError } from "../../utils/ApiError.js";
import * as users from "./user.service.js";
import { listQuery, roleBody, statusBody } from "./user.validation.js";

export const getMe = (req, res) => {
  res.json(req.user);
};

export const list = async (req, res) => {
  res.json(await users.listUsers(listQuery.parse(req.query)));
};

// Without this an admin could lock everyone, including themselves, out.
export const notSelf = (req, res, next) => {
  if (req.params.id === req.user.id) {
    throw new ApiError(400, "You cannot change your own role or status");
  }
  next();
};

export const changeRole = async (req, res) => {
  res.json(await users.updateUser(req.params.id, roleBody.parse(req.body)));
};

export const changeStatus = async (req, res) => {
  res.json(await users.updateUser(req.params.id, statusBody.parse(req.body)));
};
