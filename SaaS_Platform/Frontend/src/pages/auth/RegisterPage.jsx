import "../common/styles.css";
import "./RegisterPage.css";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../../store/hooks";
import { setUser } from "../../store/authSlice";
import * as authService from "../../services/api/authService";
import { setAuthToken, setRefreshToken } from "../../services/api/tokenManager";
import { setStoredUser } from "../../services/api/authStorage";
import { ROLES } from "../../utils/constants";

// Industry options for selection
const INDUSTRIES = [
  { value: "SCHOOL", label: "🏫 School", description: "Education Management" },
  {
    value: "HOSPITAL",
    label: "🏥 Hospital",
    description: "Healthcare Management",
  },
  { value: "HRMS", label: "👥 HRMS", description: "Human Resources" },
  {
    value: "APARTMENT",
    label: "🏠 Apartment",
    description: "Society Management",
  },
  { value: "SALON", label: "💇 Salon", description: "Salon & Spa" },
  { value: "WARRANTY", label: "💳 Warranty", description: "Card & Warranty" },
  { value: "RETAIL", label: "🛒 Retail", description: "Store Management" },
  {
    value: "RESTAURANT",
    label: "🍽️ Restaurant",
    description: "Food & Beverage",
  },
  { value: "GYM", label: "💪 Gym", description: "Fitness Management" },
];

// Country options
const COUNTRIES = [
  { value: "IN", label: "🇮🇳 India" },
  { value: "BD", label: "🇧🇩 Bangladesh" },
  { value: "NG", label: "🇳🇬 Nigeria" },
  { value: "KE", label: "🇰🇪 Kenya" },
  { value: "ID", label: "🇮🇩 Indonesia" },
  { value: "PH", label: "🇵🇭 Philippines" },
  { value: "US", label: "🇺🇸 United States" },
  { value: "GB", label: "🇬🇧 United Kingdom" },
  { value: "OTHER", label: "🌍 Other" },
];

export const RegisterPage = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    organizationName: "",
    role: ROLES.ADMIN,
    industryType: "",
    country: "IN",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState([]);

  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const validatePassword = (pwd) => {
    const errors = [];
    if (pwd.length < 8) errors.push("At least 8 characters");
    if (!/[A-Z]/.test(pwd)) errors.push("One uppercase letter (A-Z)");
    if (!/[a-z]/.test(pwd)) errors.push("One lowercase letter (a-z)");
    if (!/[0-9]/.test(pwd)) errors.push("One number (0-9)");
    return errors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "password") {
      const errors = validatePassword(value);
      setPasswordErrors(errors);
    }
  };

  const handleIndustrySelect = (industry) => {
    setFormData((prev) => ({ ...prev, industryType: industry }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (passwordErrors.length > 0) {
      setError("Password does not meet requirements");
      return;
    }

    setLoading(true);

    try {
      const response = await authService.register(
        formData.email,
        formData.password,
        formData.firstName,
        formData.lastName,
        formData.organizationName,
        formData.role,
        formData.industryType,
        formData.country,
      );

      setAuthToken(response.accessToken);
      if (response.refreshToken) {
        setRefreshToken(response.refreshToken);
      }

      setStoredUser(response.user);
      dispatch(setUser(response.user));
      navigate("/onboarding");
    } catch (err) {
      console.error("Registration error:", err);

      if (
        err.response?.data?.errors &&
        Array.isArray(err.response.data.errors)
      ) {
        const errorMessages = err.response.data.errors
          .map((e) => `${e.field}: ${e.message}`)
          .join("\n");
        setError(errorMessages);
      } else {
        const errorMessage =
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Registration failed. Please try again.";
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="card-header">
          <h2>Create Your Account</h2>
          <p>Start your 14-day free trial</p>
        </div>

        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">First Name</label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="John"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="lastName">Last Name</label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Doe"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="country">Country</label>
              <select
                id="country"
                name="country"
                value={formData.country}
                onChange={handleChange}
                required
              >
                <option value="">Select your country</option>
                {COUNTRIES.map((country) => (
                  <option key={country.value} value={country.value}>
                    {country.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="organizationName">Organization Name</label>
              <input
                id="organizationName"
                name="organizationName"
                type="text"
                value={formData.organizationName}
                onChange={handleChange}
                placeholder="Your company name"
                required
              />
            </div>

            <div className="form-group">
              <label>Select Your Industry</label>
              <p
                style={{
                  fontSize: "12px",
                  color: "#6b7280",
                  marginBottom: "10px",
                }}
              >
                Choose the industry that best describes your business
              </p>
              <div className="industry-grid">
                {INDUSTRIES.map((industry) => (
                  <div
                    key={industry.value}
                    className={`industry-option ${formData.industryType === industry.value ? "selected" : ""}`}
                    onClick={() => handleIndustrySelect(industry.value)}
                  >
                    <div>{industry.label}</div>
                    <div style={{ fontSize: "10px", opacity: 0.8 }}>
                      {industry.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm password"
                  required
                />
              </div>
            </div>

            {formData.password && passwordErrors.length > 0 && (
              <div className="password-requirements">
                <p className="requirement-title">Password must include:</p>
                <ul className="requirement-list">
                  <li
                    className={
                      formData.password.length >= 8 ? "met" : "missing"
                    }
                  >
                    At least 8 characters
                  </li>
                  <li
                    className={
                      /[A-Z]/.test(formData.password) ? "met" : "missing"
                    }
                  >
                    One uppercase letter (A-Z)
                  </li>
                  <li
                    className={
                      /[a-z]/.test(formData.password) ? "met" : "missing"
                    }
                  >
                    One lowercase letter (a-z)
                  </li>
                  <li
                    className={
                      /[0-9]/.test(formData.password) ? "met" : "missing"
                    }
                  >
                    One number (0-9)
                  </li>
                </ul>
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className="register-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
