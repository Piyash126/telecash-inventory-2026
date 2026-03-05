import { useQuery } from "@tanstack/react-query";
import useAxiosPublic from "./useAxiosPublic";

const useBrands = () => {
  const axiosPublic = useAxiosPublic();
  const {
    data: brands = [],
    isPending: loading,
    refetch,
  } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const res = await axiosPublic.get("/brands");
      return res.data;
    },
  });
  return [brands, loading, refetch];
};

export default useBrands;

