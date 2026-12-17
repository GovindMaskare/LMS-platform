
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import AuthLayout from "./AuthLayout.jsx";
import { verifyEmailOtp } from "../../slices/authSlice.js";

export default function VerifyEmailPage() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const loading = useSelector((state) => state.auth.loading);
  const email = location.state?.email || "";

  const onSubmit = async ({ otp }) => {
    const result = await dispatch(verifyEmailOtp({ email, otp }));

    if (verifyEmailOtp.fulfilled.match(result)) {
      toast.success("Email verified successfully!");
      navigate("/dashboard", { replace: true });
    } else {
      toast.error(result.payload || "OTP verification failed");
    }
  };

  if (!email) {
    return (
      <AuthLayout>
        <div className="card">
          <h1 className="text-xl font-bold">Email verification</h1>
          <p className="mt-2 text-sm text-slate-500">
            Please register first to verify your email.
          </p>
          <Link to="/register" className="btn-primary mt-4 block text-center">
            Go to signup
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="card">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Verify your email
        </h1>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          We sent a 6-digit OTP to {email}. Enter it below.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <label className="block text-sm font-medium">
            Email OTP
            <input
              className="input-field mt-1"
              type="text"
              inputMode="numeric"
              maxLength={6}
              autoComplete="one-time-code"
              placeholder="Enter 6-digit OTP"
              {...register("otp", {
                required: "OTP is required",
                pattern: {
                  value: /^[0-9]{6}$/,
                  message: "Enter a valid 6-digit OTP",
                },
              })}
            />
          </label>

          {errors.otp && (
            <p className="text-sm text-red-600">{errors.otp.message}</p>
          )}

          <button
            disabled={loading}
            className="btn-primary w-full"
            type="submit"
          >
            {loading ? "Verifying..." : "Verify email"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm">
          <Link to="/register" className="text-primary-600 hover:underline">
            Back to signup
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
