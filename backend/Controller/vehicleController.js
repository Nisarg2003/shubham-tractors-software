import mongoose from "mongoose";
import { User } from "../Model/userModel.js";
import { Vehicle } from "../Model/vehicleModel.js";
import { Purchase } from "../Model/purchaseModel.js";
import { Customer } from "../Model/customerModel.js";
import { Sell } from "../Model/sellModel.js";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const purchaseNewVehicle = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const {
      make,
      model,
      year,
      category,
      registrationNumber,
      totalPurchasePrice,
      purchasedBy,
      purchasedFrom,
      purchasePayments,
      expenses,
    } = req.body;

    // ✅ Validate required fields
    if (
      !make ||
      !model ||
      !year ||
      !category ||
      !registrationNumber ||
      !totalPurchasePrice ||
      !purchasedBy ||
      !purchasedFrom?.type
    ) {
      return res
        .status(400)
        .json({ message: "All required fields must be provided." });
    }

    const existingVehicle = await Vehicle.findOne({
      registrationNumber,
    }).session(session);

    if (existingVehicle) {
      return res.status(400).json({
        message: "Vehicle with this registration number already exists",
      });
    }

    // Create Vehicle
    const newVehicle = await Vehicle.create(
      [
        {
          make,
          model,
          year,
          registrationNumber,
          category,
          status: "available",
        },
      ],
      { session }
    );

    const vehicle = newVehicle[0];

    // Create Purchase record
    const newPurchase = await Purchase.create(
      [
        {
          vehicleId: vehicle._id,
          purchasedBy,
          totalPurchasePrice,
          purchasedFrom,
          purchasePayments,
          expenses,
        },
      ],
      { session }
    );

    const purchase = newPurchase[0];

    // Link Purchase to Vehicle
    vehicle.purchaseId = purchase._id;
    await vehicle.save({ session });

    // Commit the transaction
    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      message: "Vehicle purchased successfully",
      vehicle,
      purchase,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error("Error purchasing vehicle:", error);
    return res.status(500).json({
      message: "Error purchasing vehicle",
      error: error.message,
    });
  }
};

export const getAllVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find().sort({ createdAt: -1 });

    if (vehicles.length === 0) {
      return res.status(404).json({ message: "No vehicles found" });
    }

    return res.status(200).json({ vehicles });
  } catch (error) {
    console.error("Error fetching vehicles:", error);
    return res
      .status(500)
      .json({ message: "Error fetching vehicles", error: error.message });
  }
};

export const getVehicleById = async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await Vehicle.findById(id)
      .populate({
        path: "purchaseId",
        populate: [
          { path: "purchasedBy", select: "name email contactNo" },
          { path: "purchasePayments.ownerId", select: "name email contactNo" },
          {
            path: "expenses.expenseDoneByUser",
            select: "name email contactNo",
          },
        ],
      })
      .populate({
        path: "sellId",
        populate: [
          { path: "soldBy", select: "name email contactNo" },
          { path: "soldTo", select: "name email contactNo address" },
        ],
      });

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    return res.status(200).json({ vehicle });
  } catch (error) {
    console.error("Error fetching vehicle:", error);
    return res
      .status(500)
      .json({ message: "Error fetching vehicle", error: error.message });
  }
};

export const getVehicleByPuchasedOwnerUserId = async (req, res) => {
  try {
    const { purchasedOwnerUserId } = req.body;
    const userId = await User.findOne({ userId: purchasedOwnerUserId }).select(
      "_id"
    );

    if (!userId) {
      return res.status(404).json({ message: "User not found" });
    }

    const purchasedById = await Purchase.find({ purchasedBy: userId._id });

    const vehicle = await Vehicle.find({ purchaseId: purchasedById })
      .populate("purchaseId")
      .populate("sellId");

    if (vehicle.length === 0) {
      return res.status(404).json({ message: "Vehicles not found" });
    }

    return res.status(200).json({ vehicle });
  } catch (error) {
    console.error("Error fetching vehicle:", error);
    return res
      .status(500)
      .json({ message: "Error fetching vehicle", error: error.message });
  }
};

