import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import Navbar from "../navbar/Navbar";

const Home = () => {
  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, 2500); // ২.৫ সেকেন্ড পর অদৃশ্য হবে
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-r from-[#0078C1] to-[#E91E63]">
      <AnimatePresence>
        {showWelcome && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="absolute inset-0 flex items-center justify-center bg-gradient-to-r from-[#0078C1] to-[#E91E63]"
          >
            <h1 className="text-5xl md:text-6xl font-bold text-white drop-shadow-lg">
              Welcome to <span className="text-pink-300">Telecash</span>
            </h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 👇 Navbar একদম top এ থাকবে */}
      {!showWelcome && (
        <div className="absolute top-0 left-0 w-full z-50">
          <Navbar />
        </div>
      )}
    </div>
  );
};

export default Home;
