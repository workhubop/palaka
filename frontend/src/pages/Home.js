import { Box, Typography, Button, Grid, Paper } from "@mui/material";
import { Link } from "react-router-dom";
import ScienceIcon from "@mui/icons-material/Science";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import FeedbackIcon from "@mui/icons-material/Feedback";

const features = [
  { icon: <ScienceIcon color="primary" fontSize="large" />, title: "Bidirectional Model", desc: "Run forward predictions from parameters, or inverse predictions from target outputs.", link: "/model", cta: "Open Model" },
  { icon: <CloudUploadIcon color="primary" fontSize="large" />, title: "Data Upload", desc: "Submit structured fermentation data files (CSV, XLSX, JSON) for analysis.", link: "/upload", cta: "Upload Data" },
  { icon: <FeedbackIcon color="primary" fontSize="large" />, title: "Feedback", desc: "Share observations, report issues, or request features to improve the platform.", link: "/feedback", cta: "Give Feedback" },
];

export default function Home() {
  return (
    <Box sx={{ maxWidth: 900, mx: "auto", py: 6, px: 2 }}>
      <Box sx={{ mb: 6 }}>
        <Typography variant="h3" fontWeight={800} mb={1}>Palaka Fermentation</Typography>
        <Typography variant="h6" color="text.secondary" fontWeight={400} mb={3}>
          AI-driven sake fermentation prediction platform
        </Typography>
        <Button component={Link} to="/model" variant="contained" size="large" disableElevation>
          Open Model — No Account Required
        </Button>
      </Box>
      <Grid container spacing={3}>
        {features.map((f) => (
          <Grid item xs={12} md={4} key={f.title}>
            <Paper sx={{ p: 3, height: "100%" }} elevation={1}>
              <Box mb={1}>{f.icon}</Box>
              <Typography variant="h6" fontWeight={700} mb={1}>{f.title}</Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>{f.desc}</Typography>
              <Button component={Link} to={f.link} variant="outlined" size="small">{f.cta}</Button>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
