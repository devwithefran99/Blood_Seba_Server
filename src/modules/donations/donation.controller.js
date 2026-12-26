import { DONATION_STATUS } from "../../constants/donation.js";
import { ApiError } from "../../utils/ApiError.js";
import * as donations from "./donation.service.js";
import { donationBody, listQuery, publicListQuery, statusBody } from "./donation.validation.js";

export const listPending = async (req, res) => {
  res.json(await donations.listPending(publicListQuery.parse(req.query)));
};

export const listMine = async (req, res) => {
  res.json(await donations.listDonations(listQuery.parse(req.query), req.user.id));
};

export const listAll = async (req, res) => {
  res.json(await donations.listDonations(listQuery.parse(req.query)));
};

export const getOne = async (req, res) => {
  res.json(await donations.getDonation(req.params.id));
};

export const create = async (req, res) => {
  res.status(201).json(await donations.createDonation(donationBody.parse(req.body), req.user));
};

export const update = async (req, res) => {
  res.json(await donations.updateDonation(req.params.id, donationBody.parse(req.body)));
};

export const remove = async (req, res) => {
  await donations.deleteDonation(req.params.id);
  res.json({ message: "Donation request deleted" });
};

export const donate = async (req, res) => {
  const donation = await donations.getDonation(req.params.id);
  if (donation.requesterId === req.user.id) {
    throw new ApiError(400, "You cannot donate to your own request");
  }
  if (donation.status !== DONATION_STATUS.PENDING) {
    throw new ApiError(409, "Another donor has already answered this request");
  }
  res.json(await donations.donate(req.params.id, req.user));
};

export const changeStatus = async (req, res) => {
  const { status } = statusBody.parse(req.body);
  res.json(await donations.closeDonation(req.params.id, status));
};
