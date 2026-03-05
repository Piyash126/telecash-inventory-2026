import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useAssets from "../../../../../hooks/useAssets";
import useAxiosPublic from "../../../../../hooks/useAxiosPublic";
import { AuthContext } from "../../../../../providers/AuthProvider";

const CreateAssetsModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
}) => {
  const axiosPublic = useAxiosPublic();
  const queryClient = useQueryClient();
  const { user } = useContext(AuthContext);
  const [assets] = useAssets();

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
      userEmail: "",
      productId: "",
      message: "",
    },
  });

  const quantity = Math.max(1, watch("quantity", 1));
  const selectedProductId = watch("productId");

  /* ================= USERS ================= */
  const { data: usersData = {} } = useQuery({
    queryKey: ["users", userPage],
    queryFn: async () => {
      const res = await axiosPublic.get(
        `/users?page=${userPage}&limit=${userLimit}`
      );
      return res.data;
    },
    enabled: isOpen,
    keepPreviousData: true,
  });

  const users = usersData.users || [];

  /* ================= AVAILABLE ASSET IDS ================= */
  const { data: availableAssetIds = [] } = useQuery({
    queryKey: ["assetIds", selectedProductId],
    queryFn: async () => {
      const res = await axiosPublic.get(
        `/purchases/asset-ids/${selectedProductId}`
      );
      return res.data;
    },
    enabled: !!selectedProductId && isOpen,
  });

  /* ================= USED ASSETS ================= */
  const { data: usedAssets = [] } = useQuery({
    queryKey: ["used-assets"],
    queryFn: async () => {
      const res = await axiosPublic.get("/assets-request/approved-used");
      return res.data;
    },
    enabled: isOpen,
  });

  /* ================= SELECTED PRODUCT ================= */
  const selectedProduct = assets.find(
    (asset) => asset._id === selectedProductId
  );

  /* ================= USED IDS ================= */
  const usedIds =
    usedAssets.find(
      (ua) => ua.productName === selectedProduct?.productName
    )?.returnedAssets || [];

  /* ================= FILTER AVAILABLE IDS ================= */
  const filteredAvailableIds = availableAssetIds.filter(
    (id) => !usedIds.includes(id)
  );

  /* ================= RESET ================= */
  useEffect(() => {
    if (isOpen) {
      reset({
        quantity: initialData?.quantity || 1,
        productIds: [],
        userEmail: initialData?.userEmail || "",
        productId: initialData?.productId || "",
        message: initialData?.message || "",
      });
      setUserPage(1);
    }
  }, [isOpen, initialData, reset]);

  const handleClose = () => {
    reset();
    setUserPage(1);
    onClose();
  };

  /* ================= FINAL SUBMIT ================= */
  const handleFinalSubmit = async (data) => {
    await onSubmit({ ...data });

    queryClient.invalidateQueries(["used-assets"]);
    queryClient.invalidateQueries(["assetIds", selectedProductId]);

    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={handleClose}
          className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3"
        >
          ✕
        </button>

        <h3 className="text-xl font-bold mb-4">
          Create Asset Request for User
        </h3>

        <form
          onSubmit={handleSubmit(handleFinalSubmit)}
          className="space-y-4"
        >
          {/* USER */}
          <div>
            <label className="block mb-1 font-medium">Select User</label>
            <select
              className="select select-bordered w-full bg-gray-100"
              {...register("userEmail", { required: true })}
            >
              <option value="">Select User</option>
              {users.map((u) => (
                <option key={u._id} value={u.email}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
            {errors.userEmail && (
              <p className="text-red-500 text-sm">User is required</p>
            )}
          </div>

          {/* ASSET */}
          <div>
            <label className="block mb-1 font-medium">Select Asset</label>
            <select
              className="select select-bordered w-full bg-gray-100"
              {...register("productId", { required: true })}
            >
              <option value="">Select Asset</option>
              {assets
                .filter((a) => a.quantity > 0)
                .map((a) => {
                  const availableCount =
                    selectedProductId === a._id
                      ? filteredAvailableIds.length
                      : a.quantity;

                  return (
                    <option key={a._id} value={a._id}>
                      {a.productName || a.name} (Available: {availableCount})
                    </option>
                  );
                })}
            </select>
            {errors.productId && (
              <p className="text-red-500 text-sm">Asset is required</p>
            )}
          </div>

          {/* QUANTITY */}
          <div>
            <label className="block mb-1 font-medium">Quantity</label>
            <input
              type="number"
              className="input input-bordered w-full"
              {...register("quantity", { min: 1 })}
            />
          </div>

          {/* ASSET IDS */}
          <div>
            <label className="block mb-1 font-medium">
              Select Asset IDs (Need {quantity})
            </label>

            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border p-2 rounded">
              {filteredAvailableIds.map((id) => (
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

              {filteredAvailableIds.length === 0 && (
                <p className="text-gray-400 col-span-2">
                  No available asset IDs
                </p>
              )}
            </div>

            {errors.productIds && (
              <p className="text-red-500 text-sm">
                {errors.productIds.message}
              </p>
            )}
          </div>

          {/* MESSAGE */}
          <div>
            <label className="block mb-1 font-medium">Message</label>
            <textarea
              className="textarea textarea-bordered w-full"
              {...register("message")}
            />
          </div>

          <button type="submit" className="btn btn-primary w-full">
            Create & Approve Request
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateAssetsModal;
