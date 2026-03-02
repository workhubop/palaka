import { useState } from "react";
import { Box, Paper, Typography, TextField, Button, Alert, Link as MuiLink } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError("");
    if (!form.email || !form.password) { setError("All fields required"); return; }
    if (form.password !== form.confirm) { setError("Passwords do not match"); return; }
    if (form.password.length < 8) { setError("Password must be at least 8 characters"); return; }
    setLoading(true);
    try {
      await register(form.email, form.password);
      navigate("/model");
    } catch (e) {
      setError(e.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh" }}>
      <Paper sx={{ p: 4, width: "100%", maxWidth: 420 }} elevation={2}>
        <Typography variant="h5" fontWeight={700} mb={1}>Create Account</Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Required for data uploads and feedback submissions
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <TextField
          fullWidth label="Email" type="email" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          sx={{ mb: 2 }} size="small"
        />
        <TextField
          fullWidth label="Password" type="password" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          sx={{ mb: 2 }} size="small"
        />
        <TextField
          fullWidth label="Confirm Password" type="password" value={form.confirm}
          onChange={(e) => setForm({ ...form, confirm: e.target.value })}
          sx={{ mb: 3 }} size="small"
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        />
        <Button fullWidth variant="contained" onClick={handleSubmit} disabled={loading} disableElevation>
          {loading ? "Creating account..." : "Register"}
        </Button>
        <Typography variant="body2" textAlign="center" mt={2}>
          Already have an account? <MuiLink component={Link} to="/login">Sign in</MuiLink>
        </Typography>
      </Paper>
    </Box>
  );
}
