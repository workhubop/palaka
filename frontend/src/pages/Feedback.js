import { useState } from "react";
import { Box, Typography, Paper, TextField, Button, Alert, Rating } from "@mui/material";
import { feedbackAPI } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Feedback() {
  const { user } = useAuth();
  const [form, setForm] = useState({ message: "", rating: 0, email: "" });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError("");
    if (!form.message.trim()) { setError("Please enter a message"); return; }
    if (!user && !form.email) { setError("Email required for anonymous feedback"); return; }
    setLoading(true);
    try {
      await feedbackAPI.submit({
        message: form.message,
        rating: form.rating || null,
        email: form.email || undefined,
      });
      setSubmitted(true);
    } catch (e) {
      setError(e.response?.data?.detail || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <Box sx={{ maxWidth: 600, mx: "auto", py: 8, px: 2, textAlign: "center" }}>
        <Typography variant="h4" mb={1}>🙏 Thank you</Typography>
        <Typography color="text.secondary">Your feedback has been received.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 600, mx: "auto", py: 4, px: 2 }}>
      <Typography variant="h4" fontWeight={700} mb={0.5}>Feedback</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Help us improve the model and the platform. All feedback is reviewed.
      </Typography>
      <Paper sx={{ p: 3 }} elevation={1}>
        {!user && (
          <TextField
            fullWidth label="Email (required)" type="email" size="small"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            sx={{ mb: 2 }}
          />
        )}
        {user && (
          <Typography variant="body2" color="text.secondary" mb={2}>
            Submitting as <strong>{user.email}</strong>
          </Typography>
        )}
        <Typography variant="body2" mb={0.5}>Rating (optional)</Typography>
        <Rating
          value={form.rating} onChange={(_, v) => setForm({ ...form, rating: v })}
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth multiline rows={5} label="Your feedback"
          value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
          sx={{ mb: 2 }} size="small"
          placeholder="Model accuracy, usability, feature requests, bugs..."
        />
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Button fullWidth variant="contained" onClick={handleSubmit} disabled={loading} disableElevation>
          {loading ? "Submitting..." : "Submit Feedback"}
        </Button>
      </Paper>
    </Box>
  );
}
