import { useEffect, useState } from "react";
import { FaArrowLeft, FaBoxOpen } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";

const UsersAssets = () => {
  const { email } = useParams(); // ✅ email from URL
  const navigate = useNavigate();
  const axiosPublic = useAxiosPublic();

  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  // -------- Fetch User Assets by Email --------
  useEffect(() => {
    fetchUserAssets();
  }, [email]);

  const fetchUserAssets = async () => {
    try {
      setLoading(true);

      const decodedEmail = decodeURIComponent(email); // ✅ decode email
      const res = await axiosPublic.get(`/assets-request/user/${decodedEmail}`);

      console.log("API Response:", res.data); // ✅ debug

      if (Array.isArray(res.data)) {
        setAssets(res.data);
      } else if (Array.isArray(res.data.assets)) {
        setAssets(res.data.assets);
      } else {
        setAssets([]);
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Failed to load user assets", "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <span className="loading loading-spinner loading-lg text-indigo-600"></span>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="btn btn-sm btn-ghost">
          <FaArrowLeft /> Back
        </button>

        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <FaBoxOpen /> User Assets
          </h2>
          <p className="text-gray-500 text-sm">
            Assets for:{" "}
            <span className="font-semibold">{decodeURIComponent(email)}</span>
          </p>
        </div>
      </div>

      {/* Assets Table */}
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>Asset ID(s)</th>
              <th>Quantity</th>
              <th>Status</th>
              <th>Approved By</th>
              <th>Message</th>
            </tr>
          </thead>

          <tbody>
            {assets.map((asset, index) => (
              <tr key={asset._id}>
                <td>{index + 1}</td>
                <td className="font-semibold">{asset.productName || "N/A"}</td>
                <td>
                  {Array.isArray(asset.productIds)
                    ? asset.productIds.join(", ")
                    : "-"}
                </td>
                <td>{asset.quantity ?? "-"}</td>
                <td>
                  <span
                    className={`badge ${
                      asset.status === "approved"
                        ? "badge-success"
                        : "badge-warning"
                    }`}
                  >
                    {asset.status}
                  </span>
                </td>
                <td>{asset.approvedByName || "-"}</td>
                <td className="max-w-xs truncate">{asset.message || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Empty State */}
        {assets.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <FaBoxOpen className="text-5xl mx-auto mb-4" />
            <p>No assets found for this user</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UsersAssets;
