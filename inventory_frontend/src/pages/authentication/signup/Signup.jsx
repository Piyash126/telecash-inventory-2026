import { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import useAxiosPublic from "../../../hooks/useAxiosPublic";
import { AuthContext } from "../../../providers/AuthProvider";

const officeUsers = [
  { id: "OF001", name: "Forhad Uddin", email: "forhad@company.com" },
  {
    id: "OF00111",
    name: "Forhad Uddin Pias",
    email: "forhaduddin195221@gmail.com",
  },
  { id: "OF002", name: "Anika Rahman", email: "anika@company.com" },
  { id: "OF003", name: "Rakib Hasan", email: "rakib@company.com" },
  { id: "OF004", name: "Nusrat Jahan", email: "nusrat@company.com" },
  { id: "OF005", name: "Tarek Islam", email: "tarek@company.com" },
  { id: "OF006", name: "Mitu Akter", email: "mitu@company.com" },
  { id: "OF007", name: "Shahriar Hossain", email: "shahriar@company.com" },
  { id: "OF008", name: "Sadia Alam", email: "sadia@company.com" },
  { id: "OF009", name: "Arif Khan", email: "arif@company.com" },
  { id: "OF010", name: "Tasnim Chowdhury", email: "tasnim@company.com" },
  { id: "OF7575", name: "TrishatoorT", email: "trishatoor00@gmail.com" },
  { id: "OF75750", name: "Abdur Rahman", email: "abdurrahman16121@gmail.com" },
  { id: "OF75751", name: "Abdur Shobur", email: "abdur.shobur.me@gmail.com" },
  {
    id: "OF75775",
    name: "TrishatoorToorToorToorToorToor...",
    email: "trishatoor00@gmail.com",
  },
  { id: "OF012", name: "Trisha2", email: "trisham2@company.com" },
];

const Signup = () => {
  const axiosPublic = useAxiosPublic();
  const { createUser, updateUserProfile } = useContext(AuthContext);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    const { id, name, email, password, photo, department, position, phone } =
      data;

    // ✅ Check if user is authorized
    const matched = officeUsers.find(
      (user) =>
        user.id.trim().toUpperCase() === id.trim().toUpperCase() &&
        user.email.trim().toLowerCase() === email.trim().toLowerCase() &&
        user.name.trim().toLowerCase() === name.trim().toLowerCase()
    );

    if (!matched) {
      Swal.fire({
        icon: "error",
        title: "Unauthorized User",
        text: "Your data does not match any authorized office user!",
      });
      return;
    }

    if (!photo || photo.length === 0) {
      Swal.fire({
        icon: "error",
        title: "Photo Required",
        text: "Please upload a profile photo.",
      });
      return;
    }

    try {
      setLoading(true);

      // ✅ Create Firebase user
      await createUser(email, password);

      // ✅ Prepare FormData for backend
      const formData = new FormData();
      formData.append("id", id);
      formData.append("name", name);
      formData.append("email", email);
      formData.append("photo", photo[0]);
      formData.append("department", department);
      formData.append("position", position);
      formData.append("phone", phone);

      const res = await axiosPublic.post("/users", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.insertedId) {
        const photoURL = `${window.location.origin}/uploads/${photo[0].name}`;
        await updateUserProfile(name, photoURL);

        reset();
        Swal.fire({
          position: "top-end",
          icon: "success",
          title: "Authorized User Registered Successfully!",
          showConfirmButton: false,
          timer: 1500,
        });

        navigate("/dashboard/overview");
      } else {
        Swal.fire({
          icon: "error",
          title: "Signup Failed",
          text: res.data.message || "Something went wrong!",
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Signup Failed",
        text: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero bg-base-200 min-h-screen">
      <div className="hero-content flex-col lg:flex-row-reverse">
        <div className="text-center lg:text-left">
          <h1 className="text-5xl font-bold text-primary">Authorized Signup</h1>
          <p className="py-6">
            Only authorized office users can create an account here.
          </p>
        </div>

        <div className="card bg-base-100 w-full max-w-sm shadow-2xl">
          <form className="card-body" onSubmit={handleSubmit(onSubmit)}>
            {/* Office ID */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Office ID</span>
              </label>
              <input
                type="text"
                {...register("id", { required: true })}
                className="input input-bordered"
              />
              {errors.id && (
                <span className="text-red-600">Office ID is required</span>
              )}
            </div>

            {/* Full Name */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Full Name</span>
              </label>
              <input
                type="text"
                {...register("name", { required: true })}
                className="input input-bordered"
              />
              {errors.name && (
                <span className="text-red-600">Name is required</span>
              )}
            </div>

            {/* Photo */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Profile Photo</span>
              </label>
              <input
                type="file"
                accept="image/*"
                {...register("photo", { required: true })}
                className="input input-bordered"
              />
              {errors.photo && (
                <span className="text-red-600">Photo is required</span>
              )}
            </div>

            {/* Email */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Office Email</span>
              </label>
              <input
                type="email"
                {...register("email", { required: true })}
                className="input input-bordered"
              />
              {errors.email && (
                <span className="text-red-600">Email is required</span>
              )}
            </div>

            {/* Password */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Password</span>
              </label>
              <input
                type="password"
                {...register("password", {
                  required: true,
                  pattern:
                    /(?=.*[A-Z])(?=.*[!@#$&*])(?=.*[0-9])(?=.*[a-z]).{8,}/,
                })}
                className="input input-bordered"
              />
              {errors.password && (
                <span className="text-red-600">
                  Password must include uppercase, lowercase, number, symbol,
                  min 8 chars
                </span>
              )}
            </div>

            {/* Department */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Department</span>
              </label>
              <input
                type="text"
                {...register("department", { required: true })}
                className="input input-bordered"
              />
              {errors.department && (
                <span className="text-red-600">Department is required</span>
              )}
            </div>

            {/* Position */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Position</span>
              </label>
              <input
                type="text"
                {...register("position", { required: true })}
                className="input input-bordered"
              />
              {errors.position && (
                <span className="text-red-600">Position is required</span>
              )}
            </div>

            {/* Phone */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Phone</span>
              </label>
              <input
                type="text"
                {...register("phone", { required: true })}
                className="input input-bordered"
              />
              {errors.phone && (
                <span className="text-red-600">Phone is required</span>
              )}
            </div>

            {/* Submit */}
            <div className="form-control mt-6">
              <input
                type="submit"
                value={loading ? "Signing up..." : "Sign Up"}
                disabled={loading}
                className="btn btn-primary"
              />
            </div>
          </form>

          <p className="text-center mt-2">
            <small>
              Already have an account?{" "}
              <Link to="/" className="text-blue-600">
                Login
              </Link>
            </small>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
