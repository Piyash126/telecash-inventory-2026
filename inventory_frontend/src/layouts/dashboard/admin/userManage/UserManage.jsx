import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FaEdit, FaEye, FaPlus, FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";

export default function UserManage() {
  const axiosPublic = useAxiosPublic();
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset } = useForm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [page, setPage] = useState(1);
  const limit = 5;

  // Fetch Users
  const { data: usersData = {}, isLoading } = useQuery({
    queryKey: ["users", page],
    queryFn: async () => {
      const res = await axiosPublic.get(`/users?page=${page}&limit=${limit}`);
      return res.data;
    },
    keepPreviousData: true,
  });

  // =========================================================
  // 🐛 THE FIX: FRONTEND PAGINATION LOGIC
  // =========================================================
  const allUsers = usersData.users || [];
  
  // 1. Calculate total based on the actual array length if 'total' is missing
  const totalUsers = usersData.total || allUsers.length; 
  const totalPages = Math.ceil(totalUsers / limit);

  // 2. Slice the array to only grab 5 items for the current page
  // Page 1: slices from index 0 to 5
  // Page 2: slices from index 5 to 10
  const displayedUsers = allUsers.slice((page - 1) * limit, page * limit);
  // =========================================================

  // Create
  const createMutation = useMutation({
    mutationFn: async (data) =>
      axiosPublic.post("/users", data).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(["users"]);
      Swal.fire("Success!", "User Created!", "success");
      handleCloseModal();
    },
  });

  // Update
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) =>
      axiosPublic.patch(`/users/${id}`, data).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(["users"]);
      Swal.fire("Success!", "User Updated!", "success");
      handleCloseModal();
    },
  });

  // Delete
  const deleteMutation = useMutation({
    mutationFn: async (id) =>
      axiosPublic.delete(`/users/${id}`).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(["users"]);
      Swal.fire("Deleted!", "User Deleted!", "success");
    },
  });

  const onSubmit = async (data) => {

  try {

    // =========================
    // ✅ EDIT USER FLOW
    // =========================
    if (editingUser) {

      if (!data.password) delete data.password;

      await updateMutation.mutateAsync({
        id: editingUser._id,
        data
      });

      queryClient.invalidateQueries({
        queryKey: ["users"]
      });

      Swal.fire({
        icon: "success",
        title: "Updated!",
        text: "User Updated Successfully"
      });

      handleCloseModal();
      return;
    }

    // =========================
    // ✅ CREATE USER FLOW
    // =========================

    const existUser = await axiosPublic.get(
      `/users/check-email/${data.email}`
    );


    // ⭐ Browser alert only
    if (existUser.data.exists) {
      alert("This email is already taken");
      return;
    }

    await createMutation.mutateAsync(data);

    queryClient.invalidateQueries({
      queryKey: ["users"]
    });

    Swal.fire({
      icon: "success",
      title: "Success",
      text: "User Created Successfully"
    });

    handleCloseModal();

  } catch (err) {

    console.log(err);

    Swal.fire({
      icon: "error",
      title: "Error",
      text: "Something went wrong"
    });

  }
};
  const handleCreate = () => {
    setEditingUser(null);
    reset();
    setIsModalOpen(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    reset({ ...user, password: "" });
    setIsModalOpen(true);
  };

  const handleDelete = (user) => {
    Swal.fire({
      title: "Are you sure?",
      text: `Delete user "${user.name}"?`,
      icon: "warning",
      showCancelButton: true,
    }).then((res) => {
      if (res.isConfirmed) deleteMutation.mutate(user._id);
    });
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    reset();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">User Management</h2>
        <button onClick={handleCreate} className="btn btn-primary gap-2">
          <FaPlus /> Add User
        </button>
      </div>

      <div className="card bg-base-100 shadow-xl">
        <div className="card-body overflow-x-auto">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Dept</th>
                <th>Phone</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {/* WE NOW MAP OVER displayedUsers INSTEAD OF ALL users */}
              {displayedUsers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10">
                    No Users Found
                  </td>
                </tr>
              ) : (
                displayedUsers.map((user, i) => (
                  <tr key={user._id}>
                    <td>{(page - 1) * limit + i + 1}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className="badge badge-info">{user.role}</span>
                    </td>
                    <td>{user.department}</td>
                    <td>{user.phone}</td>
                    <td className="flex gap-2 justify-center">
                      <Link
                        to={`/dashboard/user-asset-view/${user.email}`}
                        className="btn btn-sm btn-success"
                      >
                        <FaEye /> View
                      </Link>

                      <button
                        onClick={() => handleEdit(user)}
                        className="btn btn-sm btn-info"
                      >
                        <FaEdit /> Edit
                      </button>

                      <button
                        onClick={() => handleDelete(user)}
                        className="btn btn-sm btn-error"
                      >
                        <FaTrash /> Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination Controls */}
          <div className="flex justify-center mt-4 gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              className="btn btn-sm"
            >
              Prev
            </button>

            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`btn btn-sm ${
                  page === i + 1 ? "btn-primary" : "btn-ghost"
                }`}
              >
                {i + 1}
              </button>
            ))}

            <button
              disabled={page === totalPages || totalPages === 0}
              onClick={() => setPage((p) => p + 1)}
              className="btn btn-sm"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* ADD/EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999]">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full relative">
            <button
              onClick={handleCloseModal}
              className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3"
            >
              ✕
            </button>

            <h3 className="text-xl font-bold mb-4">
              {editingUser ? "Edit User" : "Add New User"}
            </h3>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="grid grid-cols-2 gap-4"
            >
              <input
                {...register("id")}
                placeholder="User ID"
                className="input input-bordered"
              />
              <input
                {...register("name")}
                placeholder="Name"
                className="input input-bordered"
              />
              <input
                {...register("email")}
                placeholder="Email"
                className="input input-bordered"
              />
              <input
                {...register("phone")}
                placeholder="Phone"
                className="input input-bordered"
              />
             <select
  {...register("department", { required: true })}
  className="select select-bordered bg-white text-black font-medium focus:outline-none focus:ring-2 focus:ring-primary w-full"
  defaultValue=""
>
  <option value="" disabled className="bg-white text-gray-500">
    Select Department
  </option>

  <option value="IT">IT</option>
  <option value="Accounts">Accounts</option>
  <option value="Business">Business</option>
  <option value="Branding">Branding</option>
  <option value="Branding">Account Opening</option>
  <option value="HR">HR</option>
  <option value="Admin">Call</option>
  <option value="Management">Management</option>
</select>
              <input
                {...register("position")}
                placeholder="Position"
                className="input input-bordered"
              />

              <select
  {...register("role")}
  className="select select-bordered bg-white text-black font-medium w-full"
  defaultValue=""
>
  <option value="" disabled>
    Select Role
  </option>

  <option value="user">User</option>
  <option value="admin">Admin</option>
</select>

              <input
                {...register("password")}
                type="password"
                placeholder={
                  editingUser ? "New Password (optional)" : "Password"
                }
                className="input input-bordered col-span-2"
              />

              <div className="col-span-2 flex justify-end gap-2">
                <button
                  onClick={handleCloseModal}
                  type="button"
                  className="btn btn-ghost"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingUser ? "Update User" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}