import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";

const UserViewAsset = () => {
  const { email } = useParams();
  const axiosPublic = useAxiosPublic();

  const {
    data = {},
    isLoading,
    error,
  } = useQuery({
    queryKey: ["userAssetDetails", email],
    queryFn: async () => {
      const res = await axiosPublic.get(`/user/assets/details/${email}`);
      return res.data;
    },
    enabled: !!email,
  });

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Something went wrong.</p>;

  const { user, assetRequests } = data;

  return (
    <div className="p-5">
      <h2 className="text-xl font-bold mb-3">User Details</h2>

      <div className="border rounded p-4 mb-5">
        <p>
          <strong>Name:</strong> {user?.name}
        </p>
        <p>
          <strong>Email:</strong> {user?.email}
        </p>
        <p>
          <strong>Phone:</strong> {user?.phone}
        </p>
        <p>
          <strong>Department:</strong> {user?.department}
        </p>
        <p>
          <strong>Position:</strong> {user?.position}
        </p>
      </div>

      <h3 className="text-lg font-semibold mb-2">Asset Requests</h3>

      <table className="table w-full">
        <thead>
          <tr>
            <th>Product</th>
            <th>Qty</th>
            <th>Status</th>
            <th>Approved By</th>
            <th>Request Date</th>
          </tr>
        </thead>
        <tbody>
          {assetRequests?.map((req) => (
            <tr key={req._id}>
              <td>{req.productName}</td>
              <td>{req.quantity}</td>
              <td>{req.status}</td>
              <td>{req.approverDetails?.name}</td>
              <td>{new Date(req.requestDate).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserViewAsset;
