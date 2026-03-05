import { useQuery } from "@tanstack/react-query";
import { useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import useAxiosPublic from "../../../../../hooks/useAxiosPublic";
import { AuthContext } from "../../../../../providers/AuthProvider";

const SendAssetsModal = ({
  isOpen,
  onClose,
  onSubmit,
  request = null,
}) => {
  const axiosPublic = useAxiosPublic();
  const { user } = useContext(AuthContext);
  const [userPage, setUserPage] = useState(1);
  const userLimit = 10;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      quantity: 1,
      productIds: [],
      message: "",
    },
  });

  const quantity = Math.max(1, watch("quantity", 1));
  const productId = request?.productId || "";

  // Fetch Available Asset IDs for the request's product
  const { data: availableAssetIds = [] } = useQuery({
    queryKey: ["assetIds", productId],
    queryFn: async () => {
      const res = await axiosPublic.get(
        `/purchases/asset-ids/${productId}`
      );
      return res.data;
    },
    enabled: !!productId && isOpen,
  });

  // Set initial data when modal opens with request data
  useEffect(() => {
    if (isOpen && request) {
      reset({
        quantity: request.quantity || 1,
        productIds: [],
        message: request.message || "",
      });
    } else if (isOpen && !request) {
      reset({
        quantity: 1,
        productIds: [],
        message: "",
      });
    }
  }, [isOpen, request, reset]);

  const handleClose = () => {
    reset({
      quantity: 1,
      productIds: [],
      message: "",
    });
    setUserPage(1);
    onClose();
  };

  if (!isOpen || !request) return null;

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 relative max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3"
        >
          ✕
        </button>

        <h3 className="text-xl font-bold mb-4">Approve Asset Request</h3>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Request Info (Read-only) */}
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div>
              <label className="block text-sm font-medium text-gray-600">
                User
              </label>
              <p className="text-gray-800">
                {request.userInfo?.name || request.userEmail}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600">
                Asset
              </label>
              <p className="text-gray-800">
                {request.productName || request.assetName || "N/A"}
              </p>
              <p className="text-xs text-gray-500">{request.productId}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600">
                Requested Quantity
              </label>
              <p className="text-gray-800">{request.quantity}</p>
            </div>
            {request.message && (
              <div>
                <label className="block text-sm font-medium text-gray-600">
                  User Message
                </label>
                <p className="text-gray-800">{request.message}</p>
              </div>
            )}
          </div>

          {/* Quantity (Editable) */}
          <div>
            <label className="block mb-1 font-medium">Quantity to Approve</label>
            <input
              type="number"
              className="input input-bordered w-full"
              {...register("quantity", { required: true, min: 1 })}
              defaultValue={request.quantity || 1}
            />
            {errors.quantity && (
              <p className="text-red-500 text-sm mt-1">
                Quantity is required
              </p>
            )}
          </div>

          {/* Product IDs Input */}
          <div>
            <label className="block mb-1 font-medium">
              Select Asset IDs (Need {quantity})
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border p-2 rounded">
              {availableAssetIds.length === 0 && (
                <p className="text-gray-400 col-span-2">
                  {productId
                    ? "No Asset IDs available"
                    : "Loading asset IDs..."}
                </p>
              )}

              {availableAssetIds.map((id) => (
                <label key={id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    value={id}
                    {...register("productIds", {
                      validate: (value) =>
                        value.length === Number(quantity) ||
                        `You must select ${quantity} asset IDs`,
                    })}
                  />
                  {id}
                </label>
              ))}
            </div>

            {errors.productIds && (
              <p className="text-red-500 text-sm mt-1">
                {errors.productIds.message}
              </p>
            )}
          </div>

          {/* Message (Optional) */}
          <div>
            <label className="block mb-1 font-medium">Approval Message (Optional)</label>
            <textarea
              className="textarea textarea-bordered w-full"
              {...register("message")}
              placeholder="Add a message for the user..."
            />
          </div>

          {/* Submit Button */}
          <button type="submit" className="btn btn-primary w-full">
            Approve & Send Assets
          </button>
        </form>
      </div>
    </div>
  );
};

export default SendAssetsModal;
