import AssetsRequestRow from "./AssetsRequestRow";

const AssetsRequestTable = ({ requests, onStatusChange, onApproveClick }) => {
  return (
    <div className="overflow-x-auto">
      <table className="table-auto w-full border border-gray-300">
        <thead>
          <tr className="bg-gray-100 text-sm">
            <th className="border p-2">User</th>
            <th className="border p-2">Asset Name</th>
            <th className="border p-2">Quantity</th>
            <th className="border p-2">Message</th>
            <th className="border p-2">Approved By</th>
            <th className="border p-2">Status</th>
            <th className="border p-2">Date</th>
            <th className="border p-2">Action</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <AssetsRequestRow
              key={request._id}
              request={request}
              onStatusChange={onStatusChange}
              onApproveClick={() => onApproveClick(request)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AssetsRequestTable;

