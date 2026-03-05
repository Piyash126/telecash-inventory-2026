import { useQuery } from "@tanstack/react-query";
import useAxiosPublic from "./useAxiosPublic";

const useSubcategories = () => {
  const axiosPublic = useAxiosPublic();
  const {
    data: subcategories = [],
    isPending: loading,
    refetch,
  } = useQuery({
    queryKey: ["subcategories"],
    queryFn: async () => {
      const res = await axiosPublic.get("/subcategories");
      return res.data;
    },
  });
  return [subcategories, loading, refetch];
};

export default useSubcategories;

