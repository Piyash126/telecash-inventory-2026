import { useQuery } from "@tanstack/react-query";
import { useContext } from "react";
import { AuthContext } from "../providers/AuthProvider";
import useAxiosPublic from "./useAxiosPublic";

const useAdmin = () => {
  const axiosPublic = useAxiosPublic();
  const { user, loading } = useContext(AuthContext);

  const { data: isAdmin, isPending: isAdminLoading } = useQuery({
    queryKey: ["isAdmin", user?.email], // 👈 Stable key
    enabled: !loading && !!user?.email,
    staleTime: 0, // 👈 Forcing fresh every time
    cacheTime: 0, // 👈 No cache storing
    queryFn: async () => {
      const res = await axiosPublic.get(`/users/admin/${user.email}`);
      return res.data?.admin;
    },
  });

  return [isAdmin, isAdminLoading];
};

export default useAdmin;
