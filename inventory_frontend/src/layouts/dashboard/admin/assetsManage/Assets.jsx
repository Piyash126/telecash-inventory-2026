import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { FaEdit, FaPlus, FaTrash } from "react-icons/fa";
import Swal from "sweetalert2";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";
import useCategories from "../../../../hooks/useCategories";
import useSubcategories from "../../../../hooks/useSubcategories";
import useBrands from "../../../../hooks/useBrands";
import { NavLink } from "react-router-dom";

export default function Assets() {
  const axiosPublic = useAxiosPublic();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  const [categories] = useCategories();
  const [subcategories] = useSubcategories();
  const [brands] = useBrands();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm();

  // Watch categoryId to filter subcategories
  const categoryId = watch("categoryId");

  // Update subcategories when category changes
  useEffect(() => {
    if (categoryId) {
      setSelectedCategoryId(categoryId);
      setValue("subCategoryId", "");
    } else {
      setSelectedCategoryId("");
    }
  }, [categoryId, setValue]);

 
  // Fetch assets
  const {
    data: assets = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["assets"],
    queryFn: async () => {
      const res = await axiosPublic.get("/assets");
      return res.data;
    },
  });

  // Filter subcategories based on selected category
  const filteredSubcategories = subcategories.filter(
    (sub) => sub.categoryId === selectedCategoryId
  );

  // Update asset mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axiosPublic.patch(`/assets/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      Swal.fire({
        icon: "success",
        title: "Asset Updated!",
        text: "Asset has been updated successfully.",
        showConfirmButton: false,
        timer: 2000,
      });
      handleCloseModal();
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.response?.data?.message || "Failed to update asset.",
      });
    },
  });

  // Delete asset mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axiosPublic.delete(`/assets/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      Swal.fire({
        icon: "success",
        title: "Asset Deleted!",
        text: "Asset has been deleted successfully.",
        showConfirmButton: false,
        timer: 2000,
      });
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.response?.data?.message || "Failed to delete asset.",
      });
    },
  });

  // Handle form submit
  const onSubmit = (data) => {
    if (editingAsset) {
      updateMutation.mutate({ id: editingAsset._id, data });
    }
  };

  // Open modal for edit
  const handleEdit = (asset) => {
    setEditingAsset(asset);
    
    // Find category and subcategory IDs from asset data
    // If asset has categoryId/subCategoryId, use them; otherwise try to match by name
    let categoryIdValue = asset.categoryId || "";
    let subCategoryIdValue = asset.subCategoryId || "";

    // If no IDs, try to find by name
    if (!categoryIdValue && asset.category) {
      const foundCategory = categories.find((cat) => cat.name === asset.category);
      categoryIdValue = foundCategory?._id || "";
    }

    if (!subCategoryIdValue && asset.subcategory) {
      const foundSubcategory = subcategories.find(
        (sub) => sub.name === asset.subcategory
      );
      subCategoryIdValue = foundSubcategory?._id || "";
    }

    // Find brand ID
    let brandIdValue = asset.brandId || "";
    if (!brandIdValue && asset.productBrand) {
      const foundBrand = brands.find((brand) => brand.name === asset.productBrand);
      brandIdValue = foundBrand?._id || "";
    }

 

    setSelectedCategoryId(categoryIdValue);
    
    reset({
      name: asset.productName || asset.name || "",
      categoryId: categoryIdValue,
      subCategoryId: subCategoryIdValue,
      brand: brandIdValue,
       unit: asset.unit || "",
    });
    setIsModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingAsset(null);
    setSelectedCategoryId("");
    reset();
  };

  // Handle delete with confirmation
  const handleDelete = (asset) => {
    Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete ${asset.productName || asset.name || "this asset"}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteMutation.mutate(asset._id);
      }
    });
  };

  // Helper function to get category name
  const getCategoryName = (asset) => {
    if (asset.categoryId) {
      const category = categories.find((cat) => cat._id === asset.categoryId);
      return category?.name || asset.category || "-";
    }
    return asset.category || "-";
  };

  // Helper function to get subcategory name
  const getSubcategoryName = (asset) => {
    if (asset.subCategoryId) {
      const subcategory = subcategories.find(
        (sub) => sub._id === asset.subCategoryId
      );
      return subcategory?.name || asset.subcategory || "-";
    }
    return asset.subcategory || "-";
  };

  // Helper function to get brand name
  const getBrandName = (asset) => {
    if (asset.brandId) {
      const brand = brands.find((brand) => brand._id === asset.brandId);
      return brand?.name || asset.productBrand || "-";
    }
    return asset.productBrand || "-";
  };

 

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
        <div className="alert alert-error">
          <span>Error loading assets: {error.message}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Assets Management</h2>
        <NavLink  to="/dashboard/assetAdd">
            <button className="btn btn-primary">
                <FaPlus /> Add Asset
            </button>
        </NavLink>
      </div>

      {/* Assets Table */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Subcategory</th>
                  <th>Brand</th>
                  <th>Quantity</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {assets.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-12">
                      <div className="flex flex-col items-center gap-2">
                        <p className="text-lg font-semibold text-base-content/70">
                          No assets found
                        </p>
                        <p className="text-sm text-base-content/50">
                          Add assets from the "Add Asset" page
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  assets.map((asset, index) => (
                    <tr key={asset._id} className="hover">
                      <th className="font-bold">{index + 1}</th>
                      <td className="font-semibold">
                        {asset.productName || asset.name || "-"}
                      </td>
                      <td>{getCategoryName(asset)}</td>
                      <td>{getSubcategoryName(asset)}</td>
                      <td>{getBrandName(asset)}</td>
                      <td>{asset.quantity || <span className="text-base-content/30">00</span>} {asset.unit}</td>
                      <td>
                        <div className="flex gap-2 justify-center">
                          <button
                            onClick={() => handleEdit(asset)}
                            className="btn btn-sm btn-info gap-2"
                          >
                            <FaEdit /> Edit
                          </button>
                          <button
                            onClick={() => handleDelete(asset)}
                            className="btn btn-sm btn-error gap-2"
                            disabled={deleteMutation.isPending}
                          >
                            {deleteMutation.isPending ? (
                              <span className="loading loading-spinner loading-xs"></span>
                            ) : (
                              <FaTrash />
                            )}
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal for Edit */}
      {isModalOpen && (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-2xl bg-white">
            <form method="dialog">
              <button
                onClick={handleCloseModal}
                className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
              >
                ✕
              </button>
            </form>
            <h3 className="font-bold text-2xl mb-6">Edit Asset</h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div className="form-control md:col-span-2">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Asset Name <span className="text-error">*</span>
                    </span>
                  </label>
                  <input
                    type="text"
                    {...register("name", { required: "Name is required" })}
                    className={`input input-bordered w-full ${
                      errors.name ? "input-error" : ""
                    }`}
                    placeholder="Enter asset name"
                  />
                  {errors.name && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.name.message}
                      </span>
                    </label>
                  )}
                </div>

                {/* Category */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Category <span className="text-error">*</span>
                    </span>
                  </label>
                  <select
                    {...register("categoryId", { required: "Category is required" })}
                    className={`select select-bordered w-full bg-white ${
                      errors.categoryId ? "select-error" : ""
                    }`}
                  >
                    <option value="">Select Category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  {errors.categoryId && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.categoryId.message}
                      </span>
                    </label>
                  )}
                </div>

                {/* Subcategory */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Subcategory <span className="text-error">*</span>
                    </span>
                  </label>
                  <select
                    {...register("subCategoryId", {
                      required: "Subcategory is required",
                    })}
                    disabled={!selectedCategoryId}
                    className={`select select-bordered w-full bg-white ${
                      errors.subCategoryId ? "select-error" : ""
                    }`}
                  >
                    <option value="">Select Subcategory</option>
                    {filteredSubcategories.map((subcategory) => (
                      <option key={subcategory._id} value={subcategory._id}>
                        {subcategory.name}
                      </option>
                    ))}
                  </select>
                  {errors.subCategoryId && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.subCategoryId.message}
                      </span>
                    </label>
                  )}
                </div>

                {/* Brand */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Brand</span>
                  </label>
                  <select
                    {...register("brand")}
                    className="select select-bordered w-full bg-white"
                  >
                    <option value="">Select Brand</option>
                    {brands.map((brand) => (
                      <option key={brand._id} value={brand._id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Unit */}
                <div className="form-control md:col-span-2">
                  <label className="label">
                    <span className="label-text font-semibold">Unit</span>
                  </label>
                  <input
                    type="text"
                    {...register("unit")}
                    className="input input-bordered w-full"
                    placeholder="e.g., pcs, box, kg"
                  />
                </div>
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
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? (
                    <>
                      <span className="loading loading-spinner"></span>
                      Updating...
                    </>
                  ) : (
                    <>
                      <FaEdit /> Update Asset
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

