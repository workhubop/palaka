import { useState } from "react";
import { Box, Paper, Typography, TextField, Button, Alert, Link as MuiLink } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError("");
    if (!form.email || !form.password) { setError("All fields required"); return; }
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate("/model");
    } catch (e) {
      setError(e.response?.data?.detail || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh" }}>
      <Paper sx={{ p: 4, width: "100%", maxWidth: 420 }} elevation={2}>
        <Typography variant="h5" fontWeight={700} mb={1}>Sign In</Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Access uploads and data submission features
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
          sx={{ mb: 3 }} size="small"
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        />
        <Button fullWidth variant="contained" onClick={handleSubmit} disabled={loading} disableElevation>
          {loading ? "Signing in..." : "Sign In"}
        </Button>
        <Typography variant="body2" textAlign="center" mt={2}>
          No account? <MuiLink component={Link} to="/register">Register</MuiLink>
        </Typography>
        <Typography variant="body2" textAlign="center" mt={1} color="text.secondary">
          <MuiLink component={Link} to="/model">Use the model without an account →</MuiLink>
        </Typography>
      </Paper>
    </Box>
  );
}
