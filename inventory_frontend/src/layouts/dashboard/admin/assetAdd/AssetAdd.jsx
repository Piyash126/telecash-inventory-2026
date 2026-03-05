import { useContext, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";
import useCategories from "../../../../hooks/useCategories";
import useSubcategories from "../../../../hooks/useSubcategories";
import useBrands from "../../../../hooks/useBrands";
import { AuthContext } from "../../../../providers/AuthProvider";

const AssetAdd = () => {
  const axiosPublic = useAxiosPublic();
  const queryClient = useQueryClient();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  const [categories] = useCategories();
  const [subcategories] = useSubcategories();
  const [brands] = useBrands();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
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

 

 
  // Filter subcategories based on selected category
  const filteredSubcategories = subcategories.filter(
    (sub) => sub.categoryId === selectedCategoryId
  );

  // Submit logic
  const onSubmit = async (data) => {
    try {
      // Get category, subcategory, brand, and vendor names for backward compatibility
      const category = categories.find((cat) => cat._id === data.categoryId);
      const subcategory = subcategories.find(
        (sub) => sub._id === data.subCategoryId
      );
      const brand = brands.find((brand) => brand._id === data.brand);

      // Prepare asset data
      const assetData = {
        name: data.name,
        productName: data.name, // For backward compatibility
        categoryId: data.categoryId,
        category: category?.name || "", // For backward compatibility
        subCategoryId: data.subCategoryId,
        subcategory: subcategory?.name || "", // For backward compatibility
        brandId: data.brand || "",
        productBrand: brand?.name || "", // For backward compatibility
        unit: data.unit || "",
        addingDate: new Date().toISOString().split("T")[0],
        status: "active",
        quantity: 0,
      };

      // POST to /assets
      const res = await axiosPublic.post("/assets", assetData);

      if (res.data.insertedId) {
        // Invalidate queries to refresh the assets list
        queryClient.invalidateQueries({ queryKey: ["assets"] });

        Swal.fire({
          icon: "success",
          title: "Asset Added Successfully!",
          text: "Asset has been added to the inventory.",
          showConfirmButton: false,
          timer: 2000,
        });

        // Reset form
        navigate("/dashboard/purchaseManage");
        reset();
        setSelectedCategoryId("");
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Failed to add asset. Please try again.",
        });
      }
    } catch (error) {
      console.error("Error adding asset:", error);
      Swal.fire({
        icon: "error",
        title: "Submission Failed!",
        text: error.response?.data?.message || "Something went wrong!",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="max-w-3xl w-full bg-white shadow-lg rounded-2xl p-8">
        <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
          Add New Asset
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Asset Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register("name", { required: "Asset name is required" })}
              className={`w-full border rounded-lg p-3 ${
                errors.name ? "border-red-500" : "border-gray-300"
              } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              placeholder="Enter asset name"
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
            )}
          </div>

          {/* Category and Subcategory */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                {...register("categoryId", { required: "Category is required" })}
                className={`w-full border rounded-lg p-3 bg-white ${
                  errors.categoryId ? "border-red-500" : "border-gray-300"
                } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              >
                <option value="">-- Select Category --</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.categoryId.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Subcategory <span className="text-red-500">*</span>
              </label>
              <select
                {...register("subCategoryId", {
                  required: "Subcategory is required",
                })}
                disabled={!selectedCategoryId}
                className={`w-full border rounded-lg p-3 bg-white ${
                  errors.subCategoryId ? "border-red-500" : "border-gray-300"
                } focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  !selectedCategoryId ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
              >
                <option value="">-- Select Subcategory --</option>
                {filteredSubcategories.map((subcategory) => (
                  <option key={subcategory._id} value={subcategory._id}>
                    {subcategory.name}
                  </option>
                ))}
              </select>
              {errors.subCategoryId && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.subCategoryId.message}
                </p>
              )}
              {!selectedCategoryId && (
                <p className="text-gray-500 text-sm mt-1">
                  Please select a category first
                </p>
              )}
            </div>
          </div>

          {/* Brand and Vendor */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Brand
              </label>
              <select
                {...register("brand")}
                className="w-full border border-gray-300 rounded-lg p-3 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">-- Select Brand --</option>
                {brands.map((brand) => (
                  <option key={brand._id} value={brand._id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

         
          {/* Unit */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Unit
            </label>
            <input
              type="text"
              {...register("unit")}
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., pcs, box, kg, unit"
            />
          </div>
          </div>


          {/* Submit Button */}
          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate("/dashboard/assets-manage")}
              className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              Add Asset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssetAdd;

