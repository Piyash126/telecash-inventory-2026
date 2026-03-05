import Swal from "sweetalert2";

const StatusSelect = ({ request, onStatusChange, onApproveClick }) => {
  const handleChange = async (e) => {
    const newStatus = e.target.value;
    if (newStatus === request.status) return;

    let reason = "";
    if (newStatus === "rejected") {
      const result = await Swal.fire({
        title: "Reason for rejection",
        input: "textarea",
        inputPlaceholder: "Enter reason...",
        showCancelButton: true,
      });
      if (!result.isConfirmed) {
        e.target.value = request.status; // Reset select
        return;
      }
      reason = result.value || "No reason provided";
    }

    if (newStatus === "approved") {
      onApproveClick();
      e.target.value = request.status; // Reset select
      return;
    }

    onStatusChange(request._id, newStatus, reason);
  };

  if (request.status === "approved") {
    return <span className="text-gray-400">--</span>;
  }

  return (
    <select
      className="select select-bordered select-sm bg-gray-100"
      value={request.status}
      onChange={handleChange}
    >
      <option value="pending">Pending</option>
      <option value="approved">Approve</option>
      {request.status !== "rejected" && <option value="rejected">Reject</option>}
    </select>
  );
};

export default StatusSelect;

