import { useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../../providers/AuthProvider";
import loginBackImg from "../../../assets/login/login_image.png";
import loginLogo from "../../../assets/login/logo.svg";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import useAxiosPublic from "../../../hooks/useAxiosPublic";

const Login = () => {
  const { signIn, loading } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const axiosPublic=useAxiosPublic();

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // const from = location.state?.from?.pathname || "/dashboard/overview";
  const from = "/dashboard/overview";

  const handleLogin = async (event) => {
  event.preventDefault();

  const form = event.target;
  const email = form.email.value;
  const password = form.password.value;

  setError("");

  try {

    // ✅ First authenticate user
    await signIn(email, password);

    // ✅ Then verify database user
    const verifyRes = await axiosPublic.post("/login-verify", { email });

    if (!verifyRes.data.success) {
      setError("User not registered in system");
      return;
    }

    navigate(from, { replace: true });

  } catch (err) {
    console.log("Login Error:", err);
    setError("Invalid email or password");
  }
};

  return (
    <div className="relative min-h-screen flex items-center justify-center">

      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center blur-sm pointer-events-none"
        style={{ backgroundImage: `url(${loginBackImg})` }}
      />

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none" />

      {/* Form Container */}
      <div className="relative z-50 w-full max-w-sm p-6 bg-white/90 rounded-xl shadow-2xl backdrop-blur-md pointer-events-auto">

        {/* Logo */}
        <div className="flex justify-center mb-4">
          <img src={loginLogo} alt="Logo" className="h-20 w-auto" />
        </div>

        <p className="text-center text-gray-800 font-medium mb-2">
          Login to your account
        </p>

        {/* Error */}
        {error && (
          <p className="text-red-500 text-center text-sm mb-3">
            {error}
          </p>
        )}

        {/* Form */}
        <form className="space-y-4" onSubmit={handleLogin}>

          {/* Email */}
          <div>
            <label className="label">
              <span className="label-text text-gray-700">Email</span>
            </label>

            <input
              type="email"
              name="email"
              placeholder="email"
              className="input input-bordered w-full"
              required
            />
          </div>

          {/* Password */}
          <div className="relative">

            <label className="label">
              <span className="label-text text-gray-700">Password</span>
            </label>

            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="password"
              className="input input-bordered w-full pr-10"
              required
            />

            {/* Eye Toggle */}
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-11 text-gray-500 z-50"
            >
              {showPassword ? (
                <FaEyeSlash size={18} />
              ) : (
                <FaEye size={18} />
              )}
            </button>

          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

      </div>
    </div>
  );
};

export default Login;