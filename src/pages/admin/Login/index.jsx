import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Box,
  TextField,
  Button,
  Typography,
  InputAdornment,
  IconButton,
  Alert,
  CircularProgress,
  Divider,
} from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import adminTheme from "../../../theme/adminTheme";
import { adminLoginAction } from "../../../Actions/AuthAction";
import { saveAdminAuth } from "../../../services/apiClients";
import { notifyError, showSuccess } from "../../../utils/toastNotify";
import adminBannerImg from "../../../assets/hero/banner_backpack.jpg";
import smcMonogram from "../../../assets/Logo/smc-title-icon.png";
import "./style.scss";

const BANNER_HIGHLIGHTS = [
  {
    icon: <Inventory2OutlinedIcon sx={{ fontSize: 18 }} />,
    title: "Catalog & Variants",
    desc: "Manage master bags, SKUs, and pricing",
  },
  {
    icon: <LocalShippingOutlinedIcon sx={{ fontSize: 18 }} />,
    title: "Orders & Dispatch",
    desc: "Invoices, RTD tracking, and PIN coverage",
  },
  {
    icon: <AssessmentOutlinedIcon sx={{ fontSize: 18 }} />,
    title: "Store Operations",
    desc: "Customers, coupons, reviews, and campaigns",
  },
];

function AdminLoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError("Email and password are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await adminLoginAction(form);

      if (!saveAdminAuth(res)) {
        throw new Error(res?.message || "Login failed");
      }

      showSuccess("Admin signed in successfully");
      if (res.status === true) {
        window.location.href = "/admin/dashboard";
        return;
      }
    } catch (err) {
      const message = err.message || "Login failed. Please try again.";
      setError(message);
      notifyError(err, message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={adminTheme}>
      <CssBaseline />
      <Box
        className="admin-login"
        style={{ "--admin-bg-image": `url(${adminBannerImg})` }}
      >
        <div className="admin-login__bg-backdrop" aria-hidden="true" />
        <div className="admin-login__bg-grid" aria-hidden="true" />

        <Box className="admin-login__shell">
          {/* Left Executive Visual Banner */}
          <Box
            className="admin-login__banner"
            style={{ "--admin-banner-image": `url(${adminBannerImg})` }}
          >
            <div className="admin-login__banner-overlay" aria-hidden="true" />
            <div className="admin-login__banner-glow" aria-hidden="true" />

            <div className="admin-login__banner-inner">
              <div className="admin-login__brand-row">
                <img
                  src={smcMonogram}
                  alt="Shree Mahaveer Collections"
                  className="admin-login__brand-mark"
                />
                <div className="admin-login__brand-meta">
                  <span className="admin-login__brand-name">
                    Shree Mahaveer Collections
                  </span>
                  <span className="admin-login__brand-badge">
                    SMC ADMIN PORTAL
                  </span>
                </div>
              </div>

              <div className="admin-login__hero-copy">
                <span className="admin-login__eyebrow">
                  EXECUTIVE CONTROL SUITE
                </span>
                <Typography variant="h3" className="admin-login__banner-title">
                  Crafted Inventory &amp; Store Command Center.
                </Typography>
                <Typography
                  variant="body1"
                  className="admin-login__banner-sub"
                >
                  Manage handcrafted backpacks, SKU variants, live orders,
                  invoices, and nationwide delivery operations from one unified
                  workspace.
                </Typography>
              </div>

              <div className="admin-login__highlights">
                {BANNER_HIGHLIGHTS.map((item) => (
                  <div key={item.title} className="admin-login__highlight-item">
                    <span className="admin-login__highlight-icon">
                      {item.icon}
                    </span>
                    <div>
                      <strong>{item.title}</strong>
                      <span>{item.desc}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="admin-login__banner-footer">
                <VerifiedUserOutlinedIcon sx={{ fontSize: 16, color: "#d4af37" }} />
                <span>Protected Administrative Access · Session Authenticated</span>
              </div>
            </div>
          </Box>

          {/* Right Form Card */}
          <Box className="admin-login__form-side">
            <div className="admin-login__mobile-header">
              <img
                src={smcMonogram}
                alt="SMC"
                className="admin-login__mobile-mark"
              />
              <div>
                <strong>Shree Mahaveer Collections</strong>
                <span>Admin Control Portal</span>
              </div>
            </div>

            <div className="admin-login__form-head">
              <span className="admin-login__form-tag">ADMINISTRATOR SIGN IN</span>
              <Typography variant="h4" className="admin-login__title">
                Welcome Back
              </Typography>
              <Typography
                variant="body2"
                className="admin-login__subtitle"
              >
                Enter your authorized credentials to access the dashboard.
              </Typography>
            </div>

            {error && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: "10px" }}>
                {error}
              </Alert>
            )}

            <Box
              component="form"
              onSubmit={handleSubmit}
              noValidate
              className="admin-login__form"
            >
              <TextField
                label="Admin Email Address"
                type="email"
                fullWidth
                required
                autoComplete="email"
                value={form.email}
                onChange={handleChange("email")}
                sx={{ mb: 2.25 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlinedIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="Password"
                type={showPassword ? "text" : "password"}
                fullWidth
                required
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange("password")}
                sx={{ mb: 3 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => setShowPassword((v) => !v)}
                        edge="end"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <VisibilityOff fontSize="small" />
                        ) : (
                          <Visibility fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={loading}
                startIcon={
                  loading ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : null
                }
                className="admin-login__submit-btn"
              >
                {loading ? "Signing In…" : "Sign In to Dashboard"}
              </Button>
            </Box>

            <Divider sx={{ my: 3 }} />

            <div className="admin-login__form-footer">
              <Typography variant="caption" className="admin-login__security-copy">
                Admin access only · Unauthorized access is prohibited
              </Typography>
              <Link to="/" className="admin-login__back-link">
                <ArrowBackOutlinedIcon sx={{ fontSize: 15 }} />
                <span>Return to Storefront</span>
              </Link>
            </div>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default AdminLoginPage;
