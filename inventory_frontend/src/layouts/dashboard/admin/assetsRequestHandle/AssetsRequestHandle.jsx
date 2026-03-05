import { useMutation, useQuery } from "@tanstack/react-query";
import { useContext, useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import Swal from "sweetalert2";
import useAssets from "../../../../hooks/useAssets";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";
import { AuthContext } from "../../../../providers/AuthProvider";
import AssetsRequestTable from "./components/AssetsRequestTable";
import CreateAssetsModal from "./components/CreateAssetsModal";
import Pagination from "./components/Pagination";
import SendAssetsModal from "./components/SendAssetsModal";

const AssetsRequestHandle = () => {
  const axiosPublic = useAxiosPublic();
  const { user } = useContext(AuthContext);

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const [assets] = useAssets();

  // Fetch Assets
  const { data: assetsData = [], refetch: refetchAssets } = useQuery({
    queryKey: ["assets"],
    queryFn: async () => {
      const res = await fetch("http://localhost:5000/assets");
      return res.json();
    },
  });

  // Fetch Asset Requests
  const fetchRequests = async () => {
    try {
      const res = await axiosPublic.get("/assets-request");
      setRequests(res.data || []);
    } catch {
      setError("Failed to load asset requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Status Change Handler - Updated to use same payload as create-and-approve
  const handleStatusChange = async (id, newStatus, reason = "") => {
    const request = requests.find((req) => req._id === id);
    if (!request) return;

    const confirm = await Swal.fire({
      title: `Confirm ${newStatus}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Confirm",
    });

    if (!confirm.isConfirmed) return;

    try {
      // Prepare payload same as create-and-approve API
      const payload = {
        productId: request.productId,
        productName: request.productName || request.assetName || "",
        quantity: Number(request.quantity),
        productIds: request.productIds || [],
        userEmail: request.userEmail,
        message: request.message || "",
        approvedBy: user?.email,
        status: newStatus,
        reason: reason || "",
      };

      const res = await axiosPublic.patch(
        `/assets-request/status/${id}`,
        payload
      );

      if (res.data.modifiedCount > 0 || res.data.success) {
        Swal.fire({
          icon: "success",
          title: `Request ${newStatus}!`,
          timer: 1200,
          showConfirmButton: false,
        });

        setRequests((prev) =>
          prev.map((req) =>
            req._id === id
              ? {
                  ...req,
                  status: newStatus,
                  rejectReason: reason || req.rejectReason,
                  approvedByName:
                    user?.displayName || user?.name || user?.email,
                }
              : req
          )
        );
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Action Failed",
        text: err.response?.data?.message || "Something went wrong!",
      });
    }
  };

  // Create Assets Mutation (for creating new requests)
  const createAssetsMutation = useMutation({
    mutationFn: async (data) => {
      const selectedAsset = assetsData.find(
        (asset) => asset._id === data.productId
      );

      if (!selectedAsset) {
        throw new Error("Selected asset not found");
      }

      if (
        !data.productIds ||
        data.productIds.length !== Number(data.quantity)
      ) {
        throw new Error("Please provide all Product IDs according to quantity");
      }

      const requestData = {
        productId: data.productId,
        productName: selectedAsset.productName || selectedAsset.name,
        quantity: Number(data.quantity),
        productIds: data.productIds,
        userEmail: data.userEmail,
        message: data.message || "",
        approvedBy: user?.email,
      };

      const res = await axiosPublic.post(
        "/assets-request/admin/create-and-approve",
        requestData
      );

      return res.data;
    },

    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "Asset Request Created & Approved!",
        timer: 1500,
        showConfirmButton: false,
      });

      refetchAssets();
      fetchRequests();
      setIsCreateModalOpen(false);
    },

    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Failed to Create Request",
        text: error.response?.data?.message || error.message,
      });
    },
  });

  // Approve Assets Mutation (for approving existing requests)
  const approveAssetsMutation = useMutation({
    mutationFn: async (data) => {
      if (!selectedRequest) {
        throw new Error("No request selected");
      }

      if (
        !data.productIds ||
        data.productIds.length !== Number(data.quantity)
      ) {
        throw new Error("Please provide all Product IDs according to quantity");
      }

      const requestData = {
        productId: selectedRequest.productId,
        productName: selectedRequest.productName || selectedRequest.assetName || "",
        quantity: Number(data.quantity),
        productIds: data.productIds,
        userEmail: selectedRequest.userEmail,
        message: data.message || selectedRequest.message || "",
        approvedBy: user?.email,
        status: "approved",
      };

      const res = await axiosPublic.patch(
        `/assets-request/status/${selectedRequest._id}`,
        requestData
      );

      return res.data;
    },

    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "Request Approved & Assets Sent!",
        timer: 1500,
        showConfirmButton: false,
      });

      refetchAssets();
      fetchRequests();
      setIsApproveModalOpen(false);
      setSelectedRequest(null);
    },

    onError: (error) => {
      console.log(error);
      Swal.fire({
        icon: "error",
        title: "Failed to Approve Request",
        text: error.response?.data?.message || error.message,
      });
    },
  });

  // Handle Create Assets (for new requests)
  const onCreateAssets = async (data) => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to create and approve this asset request?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Create & Approve",
      cancelButtonText: "Cancel",
      reverseButtons: true,
    });

    if (!confirm.isConfirmed) return;

    createAssetsMutation.mutate(data);
  };

  // Handle Approve Assets (for existing requests)
  const onApproveAssets = async (data) => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to approve this request and send assets to the user?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Approve",
      cancelButtonText: "Cancel",
      reverseButtons: true,
    });

    if (!confirm.isConfirmed) return;

    approveAssetsMutation.mutate(data);
  };

  // Handle Approve Click - Opens approve modal with request data
  const handleApproveClick = (request) => {
    setSelectedRequest(request);
    setIsApproveModalOpen(true);
  };

  // Pagination
  const totalPages = Math.ceil(requests.length / itemsPerPage);
  const paginatedRequests = requests.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  if (error) return <p className="text-center mt-10 text-red-500">{error}</p>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Asset Requests</h2>
        <button
          onClick={() => {
            setIsCreateModalOpen(true);
          }}
          className="btn btn-primary gap-2"
        >
          <FaPlus /> Create Asset Request
        </button>
      </div>

      <AssetsRequestTable
        requests={paginatedRequests}
        onStatusChange={handleStatusChange}
        onApproveClick={handleApproveClick}
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Create Assets Modal - For creating new requests */}
      <CreateAssetsModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
        }}
        onSubmit={onCreateAssets}
        initialData={null}
      />

      {/* Approve Assets Modal - For approving existing requests */}
      <SendAssetsModal
        isOpen={isApproveModalOpen}
        onClose={() => {
          setIsApproveModalOpen(false);
          setSelectedRequest(null);
        }}
        onSubmit={onApproveAssets}
        request={selectedRequest}
      />
    </div>
  );
};

export default AssetsRequestHandle;