export const sellVehicle = async (req, res) => {
  try {
    const { vehicleId, sellPrice, soldTo, soldBy, paymentDetails } = req.body;

    const user = await User.findById(soldBy);

    if (!user) {
      return res.status(404).json({ message: "Seller not found" });
    }

    const customer = await Customer.findById(soldTo);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const vehicle = await Vehicle.findById(vehicleId);

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    if (vehicle.status === "sold") {
      return res.status(400).json({ message: "Vehicle is already sold" });
    }

    const totalPaid = paymentDetails?.reduce(
      (acc, payment) => acc + (payment.amountPaid || 0),
      0
    );
    const remainingAmount = Math.max(sellPrice - totalPaid, 0);

    const sellRecord = await Sell.create({
      vehicleId: vehicle._id,
      sellPrice,
      soldTo,
      soldBy,
      paymentDetails,
      remainingAmount: remainingAmount,
    });

    vehicle.status = "sold";
    vehicle.sellId = sellRecord._id;
    await vehicle.save();

    return res.status(200).json({
      message: "Vehicle sold successfully",
      sell: sellRecord,
      vehicle,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error in selling vehicle",
      error: error.message,
    });
  }
};

export const getFilteredVehicles = async (req, res) => {
  try {
    const { soldBy, purchasedBy, status } = req.body;
    let vehicleIds = [];

    if (soldBy) {
      const seller = await User.findOne({ userId: soldBy }).select("_id");

      if (!seller) {
        return res.status(404).json({ message: "Seller not found" });
      }

      const sells = await Sell.find({ soldBy: seller._id }).select("vehicleId");
      vehicleIds.push(...sells.map((sell) => sell.vehicleId.toString()));
    }

    if (purchasedBy) {
      const purchaser = await User.findOne({ userId: purchasedBy }).select(
        "_id"
      );
      if (!purchaser) {
        return res.status(404).json({ message: "Purchaser not found" });
      }

      const purchases = await Purchase.find({
        purchasedBy: purchaser._id,
      }).select("vehicleId");
      const purchaseVehicleIds = purchases.map((p) => p.vehicleId.toString());

      vehicleIds.push(...purchaseVehicleIds);
    }

    vehicleIds = [...new Set(vehicleIds)];

    const filterApplied = soldBy || purchasedBy || status;
    if (filterApplied && vehicleIds.length === 0 && !status) {
      return res.status(200).json({
        message: "No vehicles found for the applied filters",
        total: 0,
        vehicles: [],
      });
    }

    let vehicleQuery = {};

    if (vehicleIds.length > 0) vehicleQuery._id = { $in: vehicleIds };
    if (status) vehicleQuery.status = status;

    const vehicles = await Vehicle.find(vehicleQuery).sort({ updatedAt: -1 });

    if (vehicles.length === 0) {
      return res.status(200).json({
        message: "No vehicles found for the applied filters",
        total: 0,
        vehicles: [],
      });
    }

    return res.status(200).json({
      message: "Filtered vehicles fetched successfully",
      total: vehicles.length,
      vehicles,
    });
  } catch (error) {
    console.error("Error fetching filtered vehicles:", error);
    return res.status(500).json({
      message: "Error fetching filtered vehicles",
      error: error.message,
    });
  }
};

export const addPurchasePaymentDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPayment } = req.body;

    const vehicle = await Vehicle.findById(id);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    if (!vehicle.purchaseId) {
      return res
        .status(400)
        .json({ message: "No purchase record found for this vehicle" });
    }

    const purchase = await Purchase.findById(vehicle.purchaseId);
    if (!purchase) {
      return res.status(404).json({ message: "Purchase record not found" });
    }

    for (const p of newPayment) {
      if (!p.ownerId || !p.amountPaid || !p.paymentMethod) {
        return res.status(400).json({
          message:
            "Each payment entry must have ownerId, amountPaid, and paymentMethod",
        });
      }
    }

    purchase.purchasePayments.push(
      ...newPayment.map((p) => ({
        ownerId: p.ownerId,
        amountPaid: p.amountPaid,
        paymentMethod: p.paymentMethod,
        paymentDate: p.paymentDate || new Date(),
      }))
    );

    await purchase.save();

    return res.status(200).json({
      message: "Payment details added successfully towards the purchase",
      updatedPurchase: purchase,
    });
  } catch (error) {
    console.error("Error updating purchase payments:", error);
    return res.status(500).json({
      message: "Error updating purchase payments",
      error: error.message,
    });
  }
};

