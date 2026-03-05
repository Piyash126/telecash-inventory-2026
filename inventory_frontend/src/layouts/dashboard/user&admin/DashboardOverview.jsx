import { useEffect, useState } from "react";
import { FaClipboardList } from "react-icons/fa";
import useAxiosPublic from "../../../hooks/useAxiosPublic";
import { Link } from "react-router-dom";

const DashboardOverview = () => {
  const axiosPublic = useAxiosPublic();

  const [summary, setSummary] = useState({
    approvedCount: 0,
    pendingCount: 0,
    totalPurchasePrice: 0,
    totalDueAmount: 0,
    totalReturnedAssets: 0,
  });

  const [totalAssets, setTotalAssets] = useState(0);
  const [usedAssets, setUsedAssets] = useState([]);

  /* ================= DASHBOARD STATICS ================= */
  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await axiosPublic.get("/dashboard-statics");
        setSummary(res.data);
      } catch (err) {
        console.error("Dashboard summary load error:", err);
      }
    };
    fetchSummary();
  }, [axiosPublic]);

  /* ================= TOTAL ASSETS ================= */
  useEffect(() => {
    const fetchTotalAssets = async () => {
      try {
        const res = await axiosPublic.get("/purchases");
        const qtySum = res.data.reduce((total, purchase) => {
          const itemQty = purchase.items.reduce(
            (sum, item) => sum + Number(item.qty || 0),
            0
          );
          return total + itemQty;
        }, 0);
        setTotalAssets(qtySum);
      } catch (err) {
        console.error("Total assets load error:", err);
      }
    };
    fetchTotalAssets();
  }, [axiosPublic]);

  /* ================= USED / RETURNED ASSETS ================= */
  useEffect(() => {
    const fetchUsedAssets = async () => {
      try {
        const res = await axiosPublic.get("/assets-request/approved-used");

        const normalized = (res.data || []).map(u => ({
          ...u,
          returnedAssets: Array.isArray(u.returnedAssets)
            ? u.returnedAssets
            : [],
        }));

        setUsedAssets(normalized);
      } catch (err) {
        console.error("Used assets load error:", err);
      }
    };

    fetchUsedAssets();
  }, [axiosPublic]);

  /* ================= CALCULATIONS ================= */
  const totalReturned = usedAssets.reduce(
    (sum, u) => sum + u.returnedAssets.length,
    0
  );

  const totalUsed = usedAssets.reduce(
    (sum, u) => sum + (u.quantity - u.returnedAssets.length),
    0
  );

  const approvedInUse = Math.max(
    summary.approvedCount - totalReturned,
    0
  );

  /* ================= UI ================= */
  return (
    <div className="p-6 bg-base-100 min-h-screen">
      <h2 className="text-2xl font-bold mb-6 text-gray-700">
        📊 Dashboard Overview
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* TOTAL ASSETS */}
       <Link to="/dashboard/assetsExplations">
  <div className="card bg-indigo-100 shadow-md hover:shadow-lg transition cursor-pointer">
    <div className="card-body items-center text-center">
      <FaClipboardList className="text-4xl text-indigo-600 mb-2" />
      <h3 className="font-semibold text-lg">Total Assets</h3>
      <p className="text-2xl font-bold">{totalAssets}</p>
    </div>
  </div>
</Link>

        {/* AVAILABLE & RETURNED */}
        <Link to="/dashboard/available-assets">
          <div className="card bg-green-100 shadow-md cursor-pointer">
            <div className="card-body items-center text-center">
              <FaClipboardList className="text-4xl text-green-600 mb-2" />
              <h3 className="font-semibold text-lg">Available Assets</h3>

              <p className="text-2xl font-bold">
  {totalAssets - approvedInUse}
</p>
             
            </div>
          </div>
        </Link>

        {/* APPROVED IN USE */}
        <div className="card bg-teal-100 shadow-md">
          <div className="card-body items-center text-center">
            <FaClipboardList className="text-4xl text-teal-600 mb-2" />
            <h3 className="font-semibold text-lg">
              Approved Assets (In Use)
            </h3>
            <p className="text-2xl font-bold">{approvedInUse}</p>
          </div>
        </div>

        {/* PENDING REQUESTS */}
        <div className="card bg-red-100 shadow-md">
          <div className="card-body items-center text-center">
            <FaClipboardList className="text-4xl text-red-600 mb-2" />
            <h3 className="font-semibold text-lg">Pending Requests</h3>
            <p className="text-2xl font-bold">
              {summary.pendingCount}
            </p>
          </div>
        </div>

        {/* TOTAL PURCHASE PRICE */}
        <div className="card bg-cyan-100 shadow-md">
          <div className="card-body items-center text-center">
            <FaClipboardList className="text-4xl text-cyan-600 mb-2" />
            <h3 className="font-semibold text-lg">
              Total Purchase Price
            </h3>
            <p className="text-2xl font-bold">
              {summary.totalPurchasePrice} Tk
            </p>
          </div>
        </div>

        {/* TOTAL DUE */}
        <div className="card bg-rose-100 shadow-md">
          <div className="card-body items-center text-center">
            <FaClipboardList className="text-4xl text-rose-600 mb-2" />
            <h3 className="font-semibold text-lg">Total Due</h3>
            <p className="text-2xl font-bold">
              {summary.totalDueAmount} Tk
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DashboardOverview;
