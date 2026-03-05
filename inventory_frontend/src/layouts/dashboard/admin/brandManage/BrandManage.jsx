import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FaEdit, FaPlus, FaTrash } from "react-icons/fa";
import Swal from "sweetalert2";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";

export default function BrandManage() {
  const axiosPublic = useAxiosPublic();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  // Fetch brands
  const {
    data: brands = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const res = await axiosPublic.get("/brands");
      return res.data;
    },
  });

  // Create brand mutation
  const createMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axiosPublic.post("/brands", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      Swal.fire({
        icon: "success",
        title: "Brand Created!",
        text: "Brand has been added successfully.",
        showConfirmButton: false,
        timer: 2000,
      });
      handleCloseModal();
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.response?.data?.message || "Failed to create brand.",
      });
    },
  });

  // Update brand mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axiosPublic.patch(`/brands/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      Swal.fire({
        icon: "success",
        title: "Brand Updated!",
        text: "Brand has been updated successfully.",
        showConfirmButton: false,
        timer: 2000,
      });
      handleCloseModal();
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.response?.data?.message || "Failed to update brand.",
      });
    },
  });

  // Delete brand mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axiosPublic.delete(`/brands/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      Swal.fire({
        icon: "success",
        title: "Brand Deleted!",
        text: "Brand has been deleted successfully.",
        showConfirmButton: false,
        timer: 2000,
      });
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.response?.data?.message || "Failed to delete brand.",
      });
    },
  });

  // Handle form submit
  const onSubmit = (data) => {
    if (editingBrand) {
      updateMutation.mutate({ id: editingBrand._id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  // Open modal for create
  const handleCreate = () => {
    setEditingBrand(null);
    reset();
    setIsModalOpen(true);
  };

  // Open modal for edit
  const handleEdit = (brand) => {
    setEditingBrand(brand);
    reset({
      name: brand.name,
      description: brand.description || "",
    });
    setIsModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingBrand(null);
    reset();
  };

  // Handle delete with confirmation
  const handleDelete = (brand) => {
    Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete ${brand.name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteMutation.mutate(brand._id);
      }
    });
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
          <span>Error loading brands: {error.message}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Brand Management</h2>
        <button
          onClick={handleCreate}
          className="btn btn-primary gap-2"
        >
          <FaPlus /> Add Brand
        </button>
      </div>

      {/* Brands Table */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {brands.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12">
                      <div className="flex flex-col items-center gap-2">
                        <p className="text-lg font-semibold text-base-content/70">
                          No brands found
                        </p>
                        <p className="text-sm text-base-content/50">
                          Click "Add Brand" to create one
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  brands.map((brand, index) => (
                    <tr key={brand._id} className="hover">
                      <th className="font-bold">{index + 1}</th>
                      <td className="font-semibold">{brand.name}</td>
                   
                      <td>
                        <div className="max-w-xs truncate tooltip" data-tip={brand.description || ""}>
                          {brand.description || (
                            <span className="text-base-content/30">-</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="flex gap-2 justify-center">
                          <button
                            onClick={() => handleEdit(brand)}
                            className="btn btn-sm btn-info gap-2"
                          >
                            <FaEdit /> Edit
                          </button>
                          <button
                            onClick={() => handleDelete(brand)}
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

      {/* Modal for Create/Update */}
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
            <h3 className="font-bold text-2xl mb-6">
              {editingBrand ? "Edit Brand" : "Add New Brand"}
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div className="form-control md:col-span-2">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Brand Name <span className="text-error">*</span>
                    </span>
                  </label>
                  <input
                    type="text"
                    {...register("name", { required: "Name is required" })}
                    className={`input input-bordered w-full ${
                      errors.name ? "input-error" : ""
                    }`}
                    placeholder="Enter brand name"
                  />
                  {errors.name && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.name.message}
                      </span>
                    </label>
                  )}
                </div>
 

            

                {/* Description */}
                <div className="form-control md:col-span-2">
                  <label className="label">
                    <span className="label-text font-semibold">Description</span>
                  </label>
                  <textarea
                    {...register("description")}
                    className="textarea textarea-bordered w-full"
                    placeholder="Enter brand description"
                    rows="3"
                  ></textarea>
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
                  disabled={
                    createMutation.isPending || updateMutation.isPending
                  }
                >
                  {createMutation.isPending || updateMutation.isPending ? (
                    <>
                      <span className="loading loading-spinner"></span>
                      Saving...
                    </>
                  ) : editingBrand ? (
                    <>
                      <FaEdit /> Update Brand
                    </>
                  ) : (
                    <>
                      <FaPlus /> Create Brand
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

