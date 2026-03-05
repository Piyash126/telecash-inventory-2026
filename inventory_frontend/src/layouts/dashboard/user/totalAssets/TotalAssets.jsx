import {
  FaChair,
  FaClipboardList,
  FaLaptop,
  FaLightbulb,
  FaPlaystation,
  FaTools,
} from "react-icons/fa";
import useAssets from "../../../../hooks/useAssets";

const TotalAssets = () => {
  const [assets] = useAssets();
  const getCategoryCount = (categoryName) =>
    assets.filter((item) => item.category === categoryName).length;
  return (
    <div className="p-6 bg-base-100 min-h-screen">
      <h2 className="text-2xl font-bold mb-6 text-gray-700">
        📊 Dashboard Overview
      </h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
        {/* Total Assets */}
        <div className="card bg-orange-100 shadow-md hover:shadow-lg transition-all duration-200">
          <div className="card-body flex flex-col items-center text-center">
            <FaClipboardList className="text-4xl text-orange-600 mb-2" />
            <h3 className="font-semibold text-lg text-gray-700">
              Telecash Assets
            </h3>
            <p className="text-2xl font-bold text-gray-800">{assets.length}</p>
            <p className="text-sm text-gray-500">items</p>
          </div>
        </div>

        {/* IT Equipment */}
        <div className="card bg-blue-100 shadow-md hover:shadow-lg transition-all duration-200">
          <div className="card-body flex flex-col items-center text-center">
            <FaLaptop className="text-4xl text-blue-600 mb-2" />
            <h3 className="font-semibold text-lg text-gray-700">
              IT Equipment
            </h3>
            <p className="text-2xl font-bold text-gray-800">
              {getCategoryCount("IT Equipment")}
            </p>
            <p className="text-sm text-gray-500">items</p>
          </div>
        </div>

        {/* Furniture */}
        <div className="card bg-green-100 shadow-md hover:shadow-lg transition-all duration-200">
          <div className="card-body flex flex-col items-center text-center">
            <FaChair className="text-4xl text-green-600 mb-2" />
            <h3 className="font-semibold text-lg text-gray-700">Furniture</h3>
            <p className="text-2xl font-bold text-gray-800">
              {getCategoryCount("Furniture")}
            </p>
            <p className="text-sm text-gray-500">items</p>
          </div>
        </div>

        {/* Total stationery items */}
        <div className="card bg-purple-100 shadow-md hover:shadow-lg transition-all duration-200">
          <div className="card-body flex flex-col items-center text-center">
            <FaPlaystation className="text-4xl text-purple-600 mb-2" />
            <h3 className="font-semibold text-lg text-gray-700">
              Stationery Items
            </h3>
            <p className="text-2xl font-bold text-gray-800">
              {getCategoryCount("Stationery Items")}
            </p>
            <p className="text-sm text-gray-500">stationeries</p>
          </div>
        </div>
        {/* Electronic Product */}
        <div className="card bg-green-100 shadow-md hover:shadow-lg transition-all duration-200">
          <div className="card-body flex flex-col items-center text-center">
            <FaLightbulb className="text-4xl text-green-600 mb-2" />
            <h3 className="font-semibold text-lg text-gray-700">
              Electronic Product
            </h3>
            <p className="text-2xl font-bold text-gray-800">
              {getCategoryCount("Electronic Product")}
            </p>
            <p className="text-sm text-gray-500">items</p>
          </div>
        </div>

        {/* Under Maintenance */}
        <div className="card bg-yellow-100 shadow-md hover:shadow-lg transition-all duration-200">
          <div className="card-body flex flex-col items-center text-center">
            <FaTools className="text-4xl text-yellow-600 mb-2" />
            <h3 className="font-semibold text-lg text-gray-700">
              Under Maintenance
            </h3>
            <p className="text-2xl font-bold text-gray-800">
              {getCategoryCount("Under Maintenance")}
            </p>
            <p className="text-sm text-gray-500">items</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TotalAssets;