export const getAllSoldVehicles = async (req, res) => {
  try {
    const { soldBy } = req.body;
    let allSoldVehicles = [];

    if (soldBy) {
      allSoldVehicles = await Sell.find({ soldBy: soldBy })
        .populate("vehicleId")
        .populate("soldTo")
        .populate("soldBy")
        .sort({ createdAt: -1 });
    } else {
      allSoldVehicles = await Sell.find()
        .populate("vehicleId")
        .populate("soldTo")
        .populate("soldBy")
        .sort({ createdAt: -1 });
    }

    if (allSoldVehicles.length === 0) {
      return res.status(404).json({ message: "No sold vehicles found" });
    }
    return res.status(200).json({
      message: "Sold vehicles fetched successfully",
      total: allSoldVehicles.length,
      soldVehicles: allSoldVehicles,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error updating vehicle",
      error: error.message,
    });
  }
};

export const addSellPayments = async (req, res) => {
  try {
    const { id } = req.params;
    const { sellPayments } = req.body;

    const vehicle = await Vehicle.findById(id);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    if (vehicle.status !== "sold" || !vehicle.sellId) {
      return res
        .status(400)
        .json({ message: "This vehicle has not been sold yet" });
    }

    const sellRecord = await Sell.findById(vehicle.sellId);
    if (!sellRecord) {
      return res.status(404).json({ message: "Sell record not found" });
    }

    for (const s of sellPayments) {
      if (!s.paymentMethod || !s.amountPaid || !s.paidTo) {
        return res.status(400).json({
          message:
            "Each payment entry must have paymentMethod, amountPaid, and paidTo",
        });
      }
    }

    sellRecord.paymentDetails.push(
      ...sellPayments.map((p) => ({
        amountPaid: p.amountPaid,
        paymentMethod: p.paymentMethod,
        paidTo: p.paidTo,
      }))
    );

    const totalPaid = sellRecord.paymentDetails.reduce(
      (acc, p) => acc + (p.amountPaid || 0),
      0
    );
    sellRecord.remainingAmount = Math.max(sellRecord.sellPrice - totalPaid, 0);

    await sellRecord.save();

    return res.status(200).json({
      message: "Payment added successfully",
      updatedSell: sellRecord,
    });
  } catch (error) {
    console.error("Error adding payment details:", error);
    return res.status(500).json({
      message: "Error adding payment details",
      error: error.message,
    });
  }
};

export const addExpenseToPurchase = async (req, res) => {
  try {
    const { id } = req.params;
    const { newExpense } = req.body;

    const vehicle = await Vehicle.findById(id);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }
    if (!vehicle.purchaseId) {
      return res
        .status(400)
        .json({ message: "No purchase record found for this vehicle" });
    }

    const purchase = await Purchase.findById(vehicle.purchaseId);
    if (!purchase) {
      return res.status(404).json({ message: "Purchase record not found" });
    }

    for (const e of newExpense) {
      if (!e.title || !e.amount || !e.expenseDoneByUser) {
        return res.status(400).json({
          message:
            "Each expense entry must have title, amount, and expenseDoneByUser",
        });
      }
    }

    purchase.expenses.push(
      ...newExpense.map((e) => ({
        title: e.title,
        amount: e.amount,
        expenseDoneByUser: e.expenseDoneByUser,
        notes: e.notes,
      }))
    );

    await purchase.save();

    return res.status(200).json({
      message: "Expense added successfully",
      updatedPurchase: purchase,
    });
  } catch (error) {
    console.error("Error adding expense to purchase:", error);
    return res.status(500).json({
      message: "Error adding expense to purchase",
      error: error.message,
    });
  }
};

