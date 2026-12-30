import Public from "../components/Public";
import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import Input from "../components/Input";
import { validateEmail } from "../util/Validation";
import axiosConfig from "../util/axiosConfig";
import API_ENDPOINTS from "../util/apiEndpoints";
import { LoaderCircle } from "lucide-react";
import { AppContext } from "../context/AppContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const { setUser } = useContext(AppContext);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setError("Please enter your valid email");
      return;
    }
    if (!password.trim()) {
      setError("Please enter your password");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await axiosConfig.post(API_ENDPOINTS.LOGIN, {
        email,
        password,
      });
      const { token, user } = response.data;
      if (token) {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        setUser(user);
        navigate("/dashboard");
      }
    } catch (err) {
      if (err.response && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        console.error("Something went wrong", err);
        setError(err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Public
      title="Welcome"
      accent="back."
      copy="Sign in to check your balance and pick up where you left off."
      heading="Sign in"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          value={email}
          onChange={(target) => setEmail(target.value)}
          label="Email Address"
          placeholder="yourname@example.com"
          type="text"
        />
        <Input
          value={password}
          onChange={(target) => setPassword(target.value)}
          label="Password"
          placeholder="********"
          type="password"
        />

        <div className="text-right text-sm">
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        {error && (
          <p className="text-red-500 text-sm text-center mt-2">{error}</p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full px-6 py-3 flex justify-center items-center gap-2 font-medium"
        >
          {isLoading ? (
            <>
              <LoaderCircle className="animate-spin w-5 h-5" size={20} />
              Logging in...
            </>
          ) : (
            "Sign In"
          )}
        </button>

        <p className="text-sm text-gray-300 text-center mt-4">
          Don't have an account?
          <Link to="/signup" className="text-emerald-500 hover:underline ml-1">
            Sign up
          </Link>
        </p>
      </form>
    </Public>
  );
};
export default Login;
