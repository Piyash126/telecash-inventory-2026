import { useQuery } from "@tanstack/react-query";
import useAxiosPublic from "./useAxiosPublic";
// import { useEffect, useState } from "react";

const useAssets = () => {
  const axiosPublic = useAxiosPublic();
  // const [menu, setMenu] = useState([]);
  // const [loading, setLoading] = useState(true);
  // useEffect(() => {
  //     fetch('http://localhost:5000/menu')
  //         .then(res => res.json())
  //         .then((data) => {
  //             setMenu(data)
  //             setLoading(false)
  //         }
  //         )
  // }, [])
  // return [menu, loading];
  const {
    data: assets = [],
    isPending: loading,
    refetch,
  } = useQuery({
    queryKey: ["assets"],
    queryFn: async () => {
      const res = await axiosPublic.get("/assets");
      return res.data;
    },
  });
  return [assets, loading, refetch];
};

export default useAssets;
