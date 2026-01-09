import React, { useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import axios from "axios";

const Reports = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [reportType, setReportType] = useState("inventory");
  const [filterBy, setFilterBy] = useState("purchase");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleGenerateReport = async () => {
    if (!startDate || !endDate) {
      alert("Please select both start and end dates");
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post(
        "https://shubham-tractors.onrender.com/api/vehicle/generateReport",
        { startDate, endDate, filterBy, reportType }
      );
      setReportData(data.report || []);
    } catch (err) {
      console.error(err);
      alert("Failed to generate report");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const res = await axios.post(
        "https://shubham-tractors.onrender.com/api/vehicle/downloadReportPDF",
        { report: reportData, reportType },
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${reportType}_report.pdf`);
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.error("Error downloading PDF:", error);
      alert("Failed to download PDF");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar onMenuClick={() => setIsSidebarOpen(true)} />
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <main className="flex-1 p-6 lg:ml-64 transition-all duration-300">
        <h1 className="text-2xl font-bold text-blue-700 mb-6">📊 Reports</h1>
        {/* Filter Section */}
        <div className="bg-white p-4 rounded-xl shadow-md mb-6 flex flex-col sm:flex-row sm:items-end gap-4">
          {/* Report Type */}
          <div className="flex flex-col w-full sm:w-auto">
            <label className="text-sm font-semibold text-gray-600 mb-1">
              Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="border rounded-md p-2"
            >
              <option value="inventory">Inventory Report</option>
              <option value="dealers">Dealer Report</option>
            </select>
          </div>

          {/* Filter By */}
          {reportType === "inventory" && (
            <div className="flex flex-col w-full sm:w-auto">
              <label className="text-sm font-semibold text-gray-600 mb-1">
                Filter By
              </label>
              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value)}
                className="border rounded-md p-2"
              >
                <option value="purchase">Purchase Date</option>
                <option value="sell">Sell Date</option>
              </select>
            </div>
          )}

          {/* Date Range */}
          <div className="flex flex-col w-full sm:w-auto">
            <label className="text-sm font-semibold text-gray-600 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border rounded-md p-2"
            />
          </div>

          <div className="flex flex-col w-full sm:w-auto">
            <label className="text-sm font-semibold text-gray-600 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border rounded-md p-2"
            />
          </div>

          <button
            onClick={handleGenerateReport}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg w-full sm:w-auto"
          >
            {loading ? "Generating..." : "Generate"}
          </button>

          {reportData.length > 0 && (
            <button
              onClick={handleDownloadPDF}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2 rounded-lg w-full sm:w-auto"
            >
              Download PDF
            </button>
          )}
        </div>

        {reportData.length > 0 && reportType === "inventory" && (
          <div className="bg-white p-4 rounded-xl shadow-md overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-blue-600 text-white text-sm">
                  <th className="p-3 border">#</th>
                  <th className="p-3 border">Vehicle</th>
                  <th className="p-3 border">Category</th>
                  <th className="p-3 border">Status</th>
                  <th className="p-3 border">Purchase Price</th>
                  <th className="p-3 border">Expenses</th>
                  <th className="p-3 border">Sell Price</th>
                  <th className="p-3 border">Profit / Loss</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((v, i) => {
                  const profitLoss = v.profitLoss || 0;
                  return (
                    <tr
                      key={i}
                      className={`text-center text-sm ${
                        i % 2 === 0 ? "bg-gray-50" : "bg-white"
                      }`}
                    >
                      <td className="p-3 border">{i + 1}</td>
                      <td className="p-3 border">{v.vehicle}</td>
                      <td className="p-3 border">{v.category}</td>
                      <td
                        className={`p-3 border font-semibold ${
                          v.status === "sold"
                            ? "text-red-500"
                            : "text-green-600"
                        }`}
                      >
                        {v.status}
                      </td>
                      <td className="p-3 border">₹{v.purchasePrice}</td>
                      <td className="p-3 border">₹{v.totalExpenses}</td>
                      <td className="p-3 border">
                        {v.sellPrice ? `₹${v.sellPrice}` : "—"}
                      </td>
                      <td
                        className={`p-3 border font-bold ${
                          profitLoss > 0
                            ? "text-green-600"
                            : profitLoss < 0
                            ? "text-red-600"
                            : "text-gray-700"
                        }`}
                      >
                        {profitLoss >= 0 ? `+₹${profitLoss}` : `₹${profitLoss}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {reportData.length > 0 && reportType === "dealers" && (
          <div className="bg-white p-4 rounded-xl shadow-md overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-green-600 text-white text-sm">
                <tr>
                  <th className="p-3 border">#</th>
                  <th className="p-3 border">Dealer Name</th>
                  <th className="p-3 border">Email</th>
                  <th className="p-3 border">Invested (₹)</th>
                  <th className="p-3 border">Expenses (₹)</th>
                  <th className="p-3 border">Received (₹)</th>
                  <th className="p-3 border">Net Return (₹)</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((r, i) => (
                  <tr
                    key={i}
                    className={`text-center text-sm ${
                      i % 2 === 0 ? "bg-gray-50" : "bg-white"
                    }`}
                  >
                    <td className="p-3 border">{i + 1}</td>
                    <td className="p-3 border font-semibold text-gray-700">
                      {r.name}
                    </td>
                    <td className="p-3 border text-gray-500">{r.email}</td>
                    <td className="p-3 border">
                      ₹{r.invested.toLocaleString()}
                    </td>
                    <td className="p-3 border">
                      ₹{r.expenses.toLocaleString()}
                    </td>
                    <td className="p-3 border">
                      ₹{r.received.toLocaleString()}
                    </td>
                    <td
                      className={`p-3 border font-bold ${
                        r.netReturn >= 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      ₹{r.netReturn.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {reportData.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center mt-20 text-gray-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12 text-gray-400 mb-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 17v-2h6v2m-7-6h8l-1.5 6h-5L8 11z"
              />
            </svg>
            <p className="text-lg font-medium">
              No {reportType === "dealers" ? "dealer" : "inventory"} data found.
            </p>
            <p className="text-sm text-gray-400">
              Try adjusting your filters or date range.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Reports;
