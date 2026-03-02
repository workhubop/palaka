import { useState } from "react";
import {
  Box, Typography, ToggleButtonGroup, ToggleButton, TextField, Button,
  Paper, Grid, Alert, Divider, Chip, CircularProgress, Tooltip
} from "@mui/material";
import ScienceIcon from "@mui/icons-material/Science";
import TuneIcon from "@mui/icons-material/Tune";
import { modelAPI } from "../api";

const FORWARD_DEFAULTS = {
  temperature_c: 15,
  koji_ratio: 0.25,
  water_ratio: 1.4,
  fermentation_days: 25,
  yeast_strain: "K-7",
  initial_brix: 22,
};

const INVERSE_DEFAULTS = {
  target_alcohol_pct: 15,
  target_amino_acids: 200,
  target_acidity: 3.0,
};

const fieldMeta = {
  temperature_c: { label: "Temperature (°C)", type: "number", min: 0, max: 40, step: 0.5, tip: "Fermentation temperature" },
  koji_ratio: { label: "Koji Ratio", type: "number", min: 0.1, max: 0.9, step: 0.01, tip: "Proportion of koji rice (0.1–0.9)" },
  water_ratio: { label: "Water-to-Rice Ratio", type: "number", min: 1.0, max: 3.0, step: 0.1, tip: "Total water / total rice" },
  fermentation_days: { label: "Fermentation Days", type: "number", min: 1, max: 90, step: 1, tip: "Duration in days" },
  yeast_strain: { label: "Yeast Strain", type: "text", tip: "E.g., K-7, K-9, AK-1" },
  initial_brix: { label: "Initial Brix (°Bx)", type: "number", min: 0, max: 40, step: 0.1, tip: "Initial sugar concentration" },
  target_alcohol_pct: { label: "Target Alcohol % ABV", type: "number", min: 0, max: 25, step: 0.1, tip: "Desired alcohol content" },
  target_amino_acids: { label: "Target Amino Acids (mg/L)", type: "number", min: 0, max: 500, step: 1, tip: "Desired amino acid content" },
  target_acidity: { label: "Target Acidity (g/L)", type: "number", min: 0, max: 10, step: 0.1, tip: "Desired total acidity" },
};

function ResultCard({ label, value }) {
  return (
    <Box sx={{ p: 1.5, borderRadius: 1, bgcolor: "grey.50", border: "1px solid", borderColor: "grey.200" }}>
      <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
      <Typography variant="body1" fontWeight={600}>{value}</Typography>
    </Box>
  );
}

export default function Model() {
  const [mode, setMode] = useState("forward");
  const [form, setForm] = useState(FORWARD_DEFAULTS);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleModeChange = (_, val) => {
    if (!val) return;
    setMode(val);
    setForm(val === "forward" ? FORWARD_DEFAULTS : INVERSE_DEFAULTS);
    setResult(null);
    setError("");
  };

  const handleChange = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      const res = mode === "forward"
        ? await modelAPI.predictForward({ ...form, temperature_c: +form.temperature_c, koji_ratio: +form.koji_ratio, water_ratio: +form.water_ratio, fermentation_days: +form.fermentation_days, initial_brix: +form.initial_brix })
        : await modelAPI.predictInverse({ ...form, target_alcohol_pct: +form.target_alcohol_pct, target_amino_acids: +form.target_amino_acids, target_acidity: +form.target_acidity });
      setResult(res.data);
    } catch (e) {
      setError(e.response?.data?.detail || "Prediction failed. Check inputs and try again.");
    } finally {
      setLoading(false);
    }
  };

  const fields = mode === "forward" ? FORWARD_DEFAULTS : INVERSE_DEFAULTS;

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", py: 4, px: 2 }}>
      <Typography variant="h4" fontWeight={700} mb={0.5}>Fermentation Model</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Bidirectional prediction: forecast outputs from parameters, or derive parameters from desired outputs.
      </Typography>

      <ToggleButtonGroup value={mode} exclusive onChange={handleModeChange} sx={{ mb: 3 }}>
        <ToggleButton value="forward" sx={{ px: 3 }}>
          <ScienceIcon sx={{ mr: 1 }} fontSize="small" />
          Forward — Predict Outputs
        </ToggleButton>
        <ToggleButton value="inverse" sx={{ px: 3 }}>
          <TuneIcon sx={{ mr: 1 }} fontSize="small" />
          Inverse — Find Parameters
        </ToggleButton>
      </ToggleButtonGroup>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }} elevation={1}>
            <Typography variant="subtitle1" fontWeight={600} mb={2}>
              {mode === "forward" ? "Fermentation Parameters" : "Target Outputs"}
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {Object.keys(fields).map((key) => {
                const meta = fieldMeta[key];
                return (
                  <Tooltip title={meta.tip} placement="right" key={key}>
                    <TextField
                      label={meta.label}
                      type={meta.type}
                      value={form[key]}
                      onChange={handleChange(key)}
                      size="small"
                      fullWidth
                      inputProps={{ min: meta.min, max: meta.max, step: meta.step }}
                    />
                  </Tooltip>
                );
              })}
            </Box>
            <Button
              fullWidth variant="contained" sx={{ mt: 3 }} onClick={handleSubmit}
              disabled={loading} disableElevation size="large"
            >
              {loading ? <CircularProgress size={20} color="inherit" /> : "Run Prediction"}
            </Button>
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, minHeight: 300 }} elevation={1}>
            <Typography variant="subtitle1" fontWeight={600} mb={2}>
              {mode === "forward" ? "Predicted Outputs" : "Recommended Parameters"}
            </Typography>
            {!result ? (
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200, color: "text.disabled" }}>
                <Typography variant="body2">Run the model to see predictions</Typography>
              </Box>
            ) : (
              <>
                <Box sx={{ display: "flex", gap: 1, mb: 2, flexWrap: "wrap" }}>
                  <Chip label={`Mode: ${result.mode}`} size="small" />
                  {result.confidence && <Chip label={`Confidence: ${(result.confidence * 100).toFixed(0)}%`} size="small" color="success" />}
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                  {Object.entries(result.predictions).map(([k, v]) => (
                    <ResultCard
                      key={k}
                      label={k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                      value={typeof v === "number" ? v.toLocaleString() : v}
                    />
                  ))}
                </Box>
                {result.notes && (
                  <Alert severity="info" sx={{ mt: 2 }} icon={false}>
                    <Typography variant="caption">{result.notes}</Typography>
                  </Alert>
                )}
              </>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