export const generateReports = async (req, res) => {
  try {
    const { startDate, endDate, filterBy, reportType } = req.body;

    if (reportType === "inventory") {
      // 🟩 INVENTORY REPORT (same as before)
      const vehicles = await Vehicle.find()
        .populate("purchaseId")
        .populate("sellId")
        .lean();

      const userIds = new Set();

      vehicles.forEach((v) => {
        if (v.purchaseId?.purchasedBy)
          userIds.add(v.purchaseId.purchasedBy.toString());
        v.purchaseId?.purchasePayments?.forEach((p) =>
          userIds.add(p.ownerId?.toString())
        );
        v.purchaseId?.expenses?.forEach((e) =>
          userIds.add(e.expenseDoneByUser?.toString())
        );
        if (v.sellId?.soldBy) userIds.add(v.sellId.soldBy.toString());
        v.sellId?.paymentDetails?.forEach((p) =>
          userIds.add(p.paidTo?.toString())
        );
      });

      const users = await User.find({ _id: { $in: [...userIds] } }).select(
        "name email"
      );
      const userMap = Object.fromEntries(
        users.map((u) => [u._id.toString(), u])
      );

      const report = vehicles.map((v) => {
        const purchase = v.purchaseId || {};
        const sell = v.sellId || {};

        const totalExpenses =
          purchase.expenses?.reduce((acc, e) => acc + (e.amount || 0), 0) || 0;
        const purchasePrice = purchase.totalPurchasePrice || 0;
        const sellPrice = sell.sellPrice || 0;
        const profitLoss = sellPrice - purchasePrice - totalExpenses;

        const purchasedBy =
          userMap[purchase.purchasedBy?.toString()]?.name || "N/A";

        // 🔹 New - Dealer Contributions
        const dealerInvestments = {};
        const dealerExpenses = {};
        const dealerReceived = {};

        // Purchases
        purchase.purchasePayments?.forEach((p) => {
          const dealer = userMap[p.ownerId?.toString()]?.name || "Unknown";
          dealerInvestments[dealer] =
            (dealerInvestments[dealer] || 0) + (p.amountPaid || 0);
        });

        // Expenses
        purchase.expenses?.forEach((e) => {
          const dealer =
            userMap[e.expenseDoneByUser?.toString()]?.name || "Unknown";
          dealerExpenses[dealer] =
            (dealerExpenses[dealer] || 0) + (e.amount || 0);
        });

        // Sell Receipts
        sell.paymentDetails?.forEach((p) => {
          const dealer = userMap[p.paidTo?.toString()]?.name || "Unknown";
          dealerReceived[dealer] =
            (dealerReceived[dealer] || 0) + (p.amountPaid || 0);
        });

        return {
          vehicle: `${v.make} ${v.model} (${v.registrationNumber})`,
          category: v.category,
          status: v.status,
          purchasePrice,
          totalExpenses,
          sellPrice,
          profitLoss,
          purchasedBy,
          purchaseDate: purchase.createdAt,
          sellDate: sell.createdAt,
          dealerInvestments,
          dealerExpenses,
          dealerReceived,
        };
      });

      // 🔹 Apply Date Filters
      const filteredReport = report.filter((r) => {
        if (!startDate || !endDate) return true;
        if (filterBy === "purchase" && r.purchaseDate)
          return (
            new Date(r.purchaseDate) >= new Date(startDate) &&
            new Date(r.purchaseDate) <= new Date(endDate)
          );
        if (filterBy === "sell" && r.sellDate)
          return (
            new Date(r.sellDate) >= new Date(startDate) &&
            new Date(r.sellDate) <= new Date(endDate)
          );
        return false;
      });

      return res.status(200).json({ report: filteredReport });
    }

    if (reportType === "dealers") {
      const vehicles = await Vehicle.find()
        .populate("purchaseId")
        .populate("sellId")
        .lean();

      const dealerMap = {};

      vehicles.forEach((v) => {
        const purchase = v.purchaseId || {};
        const sell = v.sellId || {};

        purchase.purchasePayments?.forEach((p) => {
          const dealer = p.ownerId?.toString();
          if (!dealer) return;
          if (!dealerMap[dealer])
            dealerMap[dealer] = { invested: 0, expenses: 0, received: 0 };
          dealerMap[dealer].invested += p.amountPaid || 0;
        });

        purchase.expenses?.forEach((e) => {
          const dealer = e.expenseDoneByUser?.toString();
          if (!dealer) return;
          if (!dealerMap[dealer])
            dealerMap[dealer] = { invested: 0, expenses: 0, received: 0 };
          dealerMap[dealer].expenses += e.amount || 0;
        });

        sell.paymentDetails?.forEach((p) => {
          const dealer = p.paidTo?.toString();
          if (!dealer) return;
          if (!dealerMap[dealer])
            dealerMap[dealer] = { invested: 0, expenses: 0, received: 0 };
          dealerMap[dealer].received += p.amountPaid || 0;
        });
      });

      const users = await User.find({
        _id: { $in: Object.keys(dealerMap) },
      }).select("name email");

      const dealerReport = users.map((u) => ({
        name: u.name,
        email: u.email,
        invested: dealerMap[u._id.toString()]?.invested || 0,
        expenses: dealerMap[u._id.toString()]?.expenses || 0,
        received: dealerMap[u._id.toString()]?.received || 0,
        netReturn:
          (dealerMap[u._id.toString()]?.received || 0) -
          ((dealerMap[u._id.toString()]?.invested || 0) +
            (dealerMap[u._id.toString()]?.expenses || 0)),
      }));

      return res.status(200).json({
        message: "Dealer Report Generated Successfully",
        report: dealerReport,
      });
    }

    return res.status(400).json({ message: "Invalid reportType provided" });
  } catch (error) {
    console.error("Error generating report:", error);
    return res.status(500).json({
      message: "Error generating report",
      error: error.message,
    });
  }
};

