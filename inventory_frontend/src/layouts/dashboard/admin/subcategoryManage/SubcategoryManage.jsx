import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { FaEdit, FaPlus, FaTrash } from "react-icons/fa";
import Swal from "sweetalert2";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";
import useCategories from "../../../../hooks/useCategories";

export default function SubcategoryManage() {
  const axiosPublic = useAxiosPublic();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState(null);
  const [categories] = useCategories();
  const [isLargeScreen, setIsLargeScreen] = useState(window.innerWidth >= 992);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  // Detect screen resize for responsive
  useEffect(() => {
    const handleResize = () => setIsLargeScreen(window.innerWidth >= 992);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch subcategories
  const { data: subcategories = [], isLoading, error } = useQuery({
    queryKey: ["subcategories"],
    queryFn: async () => {
      const res = await axiosPublic.get("/subcategories");
      return res.data;
    },
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data) => {
      const res = await axiosPublic.post("/subcategories", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subcategories"] });
      Swal.fire({
        icon: "success",
        title: "Subcategory Created!",
        text: "Subcategory has been added successfully.",
        showConfirmButton: false,
        timer: 2000,
      });
      handleCloseModal();
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.response?.data?.message || "Failed to create subcategory.",
      });
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axiosPublic.patch(`/subcategories/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subcategories"] });
      Swal.fire({
        icon: "success",
        title: "Subcategory Updated!",
        text: "Subcategory has been updated successfully.",
        showConfirmButton: false,
        timer: 2000,
      });
      handleCloseModal();
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.response?.data?.message || "Failed to update subcategory.",
      });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await axiosPublic.delete(`/subcategories/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subcategories"] });
      Swal.fire({
        icon: "success",
        title: "Subcategory Deleted!",
        text: "Subcategory has been deleted successfully.",
        showConfirmButton: false,
        timer: 2000,
      });
    },
    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: error.response?.data?.message || "Failed to delete subcategory.",
      });
    },
  });

  // Form submit
  const onSubmit = (data) => {
    if (editingSubcategory) {
      updateMutation.mutate({ id: editingSubcategory._id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleCreate = () => {
    setEditingSubcategory(null);
    reset();
    setIsModalOpen(true);
  };

  const handleEdit = (subcategory) => {
    setEditingSubcategory(subcategory);
    reset({
      name: subcategory.name,
      categoryId: subcategory.categoryId || "",
      description: subcategory.description || "",
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSubcategory(null);
    reset();
  };

  const handleDelete = (subcategory) => {
    Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete ${subcategory.name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteMutation.mutate(subcategory._id);
      }
    });
  };

  if (isLoading) return <div className="flex justify-center items-center min-h-screen"><span className="loading loading-spinner loading-lg"></span></div>;

  if (error) return <div className="p-6"><div className="alert alert-error"><span>Error loading subcategories: {error.message}</span></div></div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
        <h2 className="text-2xl font-bold text-gray-800">Subcategory Management</h2>
        <button onClick={handleCreate} className="btn btn-primary gap-2">
          <FaPlus /> Add Subcategory
        </button>
      </div>

      {/* Table */}
      <div className="card bg-base-100 shadow-xl overflow-x-auto">
        <div className="card-body p-0">
          <table className="table table-zebra w-full">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Category</th>
                {isLargeScreen && <th>Description</th>}
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subcategories.length === 0 ? (
                <tr>
                  <td colSpan={isLargeScreen ? 5 : 4} className="text-center py-12">
                    <div className="flex flex-col items-center gap-2">
                      <p className="text-lg font-semibold text-base-content/70">No subcategories found</p>
                      <p className="text-sm text-base-content/50">Click "Add Subcategory" to create one</p>
                    </div>
                  </td>
                </tr>
              ) : (
                subcategories.map((subcategory, index) => {
                  const category = categories.find(cat => cat._id === subcategory.categoryId);
                  return (
                    <tr key={subcategory._id} className="hover">
                      <th className="font-bold">{index + 1}</th>
                      <td className="font-semibold">{subcategory.name}</td>
                      <td>{category?.name || <span className="text-base-content/30">-</span>}</td>
                      {isLargeScreen && <td>{subcategory.description || <span className="text-base-content/30">-</span>}</td>}
                      <td>
                        <div className="flex gap-2 justify-center flex-wrap">
                          <button onClick={() => handleEdit(subcategory)} className="btn btn-sm btn-info gap-2">
                            <FaEdit /> Edit
                          </button>
                          <button onClick={() => handleDelete(subcategory)} className="btn btn-sm btn-error gap-2" disabled={deleteMutation.isPending}>
                            {deleteMutation.isPending ? <span className="loading loading-spinner loading-xs"></span> : <FaTrash />}
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-2xl bg-white">
            <form method="dialog">
              <button onClick={handleCloseModal} className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
            </form>
            <h3 className="font-bold text-2xl mb-6">{editingSubcategory ? "Edit Subcategory" : "Add New Subcategory"}</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                {/* Category */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Category <span className="text-error">*</span></span>
                  </label>
                  <select {...register("categoryId", { required: "Category is required" })} className={`select select-bordered w-full bg-white ${errors.categoryId ? "select-error" : ""}`}>
                    <option value="">Select Category</option>
                    {categories.map(cat => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                  </select>
                  {errors.categoryId && <label className="label"><span className="label-text-alt text-error">{errors.categoryId.message}</span></label>}
                </div>

                {/* Name */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Subcategory Name <span className="text-error">*</span></span>
                  </label>
                  <input type="text" {...register("name", { required: "Name is required" })} className={`input input-bordered w-full ${errors.name ? "input-error" : ""}`} placeholder="Enter subcategory name" />
                  {errors.name && <label className="label"><span className="label-text-alt text-error">{errors.name.message}</span></label>}
                </div>

                {/* Description (hide on small screens) */}
                {isLargeScreen && (
                  <div className="form-control">
                    <label className="label"><span className="label-text font-semibold">Description</span></label>
                    <textarea {...register("description")} className="textarea textarea-bordered w-full" placeholder="Enter subcategory description" rows="3"></textarea>
                  </div>
                )}
              </div>

              {/* Modal Actions */}
              <div className="modal-action mt-6">
                <button type="button" onClick={handleCloseModal} className="btn btn-ghost">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={createMutation.isPending || updateMutation.isPending}>
                  {createMutation.isPending || updateMutation.isPending ? (
                    <><span className="loading loading-spinner"></span> Saving...</>
                  ) : editingSubcategory ? (
                    <><FaEdit /> Update Subcategory</>
                  ) : (
                    <><FaPlus /> Create Subcategory</>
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
