import { useEffect, useState } from "react";
import { FaBoxOpen, FaClipboardCheck } from "react-icons/fa";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";

const AvailableAssets = () => {
  const axiosPublic = useAxiosPublic();

  const [newAssets, setNewAssets] = useState([]);
  const [usedAssets, setUsedAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        setLoading(true);

        // 1️⃣ New Assets
        const assetsRes = await axiosPublic.get("/assets");
        setNewAssets(assetsRes.data || []);

        // 2️⃣ Used Assets
        const usedRes = await axiosPublic.get("/assets-request/approved-used");

        // Debug API response
        console.log("Used Assets API response:", usedRes.data);

        // Ensure returnedAssets is always an array
        const normalizedUsed = (usedRes.data || []).map(u => ({
          ...u,
          returnedAssets: Array.isArray(u.returnedAssets) ? u.returnedAssets : []
        }));

        setUsedAssets(normalizedUsed);
      } catch (err) {
        console.error("Available assets load error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAssets();
  }, [axiosPublic]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <div className="p-6 min-h-screen bg-base-100">
      <h2 className="text-2xl font-bold mb-6 text-gray-700">
        📦 Available Assets
      </h2>

      {/* New Assets */}
      <div className="card bg-green-50 shadow mb-8">
        <div className="card-body">
          <div className="flex items-center gap-2 mb-4">
            <FaBoxOpen className="text-2xl text-green-600" />
            <h3 className="text-xl font-semibold text-gray-700">
              New Assets (In Stock)
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Asset Name</th>
                  <th>Category</th>
                  <th>Quantity</th>
                </tr>
              </thead>
              <tbody>
                {newAssets.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-6">
                      No assets found
                    </td>
                  </tr>
                ) : (
                  newAssets.map((a, i) => (
                    <tr key={a._id}>
                      <td>{i + 1}</td>
                      <td>{a.productName}</td>
                      <td>{a.category || "-"}</td>
                      <td>{a.quantity}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Used Assets */}
      <div className="card bg-yellow-50 shadow">
        <div className="card-body">
          <div className="flex items-center gap-2 mb-4">
            <FaClipboardCheck className="text-2xl text-yellow-600" />
            <h3 className="text-xl font-semibold text-gray-700">
              Used Assets (Assigned to Users)
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product</th>
                  <th>Used Quantity</th>
                  <th>Returned Assets</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {usedAssets.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-6">
                      No used assets
                    </td>
                  </tr>
                ) : (
                  usedAssets.map((u, i) => {
                    const returnedCount = u.returnedAssets.length;
                    const usedQuantity = u.quantity - returnedCount;
                    const returnedList =
                      returnedCount > 0 ? u.returnedAssets.join(", ") : "-";

                    return (
                      <tr key={u._id}>
                        <td>{i + 1}</td>
                        <td>{u.productName}</td>
                        <td>{usedQuantity}</td>
                        <td>{returnedList}</td>
                        <td>
                          <span
                            className={`badge ${
                              usedQuantity === 0 ? "badge-success" : "badge-warning"
                            }`}
                          >
                            {usedQuantity === 0 ? "Returned" : "In Use"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AvailableAssets;
