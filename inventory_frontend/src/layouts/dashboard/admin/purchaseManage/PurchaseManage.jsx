import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  FaEdit,
  FaFileInvoice,
  FaPlus,
  FaTimes,
  FaTrash,
} from "react-icons/fa";
import Swal from "sweetalert2";
import useAssets from "../../../../hooks/useAssets";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";
import { AuthContext } from "../../../../providers/AuthProvider";

export default function PurchaseManage() {
  const axiosPublic = useAxiosPublic();
  const queryClient = useQueryClient();
  const { user } = useContext(AuthContext);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState(null);
  const [items, setItems] = useState([
    { productName: "", assetName: "", unit: "", qty: "", price: "" },
  ]);
  const [assets] = useAssets();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm();

  const watchItems = watch("items") || items;
  const watchTotalPrice = watch("totalPrice") || 0;
  const watchPaymentAmount = watch("paymentAmount") || 0;

  // Fetch Vendors
  const {
    data: vendors = [],
    isLoading: vendorsLoading,
    error: vendorsError,
  } = useQuery({
    queryKey: ["vendors"],
    queryFn: async () => (await axiosPublic.get("/vendors")).data,
  });

  // Fetch Purchases
  const {
    data: purchases = [],
    isLoading: purchasesLoading,
    error: purchasesError,
  } = useQuery({
    queryKey: ["purchases"],
    queryFn: async () => (await axiosPublic.get("/purchases")).data,
  });

  // Active vendors for dropdown
  const activeVendors = vendors.filter((v) => v.status === "active");

  // Calculate total price
  useEffect(() => {
    const total = watchItems.reduce(
      (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0),
      0
    );
    setValue("totalPrice", total);
    setValue("purchasePrice", total);
  }, [watchItems, setValue]);

  // Calculate payment status
  // useEffect(() => {
  //   const total = Number(watchTotalPrice) || 0;
  //   const payment = Number(watchPaymentAmount) || 0;
  //   setValue("paymentStatus", payment >= total && total > 0 ? "paid" : "due");
  // }, [watchTotalPrice, watchPaymentAmount, setValue]);

  useEffect(() => {
  if (watchPaymentAmount >= watchTotalPrice && watchTotalPrice > 0) {
    setValue("paymentStatus", "paid");
  } else {
    setValue("paymentStatus", "due");
  }
}, [watchPaymentAmount, watchTotalPrice, setValue]);

  // Mutations
  const createMutation = useMutation({
    mutationFn: async (data) => axiosPublic.post("/purchases", data),
    onSuccess: () => {
      queryClient.invalidateQueries(["purchases"]);
      Swal.fire({
        icon: "success",
        title: "Purchase Created!",
        timer: 2000,
        showConfirmButton: false,
      });
      handleCloseModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) =>
      axiosPublic.patch(`/purchases/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["purchases"]);
      Swal.fire({
        icon: "success",
        title: "Purchase Updated!",
        timer: 2000,
        showConfirmButton: false,
      });
      handleCloseModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => axiosPublic.delete(`/purchases/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(["purchases"]);
      Swal.fire({
        icon: "success",
        title: "Purchase Deleted!",
        timer: 2000,
        showConfirmButton: false,
      });
    },
  });

  // Handlers
  const handleAddItem = () => {
    const newItems = [
      ...items,
      {
        // আগের ফিল্ডগুলো
        productName: "",
        assetName: "",
        unit: "",
        qty: "",
        price: "",

        // নতুন ফিল্ডগুলো
        productId: "",
        assetIds: [],
      },
    ];

    setItems(newItems); // React state update
    setValue("items", newItems); // react-hook-form sync
  };

  const handleRemoveItem = (index) => {
    if (items.length > 1) {
      const newItems = items.filter((_, i) => i !== index);
      setItems(newItems);
      setValue("items", newItems);
    }
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
    setValue("items", newItems);
  };

  const handleCreate = () => {
    setEditingPurchase(null);
    setItems([
      { productName: "", assetName: "", unit: "", qty: "", price: "" },
    ]);
    reset({
      vendorId: "",
      orderStatus: "ordered",
      purchaseDate: new Date().toISOString().split("T")[0],
      items: [{ productName: "", assetName: "", unit: "", qty: "", price: "" }],
      totalPrice: 0,
      purchasePrice: 0,
      paymentAmount: 0,
      dueAmount: 0,
      note: "",
      paymentStatus: "due",
    });
    setIsModalOpen(true);
  };

  const handleEdit = (purchase) => {
    setEditingPurchase(purchase);
    const purchaseItems = (purchase.items || []).map((it) => ({
  productId: it.productId,
  productName: it.productName,
  assetName:
    it.assetName ||
    assets.find((a) => a._id === it.productId)?.name ||
    "",
  unit:
    it.unit ||
    assets.find((a) => a._id === it.productId)?.unit ||
    "",
  qty: it.qty,
  price: it.price,
  assetIds: it.assetIds || [],   // ⭐ MUST
}));
    setItems(
      purchaseItems.length
        ? purchaseItems
        : [{ productName: "", assetName: "", unit: "", qty: "", price: "" }]
    );
    reset({
      vendorId: purchase.vendorId || "",
      orderStatus: purchase.orderStatus || "ordered",
      purchaseDate: purchase.purchaseDate
        ? purchase.purchaseDate.split("T")[0]
        : new Date().toISOString().split("T")[0],
      items: purchaseItems,
      totalPrice: purchase.totalPrice || 0,
      purchasePrice: purchase.purchasePrice || purchase.totalPrice || 0,
      paymentAmount: purchase.paymentAmount || 0,
      dueAmount: purchase.dueAmount || 0,
      note: purchase.note || "",
      paymentStatus: purchase.paymentStatus || "due",
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPurchase(null);
    setItems([
      { productName: "", assetName: "", unit: "", qty: "", price: "" },
    ]);
    reset();
  };

  const handleDelete = (purchase) => {
    Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete this purchase?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) deleteMutation.mutate(purchase._id);
    });
  };

  // --------------------- onSubmit ---------------------
  // const onSubmit = (data) => {
  //   if (!items.length) {
  //     Swal.fire({ icon: "error", title: "Add at least one item" });
  //     return;
  //   }

  //   const formattedItems = items.map((item) => ({
  //     productName: item.productName,
  //     productId: item.productId,
  //     assetName: item.assetName || "",
  //     unit: item.unit || "",
  //     qty: Number(item.qty),
  //     price: Number(item.price),
  //     assetIds: item.assetIds || [],
  //   }));

  //   const totalPrice = formattedItems.reduce(
  //     (sum, i) => sum + i.qty * i.price,
  //     0
  //   );
  //   const paymentAmount = Number(data.paymentAmount) || 0;
  //   const vendorInfo = vendors.find((v) => v._id === data.vendorId) || {};

  //   const purchaseData = {
  //     ...data,
  //     items: formattedItems,
  //     totalPrice,
  //     purchasePrice: Number(data.purchasePrice) || totalPrice,
  //     paymentAmount,
  //     dueAmount:
  //       totalPrice - paymentAmount > 0 ? totalPrice - paymentAmount : 0,
  //     paymentStatus:
  //       paymentAmount >= totalPrice && totalPrice > 0 ? "paid" : "due",
  //     createdBy: user?.email || user?.displayName || "unknown",
  //     vendorPhone: vendorInfo.phone || "-",
  //     vendorAddress: vendorInfo.address || "-",
  //   };

  //   if (editingPurchase) {
  //     updateMutation.mutate({ id: editingPurchase._id, data: purchaseData });
  //   } else {
  //     createMutation.mutate(purchaseData);
  //   }
  // };

  const onSubmit = (data) => {
  // ❌ Item না থাকলে
  if (!items.length) {
    Swal.fire({ icon: "error", title: "Add at least one item" });
    return;
  }

  // ================== 🔐 Asset ID Validation ==================

  // 🔹 1. সব current assetId এক array তে আনা
  const currentAssetIds = items
    .flatMap(item => item.assetIds || [])
    .filter(id => id && id.trim() !== "");

  // 🔹 2. ফর্মের ভেতরের duplicate assetId
  const hasInternalDuplicate =
    new Set(currentAssetIds).size !== currentAssetIds.length;

  if (hasInternalDuplicate) {
    Swal.fire({
      icon: "error",
      title: "Duplicate Asset ID",
      text: "একই Asset ID একাধিকবার দেওয়া হয়েছে। অনুগ্রহ করে ইউনিক Asset ID দিন।",
    });
    return;
  }

  // 🔹 3. আগের purchase-এর সাথে conflict
  const alreadyTaken = currentAssetIds.find(id =>
    oldAssetIds.includes(id)
  );

  if (alreadyTaken) {
    Swal.fire({
      icon: "error",
      title: "Asset ID Already Exists",
      text: `Asset ID "${alreadyTaken}" আগেই ব্যবহার করা হয়েছে।`,
    });
    return;
  }

  // ================== ✅ Original Logic (UNCHANGED) ==================

  const formattedItems = items.map((item) => ({
    productName: item.productName,
    productId: item.productId,
    assetName: item.assetName || "",
    unit: item.unit || "",
    qty: Number(item.qty),
    price: Number(item.price),
    assetIds: item.assetIds || [],
  }));

  const totalPrice = formattedItems.reduce(
    (sum, i) => sum + i.qty * i.price,
    0
  );

  const paymentAmount = Number(data.paymentAmount) || 0;
  const vendorInfo = vendors.find((v) => v._id === data.vendorId) || {};

  const purchaseData = {
    ...data,
    items: formattedItems,
    totalPrice,
    purchasePrice: Number(data.purchasePrice) || totalPrice,
    paymentAmount,
    dueAmount:
      totalPrice - paymentAmount > 0 ? totalPrice - paymentAmount : 0,
    paymentStatus:
      paymentAmount >= totalPrice && totalPrice > 0 ? "paid" : "due",
    createdBy: user?.email || user?.displayName || "unknown",
    vendorPhone: vendorInfo.phone || "-",
    vendorAddress: vendorInfo.address || "-",
  };

  if (editingPurchase) {
    updateMutation.mutate({ id: editingPurchase._id, data: purchaseData });
  } else {
    createMutation.mutate(purchaseData);
  }
};


  const getVendorName = (purchase) =>
    vendors.find((v) => v._id === purchase.vendorId)?.name || "-";

  const generateInvoicePDF = (purchase) => {
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      doc.setFontSize(18);
      doc.text("PURCHASE INVOICE", 105, 20, { align: "center" });

      doc.setFontSize(11);
      doc.text(`Vendor: ${getVendorName(purchase)}`, 14, 35);
      doc.text(`Phone: ${purchase.vendorPhone || "-"}`, 14, 42);
      doc.text(`Address: ${purchase.vendorAddress || "-"}`, 14, 49);
      doc.text(
        `Purchase Date: ${
          purchase.purchaseDate
            ? new Date(purchase.purchaseDate).toLocaleDateString()
            : "-"
        }`,
        140,
        35
      );
      doc.text(`Created By: ${purchase.createdBy || "-"}`, 140, 42);

      // ===== Table Body =====
      const tableBody = [];

      purchase.items.forEach((item, index) => {
        const total = item.qty * item.price;
        tableBody.push([
          index + 1,
          item.assetName || item.productName,
          item.unit,
          item.qty,
          item.price,
          total,
        ]);

        // ✅ Add Asset IDs as separate lines in the table
        if (item.assetIds && item.assetIds.length > 0) {
          item.assetIds.forEach((id) => {
            tableBody.push(["", `- ${id}`, "", "", "", ""]);
          });
        }
      });

      autoTable(doc, {
        startY: 60,
        head: [["#", "Product", "Unit", "Qty", "Price", "Total"]],
        body: tableBody,
        theme: "grid",
        styles: { fontSize: 10 },
        headStyles: { fillColor: [22, 160, 133] },
      });

      const finalY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(12);
      doc.text(`Total Amount: BDT ${purchase.totalPrice}`, 14, finalY);
      doc.text(`Paid Amount: BDT ${purchase.paymentAmount}`, 14, finalY + 7);
      doc.text(`Due Amount: BDT ${purchase.dueAmount}`, 14, finalY + 14);

      doc.save(`Invoice_${purchase._id}.pdf`);
    } catch (error) {
      console.error("Invoice PDF Error:", error);
      Swal.fire({
        icon: "error",
        title: "Invoice download failed",
        text: error.message,
      });
    }
  };

  if (vendorsLoading || purchasesLoading)
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );

  if (vendorsError || purchasesError)
    return <div className="alert alert-error p-6">Error loading data</div>;

  const oldAssetIds = purchases
  ?.flatMap(p => p.items || [])
  .flatMap(item => item.assetIds || []) || [];

  return (
    <div className="p-3 sm:p-4 md:p-6 space-y-4">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <h2 className="text-xl sm:text-2xl font-bold">Purchase Management</h2>
        <button
          onClick={handleCreate}
          className="btn btn-primary gap-2 w-full sm:w-auto"
        >
          <FaPlus /> Add Purchase
        </button>
      </div>

      {/* MOBILE CARDS */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {purchases.length === 0 ? (
          <div className="text-center py-10 bg-base-200 rounded-xl">
            No purchases found
          </div>
        ) : (
          purchases.map((purchase) => (
            <div
              key={purchase._id}
              className="bg-base-100 shadow-md rounded-xl p-4 border space-y-2"
            >
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-bold text-base leading-tight break-words">
                  {getVendorName(purchase)}
                </h3>
                <span
                  className={`badge badge-sm ${
                    purchase.orderStatus === "received"
                      ? "badge-success"
                      : "badge-warning"
                  }`}
                >
                  {purchase.orderStatus}
                </span>
              </div>
              <p className="text-sm break-words">
                <span className="font-semibold">Products:</span>{" "}
                {purchase.items.map((i) => i.assetName).join(", ")}
              </p>
              <p className="text-sm">
                <span className="font-semibold">Date:</span>{" "}
                {purchase.purchaseDate
                  ? new Date(purchase.purchaseDate).toLocaleDateString()
                  : "-"}
              </p>
              <p className="text-sm">
                <span className="font-semibold">Phone:</span>{" "}
                {purchase.vendorPhone || "-"}
              </p>
              <p className="text-sm break-words">
                <span className="font-semibold">Address:</span>{" "}
                {purchase.vendorAddress || "-"}
              </p>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <div className="bg-base-200 p-2 rounded-lg text-center">
                  <p className="text-xs opacity-70">Qty</p>
                  <p className="font-bold">
                    {purchase.items.reduce((sum, i) => sum + i.qty, 0)}
                  </p>
                </div>
                <div className="bg-base-200 p-2 rounded-lg text-center">
                  <p className="text-xs opacity-70">Total</p>
                  <p className="font-bold">BDT {purchase.totalPrice}</p>
                </div>
                <div className="bg-base-200 p-2 rounded-lg text-center">
                  <p className="text-xs opacity-70">Paid</p>
                  <p className="font-bold">BDT {purchase.paymentAmount}</p>
                </div>
                <div className="bg-base-200 p-2 rounded-lg text-center">
                  <p className="text-xs opacity-70">Due</p>
                  <p className="font-bold">BDT {purchase.dueAmount}</p>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => handleEdit(purchase)}
                  className="btn btn-info btn-sm flex-1"
                >
                  <FaEdit /> Edit
                </button>
                <button
                  onClick={() => handleDelete(purchase)}
                  className="btn btn-error btn-sm flex-1"
                >
                  <FaTrash /> Delete
                </button>
                <button
                  onClick={() => generateInvoicePDF(purchase)}
                  className="btn btn-success btn-sm flex-1"
                >
                  <FaFileInvoice /> Invoice
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* DESKTOP TABLE */}
      <div className="hidden md:block overflow-x-auto">
        <table className="table table-zebra min-w-[1200px]">
          <thead>
            <tr>
              <th>#</th>
              <th>Vendor</th>
              <th>Products</th>
              <th>Date</th>
              <th>Status</th>
              <th>Qty</th>
              <th>Total</th>
              <th>Paid</th>
              <th>Due</th>
              <th>Created By</th>
              <th>Phone</th>
              <th>Address</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {purchases.length === 0 ? (
              <tr>
                <td colSpan="13" className="text-center py-12">
                  No purchases found
                </td>
              </tr>
            ) : (
              purchases.map((purchase, index) => (
                <tr key={purchase._id} className="align-top">
                  <td>{index + 1}</td>
                  <td className="max-w-[140px] break-words whitespace-normal">
                    {getVendorName(purchase)}
                  </td>
                  <td className="max-w-[220px] break-words whitespace-normal">
                    {purchase.items.map((i) => i.assetName).join(", ")}
                  </td>
                  <td>
                    {purchase.purchaseDate
                      ? new Date(purchase.purchaseDate).toLocaleDateString()
                      : "-"}
                  </td>
                  <td>
                    <span
                      className={`badge badge-sm ${
                        purchase.orderStatus === "received"
                          ? "badge-success"
                          : "badge-warning"
                      }`}
                    >
                      {purchase.orderStatus}
                    </span>
                  </td>
                  <td>{purchase.items.reduce((sum, i) => sum + i.qty, 0)}</td>
                  <td>BDT {purchase.totalPrice}</td>
                  <td>BDT {purchase.paymentAmount}</td>
                  <td>BDT {purchase.dueAmount}</td>
                  <td className="max-w-[140px] break-all whitespace-normal leading-tight">
                    {purchase.createdBy}
                  </td>
                  <td>{purchase.vendorPhone || "-"}</td>
                  <td className="max-w-[180px] break-words whitespace-normal">
                    {purchase.vendorAddress || "-"}
                  </td>
                  <td className="flex gap-1 justify-center">
                    <button
                      onClick={() => handleEdit(purchase)}
                      className="btn btn-xs btn-info"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(purchase)}
                      className="btn btn-xs btn-error"
                    >
                      <FaTrash />
                    </button>
                    <button
                      onClick={() => generateInvoicePDF(purchase)}
                      className="btn btn-xs btn-success"
                    >
                      <FaFileInvoice />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {/* MODAL */}
      {isModalOpen && (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-4xl bg-white max-h-[90vh] overflow-y-auto">
            {/* Close button */}
            <form method="dialog">
              <button
                onClick={handleCloseModal}
                className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
              >
                ✕
              </button>
            </form>

            <h3 className="font-bold text-2xl mb-6">
              {editingPurchase ? "Edit Purchase" : "Add New Purchase"}
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Vendor */}
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-semibold">
                    Vendor <span className="text-error">*</span>
                  </span>
                </label>
                <div className="relative">
                  <select
                    {...register("vendorId", {
                      required: "Vendor is required",
                    })}
                    className={`w-full bg-white border rounded-xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                      errors.vendorId
                        ? "border-error focus:ring-error/50"
                        : "border-base-300"
                    }`}
                    disabled={vendorsLoading}
                  >
                    <option value="">Select Vendor</option>
                    {activeVendors.map((vendor) => (
                      <option key={vendor._id} value={vendor._id}>
                        {vendor.name}{" "}
                        {vendor.companyName ? `(${vendor.companyName})` : ""}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    ▼
                  </span>
                </div>
                {errors.vendorId && (
                  <label className="label">
                    <span className="label-text-alt text-error">
                      {errors.vendorId.message}
                    </span>
                  </label>
                )}
              </div>

              {/* Order Status & Purchase Date */}
              <div
                className={`w-full bg-white border rounded-xl p-2 flex flex-col md:flex-row justify-between gap-4 ${
                  errors.vendorId ? "border-error" : "border-base-300"
                }`}
              >
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Order Status <span className="text-error">*</span>
                    </span>
                  </label>
                  <select
                    {...register("orderStatus", {
                      required: "Order status is required",
                    })}
                    className={`select select-bordered w-full bg-white ${
                      errors.orderStatus ? "select-error" : ""
                    }`}
                  >
                    <option value="ordered">Ordered</option>
                    <option value="received">Received</option>
                  </select>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Purchase Date <span className="text-error">*</span>
                    </span>
                  </label>
                  <input
                    type="date"
                    {...register("purchaseDate", {
                      required: "Purchase date is required",
                    })}
                    className={`input input-bordered w-full ${
                      errors.purchaseDate ? "input-error" : ""
                    }`}
                  />
                </div>
              </div>

              {/* Items Section */}
              {/* Items Section */}
<div className="form-control">
  <div className="flex justify-between items-center mb-2">
    <label className="label">
      <span className="label-text font-semibold">
        Items <span className="text-error">*</span>
      </span>
    </label>
    <button
      type="button"
      onClick={handleAddItem}
      className="btn btn-sm btn-primary"
    >
      <FaPlus /> Add Item
    </button>
  </div>

  <div className="space-y-2 border p-4 rounded-lg bg-gray-50">
    {items.map((item, index) => {
      const qty = parseFloat(item.qty) || 0;
      const price = parseFloat(item.price) || 0;
      const lineTotal = (qty * price).toFixed(2);

      return (
        <div key={index} className="space-y-1">
          {/* Main Row */}
          <div className="grid grid-cols-12 gap-2 items-end">
            {/* Product */}
            <div className="col-span-4">
              <select
                value={item.productId || ""}
                onChange={(e) => {
                  const productId = e.target.value;
                  const asset = assets.find((a) => a._id === productId);
                  handleItemChange(index, "productId", productId);
                  handleItemChange(
                    index,
                    "productName",
                    asset?.productName || asset?.name || ""
                  );
                  handleItemChange(index, "unit", asset?.unit || "");
                }}
                className="select select-bordered w-full bg-white"
                required
              >
                <option value="">Select Product</option>
                {assets.map((asset) => (
                  <option key={asset._id} value={asset._id}>
                    {asset.productName || asset.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Unit */}
            <div className="col-span-2">
              <input
                type="text"
                value={item.unit || ""}
                className="input input-bordered w-full bg-white"
                placeholder="Unit"
                readOnly
              />
            </div>

            {/* Quantity - ✅ Updated for Edit lock */}
            <div className="col-span-2">
              <input
                type="number"
                value={item.qty || ""}
                readOnly={!!editingPurchase}   // 🔒 Edit হলে lock
                disabled={!!editingPurchase}
                onChange={(e) => {
                  const qty = Math.max(0, Math.floor(Number(e.target.value) || 0));
                  handleItemChange(index, "qty", qty);
                  handleItemChange(index, "assetIds", Array(qty).fill(""));
                }}
                onWheel={(e) => e.target.blur()}   // 🔒 scroll disable
                className={`input input-bordered w-full ${
                  editingPurchase ? "bg-gray-100 cursor-not-allowed" : "bg-white"
                }`}
                placeholder="Qty"
                min="0"
                required
              />
            </div>

            {/* Price */}
            <div className="col-span-2">
              <div className="flex items-center gap-1">
                <span className="text-sm font-semibold">BDT</span>
                <input
                  type="number"
                  value={item.price || ""}
                  onChange={(e) =>
                    handleItemChange(index, "price", Number(e.target.value) || 0)
                  }
                  className="input input-bordered w-full bg-white"
                  placeholder="Price"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
            </div>
          </div>
            <div className="mt-4">
<h1 className="font-semibold">
  Old AssetIds
</h1>

<select className="select select-bordered w-full bg-white -mt-1">
  {purchases?.map((purchase) =>
    purchase.items?.map((item) =>
      item.assetIds?.map((assetId, i) => (
        <option
          key={`${purchase._id}-${i}`}
          value={assetId}
          disabled
        >
          {assetId}
        </option>
      ))
    )
  )}
</select>
</div>

          {/* Asset IDs */}
          {item.assetIds?.length > 0 && (
  <div className="col-span-12 mt-2 p-3 bg-white border rounded">
    <p className="text-sm font-semibold mb-2">
      Asset IDs / Serial Numbers
    </p>

    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
      {/* Asset IDs */}
{item.assetIds?.length > 0 && (
  <div className="col-span-12 mt-2 p-3 bg-white border rounded">
    <p className="text-sm font-semibold mb-2">
      Asset IDs / Serial Numbers
    </p>

    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
      {item.assetIds.map((val, i) => (
        <div key={i} className="flex flex-col">
          <input
            type="text"
            value={val}
            onChange={(e) => {
              const updated = [...item.assetIds];
              updated[i] = e.target.value;
              handleItemChange(index, "assetIds", updated);
            }}
            className="input input-bordered input-sm"
            placeholder={`Asset ID ${i + 1}`}
            required
          />
        </div>
      ))}
    </div>
  </div>
)}

    </div>
  </div>
)}

        </div>
      );
    })}
  </div>

  <input type="hidden" {...register("items", { value: items })} />
</div>


              {/* Total, Purchase Price, Payment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">Total Price</label>
                  <input
                    type="number"
                    {...register("totalPrice")}
                    readOnly
                    className="input input-bordered w-full bg-gray-100"
                    value={items.reduce(
                      (sum, i) =>
                        sum + Number(i.qty || 0) * Number(i.price || 0),
                      0
                    )}
                  />
                </div>

                <div className="form-control">
                  <label className="label">Purchase Price</label>
                  <input
                    type="number"
                    {...register("purchasePrice")}
                    className="input input-bordered w-full"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div className="form-control">
  <label className="label">Payment Amount</label>
  <input
    type="number"
    {...register("paymentAmount")}
    className="input input-bordered w-full"
    onChange={(e) => {
      const payment = parseFloat(e.target.value) || 0;
      const total = items.reduce(
        (sum, i) =>
          sum + Number(i.qty || 0) * Number(i.price || 0),
        0
      );
      setValue(
        "dueAmount",
        total - payment > 0 ? total - payment : 0
      );
    }}
    onWheel={(e) => e.target.blur()}   // 🔒 scroll off
    step="0.01"
    min="0"
  />
</div>


                <div className="form-control">
                  <label className="label">Due Amount</label>
                  <input
                    type="number"
                    {...register("dueAmount")}
                    readOnly
                    className="input input-bordered w-full bg-gray-100"
                  />
                </div>
              </div>

              <div className="form-control">
  <label className="label">
    <span className="label-text font-semibold">
      Payment Status <span className="text-error">*</span>
    </span>
    <span className="label-text-alt text-gray-500">
      (Auto-calculated based on payment amount)
    </span>
  </label>

  <select
    {...register("paymentStatus")}
    className="select select-bordered w-full bg-white"
    disabled   // 🔒 user change করতে পারবে না
  >
    <option value="paid">Paid</option>
    <option value="due">Due</option>
  </select>

  {watchTotalPrice > 0 && (
    <label className="label">
      <span className="label-text-alt">
        {watchPaymentAmount >= watchTotalPrice ? (
          <span className="text-green-600">
            ✓ Payment amount covers total price
          </span>
        ) : (
          <span className="text-orange-600">
            ⚠ Payment amount is less than total price
          </span>
        )}
      </span>
    </label>
  )}
</div>

              {/* Note */}
              <div className="form-control">
                <label className="label">Note</label>
                <textarea
                  {...register("note")}
                  className="textarea textarea-bordered w-full"
                  rows="3"
                  placeholder="Additional notes..."
                />
              </div>

              {/* Modal Actions */}
              <div className="modal-action mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="btn btn-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={
                    createMutation.isPending || updateMutation.isPending
                  }
                >
                  {createMutation.isPending || updateMutation.isPending ? (
                    <>
                      <span className="loading loading-spinner"></span>{" "}
                      Saving...
                    </>
                  ) : editingPurchase ? (
                    <>
                      <FaEdit /> Update Purchase
                    </>
                  ) : (
                    <>
                      <FaPlus /> Create Purchase
                    </>
                  )}
                </button>
                
              </div>
            </form>
          </div>

          <form method="dialog" className="modal-backdrop">
            <button onClick={handleCloseModal}>close</button>
          </form>
        </dialog>
      )}
    </div>
  );
}
