import express from "express";
import {
  addExpenseToPurchase,
  addPurchasePaymentDetails,
  addSellPayments,
  downloadReportPDF,
  generateReports,
  getAllSoldVehicles,
  getAllVehicles,
  getFilteredVehicles,
  getVehicleById,
  getVehicleByPuchasedOwnerUserId,
  purchaseNewVehicle,
  sellVehicle,
} from "../Controller/vehicleController.js";

const router = express.Router();

router.post("/purchaseNewVehicle", purchaseNewVehicle);
router.get("/getAllVehicles", getAllVehicles);
router.get("/getVehicleById/:id", getVehicleById);
router.post(
  "/getVehicleByPuchasedOwnerUserId",
  getVehicleByPuchasedOwnerUserId
);

router.post("/sellVehicle", sellVehicle);
router.post("/getAllSoldVehicles", getAllSoldVehicles);

router.post("/getFilteredVehicles", getFilteredVehicles);
router.put("/addPurchasePayments/:id", addPurchasePaymentDetails);
router.put("/addSellPayments/:id", addSellPayments);
router.put("/addExpenseToVehicle/:id", addExpenseToPurchase);

router.post("/generateReport", generateReports);
router.post("/downloadReportPDF", downloadReportPDF);

export default router;
