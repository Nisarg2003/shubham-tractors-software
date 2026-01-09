import express from "express";
import {
  createNewCustomer,
  getAllCustomer,
  getCustomerByContactNoOrEmail,
} from "../Controller/customerController.js";

const router = express.Router();

router.post("/createNewCustomer", createNewCustomer);
router.get("/getAllCustomers", getAllCustomer);
router.post("/customerByContactNoOrEmail", getCustomerByContactNoOrEmail);

export default router;