export const downloadReportPDF = async (req, res) => {
  try {
    const { report, reportType } = req.body;

    if (!report || report.length === 0) {
      return res.status(400).json({ message: "No report data provided" });
    }

    const doc = new jsPDF({
      orientation: "landscape",
      unit: "pt",
      format: "A4",
    });

    const pageWidth = doc.internal.pageSize.width;

    const title =
      reportType === "dealers"
        ? "Dealer Financial Report"
        : "Vehicle Inventory Report";

    doc.setFontSize(22);
    doc.setTextColor(33, 37, 41);
    doc.text(title, pageWidth / 2, 40, { align: "center" });

    const today = new Date().toLocaleDateString("en-GB");
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${today}`, pageWidth - 100, 60);

    const headerColor = [25, 118, 210];
    const evenRowColor = [240, 248, 255];

    if (reportType === "inventory") {
      const columns = [
        "No",
        "Vehicle",
        "Category",
        "Status",
        "Purchased By",
        "Purchase Price",
        "Expenses",
        "Sell Price",
        "Profit / Loss",
      ];

      const rows = report.map((r, i) => [
        i + 1,
        r.vehicle,
        r.category,
        r.status === "sold" ? "SOLD" : "AVAILABLE",
        r.purchasedBy || "N/A",
        r.purchasePrice?.toLocaleString("en-IN") || "-",
        r.totalExpenses?.toLocaleString("en-IN") || "-",
        r.sellPrice?.toLocaleString("en-IN") || "-",
        r.profitLoss >= 0 ? `+${r.profitLoss}` : `${r.profitLoss}`,
      ]);

      autoTable(doc, {
        startY: 80,
        head: [columns],
        body: rows,
        theme: "grid",
        styles: {
          fontSize: 9,
          halign: "center",
          valign: "middle",
          cellPadding: 5,
        },
        headStyles: {
          fillColor: headerColor,
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        alternateRowStyles: {
          fillColor: evenRowColor,
        },
        didParseCell: (data) => {
          if (data.section === "body" && data.column.index === 8) {
            const val = parseInt(
              String(data.cell.raw).replace(/[₹+,]/g, "") || 0
            );
            data.cell.styles.textColor =
              val > 0 ? [0, 150, 0] : val < 0 ? [220, 0, 0] : [33, 37, 41];
          }
        },
      });

      let y = doc.lastAutoTable.finalY + 20;

      doc.setFontSize(14);
      doc.setTextColor(33, 37, 41);
      doc.text("Dealer Contribution Details", 40, y);
      y += 10;

      report.forEach((v, idx) => {
        y += 20;
        doc.setFontSize(12);
        doc.setTextColor(25, 118, 210);
        doc.text(`${idx + 1}. ${v.vehicle}`, 40, y);

        const dealerRows = [];

        const investmentKeys = Object.keys(v.dealerInvestments || {});
        const expenseKeys = Object.keys(v.dealerExpenses || {});
        const receivedKeys = Object.keys(v.dealerReceived || {});
        const allDealers = new Set([
          ...investmentKeys,
          ...expenseKeys,
          ...receivedKeys,
        ]);

        allDealers.forEach((d) => {
          dealerRows.push([
            d,
            (v.dealerInvestments?.[d] || 0).toLocaleString("en-IN"),
            (v.dealerExpenses?.[d] || 0).toLocaleString("en-IN"),
            (v.dealerReceived?.[d] || 0).toLocaleString("en-IN"),
          ]);
        });

        if (dealerRows.length > 0) {
          autoTable(doc, {
            startY: y + 10,
            head: [["Dealer Name", "Invested", "Expenses", "Received"]],
            body: dealerRows,
            theme: "striped",
            styles: {
              fontSize: 9,
              cellPadding: 4,
              halign: "center",
            },
            headStyles: {
              fillColor: [66, 165, 245],
              textColor: 255,
            },
            alternateRowStyles: {
              fillColor: [245, 247, 255],
            },
          });
          y = doc.lastAutoTable.finalY + 10;
        } else {
          doc.setFontSize(10);
          doc.setTextColor(150);
          doc.text("No dealer data available.", 60, y + 15);
          y += 25;
        }
      });
    } else if (reportType === "dealers") {
      const columns = [
        "No",
        "Dealer Name",
        "Email",
        "Invested",
        "Expenses",
        "Received",
        "Net Return",
      ];

      const rows = report.map((r, i) => [
        i + 1,
        r.name,
        r.email,
        r.invested?.toLocaleString("en-IN") || 0,
        r.expenses?.toLocaleString("en-IN") || 0,
        r.received?.toLocaleString("en-IN") || 0,
        r.netReturn >= 0 ? `+${r.netReturn}` : `${r.netReturn}`,
      ]);

      autoTable(doc, {
        startY: 80,
        head: [columns],
        body: rows,
        theme: "grid",
        styles: {
          fontSize: 10,
          halign: "center",
          valign: "middle",
          cellPadding: 6,
        },
        headStyles: {
          fillColor: [56, 142, 60],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        alternateRowStyles: {
          fillColor: [240, 248, 240],
        },
        didParseCell: (data) => {
          if (data.section === "body" && data.column.index === 6) {
            const val = parseInt(
              String(data.cell.raw).replace(/[₹+,]/g, "") || 0
            );
            data.cell.styles.textColor =
              val > 0 ? [0, 128, 0] : val < 0 ? [220, 0, 0] : [33, 37, 41];
          }
        },
      });
    }

    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(150);
      doc.text(
        `Page ${i} of ${pageCount}`,
        pageWidth - 60,
        doc.internal.pageSize.height - 20
      );
    }

    const pdfBuffer = Buffer.from(doc.output("arraybuffer"));
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${reportType}_report.pdf`
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.error("Error generating PDF:", error);
    res.status(500).json({
      message: "Failed to generate PDF",
      error: error.message,
    });
  }
};
