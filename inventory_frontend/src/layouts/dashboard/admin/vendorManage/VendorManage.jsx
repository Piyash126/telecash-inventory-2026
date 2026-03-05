import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FaEdit, FaPlus, FaTrash } from "react-icons/fa";
import Swal from "sweetalert2";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";

export default function VendorManage() {
  const axiosPublic = useAxiosPublic();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  // Fetch vendors
  const {
    data: vendors = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["vendors"],
    queryFn: async () => {
      const res = await axiosPublic.get("/vendors");
      return res.data;
    },
  });

  // Create vendor mutation
  const createMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axiosPublic.post("/vendors", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      Swal.fire({
        icon: "success",
        title: "Vendor Created!",
        text: "Vendor has been added successfully.",
        showConfirmButton: false,
        timer: 2000,
      });
      handleCloseModal();
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.response?.data?.message || "Failed to create vendor.",
      });
    },
  });

  // Update vendor mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axiosPublic.patch(`/vendors/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      Swal.fire({
        icon: "success",
        title: "Vendor Updated!",
        text: "Vendor has been updated successfully.",
        showConfirmButton: false,
        timer: 2000,
      });
      handleCloseModal();
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.response?.data?.message || "Failed to update vendor.",
      });
    },
  });

  // Delete vendor mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axiosPublic.delete(`/vendors/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
      Swal.fire({
        icon: "success",
        title: "Vendor Deleted!",
        text: "Vendor has been deleted successfully.",
        showConfirmButton: false,
        timer: 2000,
      });
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.response?.data?.message || "Failed to delete vendor.",
      });
    },
  });

  // Handle form submit
  const onSubmit = (data) => {
    if (editingVendor) {
      updateMutation.mutate({ id: editingVendor._id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  // Open modal for create
  const handleCreate = () => {
    setEditingVendor(null);
    reset();
    setIsModalOpen(true);
  };

  // Open modal for edit
  const handleEdit = (vendor) => {
    setEditingVendor(vendor);
    reset({
      name: vendor.name,
      status: vendor.status,
      companyName: vendor.companyName,
      phone: vendor.phone,
      email: vendor.email,
      address: vendor.address,
    });
    setIsModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingVendor(null);
    reset();
  };

  // Handle delete with confirmation
  const handleDelete = (vendor) => {
    Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete ${vendor.name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteMutation.mutate(vendor._id);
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
          <span>Error loading vendors: {error.message}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Vendor Management</h2>
        <button
          onClick={handleCreate}
          className="btn btn-primary gap-2"
        >
          <FaPlus /> Add Vendor
        </button>
      </div>

      {/* Vendors Table */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Company Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Status</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {vendors.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-12">
                      <div className="flex flex-col items-center gap-2">
                        <p className="text-lg font-semibold text-base-content/70">
                          No vendors found
                        </p>
                        <p className="text-sm text-base-content/50">
                          Click "Add Vendor" to create one
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  vendors.map((vendor, index) => (
                    <tr key={vendor._id} className="hover">
                      <th className="font-bold">{index + 1}</th>
                      <td className="font-semibold">{vendor.name}</td>
                      <td>{vendor.companyName || <span className="text-base-content/30">-</span>}</td>
                      <td>{vendor.phone || <span className="text-base-content/30">-</span>}</td>
                      <td>{vendor.email || <span className="text-base-content/30">-</span>}</td>
                      <td>
                        <div className="max-w-xs truncate tooltip" data-tip={vendor.address || ""}>
                          {vendor.address || <span className="text-base-content/30">-</span>}
                        </div>
                      </td>
                      <td>
                        <div
                          className={`badge badge-lg ${
                            vendor.status === "active"
                              ? "badge-success"
                              : "badge-error"
                          }`}
                        >
                          {vendor.status || "inactive"}
                        </div>
                      </td>
                      <td>
                        <div className="flex gap-2 justify-center">
                          <button
                            onClick={() => handleEdit(vendor)}
                            className="btn btn-sm btn-info gap-2"
                          >
                            <FaEdit /> Edit
                          </button>
                          <button
                            onClick={() => handleDelete(vendor)}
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
            {editingVendor ? "Edit Vendor" : "Add New Vendor"}
          </h3>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div className="form-control md:col-span-2">
                <label className="label">
                  <span className="label-text font-semibold">
                    Vendor Name <span className="text-error">*</span>
                  </span>
                </label>
                <input
                  type="text"
                  {...register("name", { required: "Name is required" })}
                  className={`input input-bordered w-full ${
                    errors.name ? "input-error" : ""
                  }`}
                  placeholder="Enter vendor name"
                />
                {errors.name && (
                  <label className="label">
                    <span className="label-text-alt text-error">
                      {errors.name.message}
                    </span>
                  </label>
                )}
              </div>

              {/* Company Name */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Company Name</span>
                </label>
                <input
                  type="text"
                  {...register("companyName")}
                  className="input input-bordered w-full"
                  placeholder="Enter company name"
                />
              </div>

              {/* Phone */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Phone</span>
                </label>
                <input
                  type="tel"
                  {...register("phone")}
                  className="input input-bordered w-full"
                  placeholder="Enter phone number"
                />
              </div>

              {/* Email */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Email</span>
                </label>
                <input
                  type="email"
                  {...register("email")}
                  className="input input-bordered w-full"
                  placeholder="Enter email address"
                />
              </div>

              {/* Status */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">
                    Status <span className="text-error">*</span>
                  </span>
                </label>
                <select
                  {...register("status", { required: "Status is required" })}
                  className={`select select-bordered w-full bg-white ${
                    errors.status ? "select-error" : ""
                  }`}
                >
                  <option value="">Select Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                {errors.status && (
                  <label className="label">
                    <span className="label-text-alt text-error">
                      {errors.status.message}
                    </span>
                  </label>
                )}
              </div>

              {/* Address */}
              <div className="form-control md:col-span-2">
                <label className="label">
                  <span className="label-text font-semibold">Address</span>
                </label>
                <textarea
                  {...register("address")}
                  className="textarea textarea-bordered w-full"
                  placeholder="Enter full address"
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
                ) : editingVendor ? (
                  <>
                    <FaEdit /> Update Vendor
                  </>
                ) : (
                  <>
                    <FaPlus /> Create Vendor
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
