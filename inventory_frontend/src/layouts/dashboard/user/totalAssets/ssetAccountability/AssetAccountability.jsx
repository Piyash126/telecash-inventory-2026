import { motion } from "framer-motion";
import { FaClipboardCheck } from "react-icons/fa";
import dangerImage from "../../../../../assets/danger/danger2.jpg";

// Usage: drop <AssetAccountabilityCard /> in any page. Requires Tailwind CSS + daisyUI + react-icons + framer-motion
export default function AssetAccountability() {
  const points = [
    "Every employee is responsible for the proper use and care of office assets assigned to them.",
    "Assets must be used strictly for official purposes, not for personal activities.",
    "All assets should be handled carefully to prevent damage or misuse.",
    "Employees must immediately report any loss, theft, or malfunction of assets.",
    "No asset may be transferred or exchanged without prior approval from the admin or asset manager.",
    "Periodic verification or audit of office assets must be supported by all users.",
    "Employees are required to return all assigned assets upon resignation or transfer.",
    "Unauthorized repair, modification, or replacement of assets is strictly prohibited.",
    "Digital devices (e.g., laptops, phones) must be password-protected and used securely.",
    "Maintaining asset accountability reflects professionalism and organizational integrity.",
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="max-w-5xl mx-auto p-6"
    >
      <div className="card bg-base-100 shadow-lg rounded-2xl overflow-hidden">
        <div className="lg:flex">
          {/* Left: Image */}
          <div className="lg:w-1/3 w-full">
            <div className="h-64 lg:h-full w-full bg-white flex items-center justify-center">
              <img
                src={dangerImage}
                alt="office assets illustration"
                className="object-contain w-full h-full"
              />
            </div>
          </div>

          {/* Right: Content */}
          <div className="lg:w-2/3 w-full p-6">
            <div className="flex items-start gap-3">
              <div className="p-3 bg-gradient-to-r from-[#0078C1] to-[#E91E63] rounded-full text-white">
                <FaClipboardCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800">
                  Office Asset Accountability
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Key points to ensure responsible use and care of office
                  assets.
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {points.map((p, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ translateX: 6 }}
                  className="flex items-start gap-3 bg-white border border-gray-100 rounded-lg p-3 shadow-sm"
                >
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-8 h-8 rounded-md bg-orange-100 flex items-center justify-center text-orange-600 font-semibold">
                      {idx + 1}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700">{p}</p>
                </motion.div>
              ))}
            </div>

            {/* <div className="mt-6 flex justify-end">
              <button className="btn btn-sm btn-outline btn-primary">
                Download Policy
              </button>
            </div> */}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
