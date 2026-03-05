import { useEffect, useState } from "react";
import { FaEye, FaPlus, FaSearch, FaTrash, FaUserCog, FaUsers } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";

const UserList = () => {
  const axiosPublic = useAxiosPublic();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // ---------- Fetch Users ----------
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axiosPublic.get("/users");

      if (Array.isArray(res.data)) {
        setUsers(res.data);
      } else if (Array.isArray(res.data.users)) {
        setUsers(res.data.users);
      } else {
        setUsers([]);
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  };

  // ---------- Go to UsersAssets Page ----------
  const handleViewAssets = (userEmail) => {
    // ✅ Encode email for URL safety
    navigate(`/dashboard/users-assets/${encodeURIComponent(userEmail)}`);
  };

  // ---------- Make Admin ----------
  const handleMakeAdmin = (user) => {
    Swal.fire({
      title: "Are you sure?",
      text: `${user.name} কে Admin বানাতে চান?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await axiosPublic.patch(`/users/admin/${user._id}`);
          if (res.data.modifiedCount > 0) {
            Swal.fire("Success", "User is now Admin", "success");
            fetchUsers();
          }
        } catch {
          Swal.fire("Error", "Update failed", "error");
        }
      }
    });
  };

  // ---------- Delete User ----------
  const handleDeleteUser = (user) => {
    Swal.fire({
      title: "Are you sure?",
      text: "এই user আর ফেরত আনা যাবে না",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await axiosPublic.delete(`/users/${user._id}`);
          if (res.data.deletedCount > 0) {
            Swal.fire("Deleted", "User removed", "success");
            setUsers((prev) => prev.filter((u) => u._id !== user._id));
          }
        } catch {
          Swal.fire("Error", "Delete failed", "error");
        }
      }
    });
  };

  // ---------- Search Filter ----------
  const filteredUsers = users.filter(
    (user) =>
      user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <span className="loading loading-spinner loading-lg text-indigo-600"></span>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between mb-6 gap-4">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-3">
            <FaUsers /> User Management
          </h2>
          <p className="text-gray-500">Manage all users</p>
        </div>

        <div className="flex gap-3">
          <div className="relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="input input-bordered pl-10"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          

          <div className="stats shadow">
            <div className="stat">
              <div className="stat-title">Total Users</div>
              <div className="stat-value text-indigo-600">{users.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th className="text-center">Assets</th>
              <th className="text-center">Role</th>
              
              <th className="text-center">Add Assets</th>
              <th className="text-center">Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((user, index) => (
              <tr key={user._id}>
                <td>{index + 1}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>

                {/* 👁️ Navigate to UsersAssets */}
                <td className="text-center">
                  <button
                    onClick={() => handleViewAssets(user.email)}
                    className="btn btn-xs btn-ghost text-indigo-600"
                    title="View Assets"
                  >
                    <FaEye size={16} />
                  </button>
                </td>

                <td className="text-center">
                  {user.role === "admin" ? (
                    <span className="badge badge-success">Admin</span>
                  ) : (
                    <button
                      onClick={() => handleMakeAdmin(user)}
                      className="btn btn-xs btn-warning"
                    >
                      <FaUserCog /> Make Admin
                    </button>
                  )}
                </td>



                <td className="text-center">
  <Link
    to="/dashboard/assetsRequestHandle"
    className="btn btn-xs btn-primary"
  >
    <FaPlus /> Add Assets
  </Link>
</td>
                <td className="text-center">
                  <button
                    onClick={() => handleDeleteUser(user)}
                    className="btn btn-xs btn-error"
                  >
                    <FaTrash />
                  </button>
                </td>


              </tr>
            ))}
          </tbody>
        </table>

        {filteredUsers.length === 0 && (
          <p className="text-center py-10 text-gray-400">No users found</p>
        )}
      </div>
    </div>
  );
};

export default UserList;
