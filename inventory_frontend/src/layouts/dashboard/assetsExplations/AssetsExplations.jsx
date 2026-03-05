import { useQuery } from "@tanstack/react-query";
import useAxiosPublic from "../../../hooks/useAxiosPublic";

const AssetsExplations = () => {
  const axiosPublic = useAxiosPublic();

  const { data: assets = [], isPending } = useQuery({
    queryKey: ["assets"],
    queryFn: async () => {
      const res = await axiosPublic.get("/assets");
      return res.data;
    },
  });

  if (isPending) {
    return <div className="text-center mt-10">Loading...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Assets List</h1>

      <div className="overflow-x-auto">
        <table className="table table-zebra w-full border">
          <thead className="bg-gray-200">
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Category</th>
              <th>Sub Category</th>
              <th>Brand</th>
              <th>Unit</th>
              <th>Quantity</th>
              <th>Status</th>
              <th>Adding Date</th>
            </tr>
          </thead>
          <tbody>
            {assets.map((asset, index) => (
              <tr key={asset._id}>
                <td>{index + 1}</td>
                <td>{asset.productName}</td>
                <td>{asset.category}</td>
                <td>{asset.subcategory}</td>
                <td>{asset.productBrand}</td>
                <td>{asset.unit}</td>
                <td>{asset.quantity}</td>
                <td>{asset.status}</td>
                <td>{asset.addingDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AssetsExplations;