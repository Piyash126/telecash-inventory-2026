import { useContext, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";
import { AuthContext } from "../../../../providers/AuthProvider";

export default function AssetsManage() {
  const axiosPublic = useAxiosPublic();
  const { user } = useContext(AuthContext);

  const [returnData, setReturnData] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  /* ================= USER ASSET REQUESTS ================= */
  const {
    data: requests = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["userAssetRequests", user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const res = await axiosPublic.get(`/assets-request/user/${user.email}`);
      // map returnedAssets to track frontend disabled checkboxes
      return res.data.map((r) => ({
        ...r,
        returnedAssets: r.returnedAssets || [], // returned asset IDs
      })) || [];
    },
    enabled: !!user?.email,
  });

  /* ================= ADMIN USERS ================= */
  const { data: admins = [] } = useQuery({
    queryKey: ["adminUsers"],
    queryFn: async () => {
      const res = await axiosPublic.get("/users");
      return (res.data.users || []).filter(
        (u) => u.role?.toLowerCase() === "admin"
      );
    },
  });

  /* ================= SUMMARY STATE ================= */
  const [summary, setSummary] = useState({
    totalAssets: 0,
    returnedAssets: 0,
  });

  useEffect(() => {
    let total = 0;
    let returned = 0;
    requests.forEach((r) => {
      total += Number(r.quantity) || 0;
      returned += (r.returnedAssets?.length) || 0;
    });

    setSummary({
      totalAssets: total - returned,
      returnedAssets: returned,
    });
  }, [requests]);

  /* ================= SUBMIT RETURN ================= */
  // const handleSubmitReturn = async () => {
  //   if (!returnData?.selectedAssets?.length) {
  //     alert("Please select at least one asset to return");
  //     return;
  //   }

  //   try {
  //     setSubmitting(true);

  //     const payload = {
  //       requestId: returnData.requestId,
  //       productName: returnData.productName,
  //       productIds: returnData.selectedAssets,
  //       quantity: returnData.selectedAssets.length,
  //       assignedAdmin: returnData.assignedAdmin,
  //       returnedBy: user?.email,
  //       returnedAt: new Date(),
  //     };

  //     // Send selected assets to backend
  //     const res = await axiosPublic.post("/assets/return", payload);

  //     if (res.data.success) {
  //       // Update frontend returnedAssets
  //       setReturnData((prev) => ({
  //         ...prev,
  //         returnedAssets: [...(prev.returnedAssets || []), ...prev.selectedAssets],
  //         selectedAssets: [],
  //       }));

  //       // Update summary
  //       setSummary((prev) => ({
  //         totalAssets: prev.totalAssets - payload.quantity,
  //         returnedAssets: prev.returnedAssets + payload.quantity,
  //       }));

  //       alert("Asset return submitted successfully!");
  //       refetch(); // fetch updated request info including returnedAssets
  //     } else {
  //       alert(res.data.message || "Failed to submit return");
  //     }
  //   } catch (err) {
  //     console.error(err);
  //     alert("Failed to submit return");
  //   } finally {
  //     setSubmitting(false);
  //   }
  // };

  /* ================= SUBMIT RETURN ================= */
const handleSubmitReturn = async () => {
  if (!returnData?.selectedAssets?.length) {
    alert("Please select at least one asset to return");
    return;
  }

  try {
    setSubmitting(true);

    const payload = {
      requestId: returnData.requestId,
      productName: returnData.productName,
      productIds: returnData.selectedAssets,
      quantity: returnData.selectedAssets.length,
      assignedAdmin: returnData.assignedAdmin,
      returnedBy: user?.email,
      returnedAt: new Date(),
    };

    // Send selected assets to backend
    const res = await axiosPublic.post("/assets/return", payload);

    if (res.data.success) {
      // Update frontend returnedAssets
      setReturnData((prev) => ({
        ...prev,
        returnedAssets: [...(prev.returnedAssets || []), ...prev.selectedAssets],
        selectedAssets: [],
      }));

      // ===== Update summary properly =====
      setSummary((prev) => {
        const returnedCount = payload.quantity; // number of assets returned
        return {
          totalAssets: prev.totalAssets - returnedCount,
          returnedAssets: prev.returnedAssets + returnedCount,
        };
      });

      alert("Asset return submitted successfully!");
      refetch(); // fetch updated request info including returnedAssets
    } else {
      alert(res.data.message || "Failed to submit return");
    }
  } catch (err) {
    console.error(err);
    alert("Failed to submit return");
  } finally {
    setSubmitting(false);
  }
};

  const getAdminName = (admin) =>
    admin.name || `${admin.firstName || ""} ${admin.lastName || ""}`.trim() || admin.email;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="alert alert-error">Error loading asset requests</div>
      </div>
    );
  }

  /* ================= TABLE SUMMARY ================= */
  const totalRequests = requests.length;
  const approvedCount = requests.filter((r) => r.status === "approved").length;
  const pendingCount = requests.filter((r) => r.status === "pending").length;

  return (
    <div className="p-6 relative">
      {/* HEADER */}
      <div className="flex justify-between mb-6">
        <h2 className="text-2xl font-bold">My Asset Requests</h2>
        <button onClick={refetch} className="btn btn-sm btn-outline">
          Refresh
        </button>
      </div>

      {/* TABLE */}
      <div className="card bg-base-100 shadow text-center-xl">
        <div className="card-body overflow-x-auto">
          <table className="table table-zebra w-full">
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>Qty</th>
                <th>Asset IDs</th>
                <th>Return</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10">
                    No requests found
                  </td>
                </tr>
              ) : (
                requests.map((r, i) => {
                  const ids = Array.isArray(r.productIds) ? r.productIds : [];
                  const remainingAssets = ids.filter(id => !(r.returnedAssets || []).includes(id));

                  return (
                    <tr key={r._id}>
                      <th>{i + 1}</th>
                      <td>{r.productName}</td>
                      <td>{r.quantity}</td>
                      <td>{ids.length ? ids.join(", ") : "-"}</td>
                      <td>
                        {r.status === "approved" && remainingAssets.length > 0 ? (
                          <button
                            className="btn btn-xs btn-outline btn-success"
                            onClick={() =>
                              setReturnData({
                                requestId: r._id,
                                productName: r.productName,
                                assets: ids,
                                returnedAssets: r.returnedAssets || [],
                                selectedAssets: remainingAssets,
                                assignedAdmin: "",
                              })
                            }
                          >
                            Return
                          </button>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            r.status === "approved"
                              ? "badge-success"
                              : r.status === "pending"
                              ? "badge-warning"
                              : "badge-error"
                          }`}
                        >
                          {r.status}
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

      {/* SUMMARY CARDS */}
      {requests.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 mt-6">
          <div className="card bg-base-100 shadow text-center">
            <div className="card-body">
              <p className="text-sm">Total Requests</p>
              <p className="text-2xl font-bold">{totalRequests}</p>
            </div>
          </div>
          <div className="card bg-base-100 shadow text-center">
            <div className="card-body">
              <p className="text-sm">Uses Assets</p>
              <p className="text-2xl font-bold">{summary.totalAssets}</p>
            </div>
          </div>
 
          <div className="card bg-base-100 shadow text-center">
            <div className="card-body">
              <p className="text-sm">Returned Assets</p>
              <p className="text-2xl font-bold text-blue-600">{summary.returnedAssets}</p>
            </div>
          </div>
          <div className="card bg-base-100 shadow text-center">
            <div className="card-body">
              <p className="text-sm">Approved</p>
              <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
            </div>
          </div>
          <div className="card bg-base-100 shadow text-center">
            <div className="card-body">
              <p className="text-sm">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
            </div>
          </div>
        </div>
      )}

      {/* RETURN MODAL */}
      {returnData && (
        <>
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setReturnData(null)}
          />
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-xl w-full max-w-lg">
              <h3 className="font-bold mb-4">Return Asset – {returnData.productName}</h3>

              <div className="max-h-40 overflow-y-auto mb-4">
                {(returnData.assets || []).map((id) => {
                  const isReturned = returnData.returnedAssets?.includes(id);
                  const selected = returnData.selectedAssets?.includes(id) || false;

                  return (
                    <label key={id} className="flex gap-2 items-center mb-2">
                      <input
                        type="checkbox"
                        checked={selected}
                        disabled={isReturned}
                        onChange={(e) => {
                          const current = returnData.selectedAssets || [];
                          setReturnData({
                            ...returnData,
                            selectedAssets: e.target.checked
                              ? [...current, id]
                              : current.filter((x) => x !== id),
                          });
                        }}
                      />
                      {id} {isReturned && "(Returned)"}
                    </label>
                  );
                })}
              </div>

              {/* ADMIN DROPDOWN */}
              <div className="mb-4">
                <label className="block mb-1 text-sm font-semibold">Assign to Admin</label>
                <div className="relative">
                  <select
                    className="select select-bordered w-full bg-white text-gray-700"
                    value={returnData.assignedAdmin}
                    onChange={(e) =>
                      setReturnData({ ...returnData, assignedAdmin: e.target.value })
                    }
                  >
                    <option value="">Select Admin</option>
                    {admins.map((a) => (
                      <option key={a._id} value={a.email}>
                        {getAdminName(a)} ({a.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => setReturnData(null)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-success btn-sm"
                  disabled={
                    submitting || !returnData.assignedAdmin || !returnData.selectedAssets?.length
                  }
                  onClick={handleSubmitReturn}
                >
                  {submitting ? "Submitting..." : "Submit Return"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
