import { useContext } from "react";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";
import useAssets from "../../../../hooks/useAssets";
import { AuthContext } from "../../../../providers/AuthProvider";

export default function AssetReplacementRequest() {
  const axiosPublic = useAxiosPublic();
  const { user } = useContext(AuthContext);
  console.log(user);
  const [assets] = useAssets();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  // Submit Handler
  const onSubmit = async (data) => {
    try {
      // Get selected asset details
      const selectedAsset = assets.find((asset) => asset._id === data.productId);

      // Prepare request data
      const requestData = {
        productId: data.productId,
        productName: selectedAsset?.productName || selectedAsset?.name || "",
        quantity: Number(data.quantity),
        message: data.message || "",
        userEmail: user?.email || "",
        status: "pending",
        requestDate: new Date().toISOString(),
      };

      // POST to /assetsrequest
      const res = await axiosPublic.post("/assets-request", requestData);

      if (res.data.insertedId) {
        Swal.fire({
          icon: "success",
          title: "Request Submitted!",
          text: "Your asset replacement request has been submitted successfully. Admin will review it soon.",
          showConfirmButton: false,
          timer: 2500,
        });

        // Reset form
        reset();
      } else {
        Swal.fire({
          icon: "error",
          title: "Submission Failed",
          text: "Failed to submit request. Please try again.",
        });
      }
    } catch (error) {
      console.error("Error submitting request:", error);
      Swal.fire({
        icon: "error",
        title: "Request Failed",
        text: error.response?.data?.message || "Something went wrong! Please try again.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-white shadow-lg rounded-2xl p-8">
        <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
          Asset Replacement Request
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Product Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Product <span className="text-red-500">*</span>
            </label>
            <select
              {...register("productId", { required: "Please select a product" })}
              className={`w-full border rounded-lg p-3 bg-white ${
                errors.productId ? "border-red-500" : "border-gray-300"
              } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
            >
              <option value="">-- Select Product --</option>
              {assets.map((asset) => (
                <option key={asset._id} value={asset._id}>
                  {asset.productName || asset.name || "Unnamed Asset"}
                  {asset.category ? ` - ${asset.category}` : ""}
                  {asset.subcategory ? ` / ${asset.subcategory}` : ""}
                </option>
              ))}
            </select>
            {errors.productId && (
              <p className="text-red-500 text-sm mt-1">{errors.productId.message}</p>
            )}
            {assets.length === 0 && (
              <p className="text-gray-500 text-sm mt-1">No products available</p>
            )}
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Quantity <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              {...register("quantity", {
                required: "Quantity is required",
                min: { value: 1, message: "Quantity must be at least 1" },
                valueAsNumber: true,
              })}
              className={`w-full border rounded-lg p-3 ${
                errors.quantity ? "border-red-500" : "border-gray-300"
              } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              placeholder="Enter quantity"
              min="1"
              step="1"
            />
            {errors.quantity && (
              <p className="text-red-500 text-sm mt-1">{errors.quantity.message}</p>
            )}
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Message/Reason <span className="text-red-500">*</span>
            </label>
            <textarea
              {...register("message", {
                required: "Please provide a reason or message for this request",
                minLength: {
                  value: 10,
                  message: "Message must be at least 10 characters",
                },
              })}
              className={`w-full border rounded-lg p-3 ${
                errors.message ? "border-red-500" : "border-gray-300"
              } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              placeholder="Please describe why you need this asset replacement..."
              rows="5"
            ></textarea>
            {errors.message && (
              <p className="text-red-500 text-sm mt-1">{errors.message.message}</p>
            )}
          </div>

          {/* User Info Display (Read-only) */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-2">
              <span className="font-semibold">Requested by:</span> {user?.displayName || user?.name || "User"}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Email:</span> {user?.email || "N/A"}
            </p>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => reset()}
              className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
            >
              Clear Form
            </button>
            <button
              type="submit"
              className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

