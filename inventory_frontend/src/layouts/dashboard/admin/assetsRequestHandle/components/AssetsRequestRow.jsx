import StatusSelect from "./StatusSelect";

const backendURL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

const AssetsRequestRow = ({ request, onStatusChange, onApproveClick }) => {
  const u = request.userInfo || {};
  const userImg = u.photoPath
    ? `${backendURL}/uploads/${u.photoPath}`
    : u.photoURL || "https://via.placeholder.com/40";

  return (
    <tr className="hover:bg-gray-50 text-center align-middle h-20">
      {/* USER INFO */}
      <td className="border p-2">
        <div className="flex items-center justify-center gap-2 h-full">
          <img
            src={userImg}
            className="w-10 h-10 rounded-full border"
            alt="user"
          />
          <span className="whitespace-nowrap">
            {u.name || request.userEmail}
          </span>
        </div>
      </td>
      {/* PRODUCT */}
      <td className="border p-2 align-middle">
        <div className="leading-tight">
          <div>{request.productName || request.assetName || "N/A"}</div>
          <div className="text-xs text-gray-500">
            {request?.productIds?.toString() || ""}
          </div>
        </div>
      </td>
      {/* QUANTITY */}
      <td className="border p-2 align-middle">{request.quantity}</td>
      {/* MESSAGE */}
      <td className="border p-2 align-middle">
        {request.message?.trim() || "No Message"}
      </td>
      {/* APPROVED BY */}
      <td className="border p-2 align-middle">
  {request.status === "rejected"
    ? request.rejectedBy || "N/A"
    : request.approvedBy || "N/A"}
</td>
      {/* STATUS */}
      <td
        className={`border p-2 align-middle capitalize font-semibold ${
          request.status === "approved"
            ? "text-green-600"
            : request.status === "rejected"
            ? "text-red-600"
            : "text-yellow-600"
        }`}
      >
        {request.status}
      </td>
      {/* DATE */}
      <td className="border p-2 align-middle text-sm">
        {request.sentDate
          ? new Date(request.sentDate).toLocaleString()
          : new Date(request.requestDate).toLocaleString()}
      </td>
      {/* ACTION */}
      <td className="border p-2 align-middle">
        <StatusSelect
          request={request}
          onStatusChange={onStatusChange}
          onApproveClick={onApproveClick}
        />
      </td>
    </tr>
  );
};

export default AssetsRequestRow;
