import { useContext, useEffect, useState } from "react";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";
import { AuthContext } from "../../../../providers/AuthProvider";

const MyProfile = () => {
  const axiosPublic = useAxiosPublic();
  const { user } = useContext(AuthContext);

  const [data, setData] = useState({
    profile: null,
    assignedAssets: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Backend URL: local or production
  const backendURL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.email) return;

      try {
        const res = await axiosPublic.get(`/userProfile/${user.email}`);
        console.log("API response:", res.data);

        setData({
          profile: res.data.profile || null,
          assignedAssets: res.data.assignedAssets || [],
        });
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Failed to fetch user profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [axiosPublic, user?.email]);

  if (loading) return <p className="text-center mt-10">Loading profile...</p>;
  if (error) return <p className="text-center mt-10 text-red-500">{error}</p>;
  if (!data.profile) return <p className="text-center mt-10">User not found</p>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">User Profile</h2>

      {/* User Info with Profile Picture */}
      <div className="bg-white shadow p-4 rounded mb-6 flex items-center gap-4">
        {data.profile?.photoPath ? (
          <img
            src={`${backendURL}/uploads/${data.profile.photoPath}`}
            alt="Profile"
            className="w-24 h-24 rounded-full object-cover border"
          />
        ) : (
          <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center">
            No Image
          </div>
        )}
        <div>
          <h3 className="font-semibold text-lg">User Info</h3>
          <p>
            <strong>Name:</strong> {data.profile?.name || "N/A"}
          </p>
          <p>
            <strong>Email:</strong> {data.profile?.email || "N/A"}
          </p>
        </div>
      </div>

      {/* Profile Info */}
      <div className="bg-white shadow p-4 rounded mb-6">
        <h3 className="font-semibold text-lg">Profile Info</h3>
        <p>
          <strong>Department:</strong> {data.profile?.department || "N/A"}
        </p>
        <p>
          <strong>Position:</strong> {data.profile?.position || "N/A"}
        </p>
        <p>
          <strong>Phone:</strong> {data.profile?.phone || "N/A"}
        </p>
      </div>

      {/* Assigned Assets */}
      <div className="bg-white shadow p-4 rounded">
        <h3 className="font-semibold text-lg mb-3">Assigned Assets</h3>
        {data.assignedAssets.length === 0 ? (
          <p>No assets assigned.</p>
        ) : (
          data.assignedAssets.map((asset) => (
            <div key={asset._id} className="border p-3 rounded mb-2">
              <h4 className="font-bold">{asset.name}</h4>
              <p>
                <strong>Type:</strong> {asset.type}
              </p>
              <p>
                <strong>Brand:</strong> {asset.brand}
              </p>
              <p>
                <strong>Price:</strong> {asset.price}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyProfile;
