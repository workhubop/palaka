import { useState, useEffect, useRef } from "react";
import {
  Box, Typography, Paper, Button, Alert, Table, TableBody,
  TableCell, TableHead, TableRow, Chip, LinearProgress
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import { uploadAPI } from "../api";

const ACCEPTED = ".csv,.xlsx,.xls,.json";

export default function Upload() {
  const [uploads, setUploads] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef();

  useEffect(() => {
    uploadAPI.getMyUploads().then((r) => setUploads(r.data)).catch(() => {});
  }, []);

  const handleFile = async (file) => {
    if (!file) return;
    setError(""); setSuccess("");
    setUploading(true);
    try {
      await uploadAPI.uploadFile(file);
      setSuccess(`"${file.name}" uploaded successfully.`);
      const r = await uploadAPI.getMyUploads();
      setUploads(r.data);
    } catch (e) {
      setError(e.response?.data?.detail || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <Box sx={{ maxWidth: 800, mx: "auto", py: 4, px: 2 }}>
      <Typography variant="h4" fontWeight={700} mb={0.5}>Data Upload</Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Upload structured fermentation data files. Accepted: CSV, XLSX, XLS, JSON (max 20MB).
      </Typography>

      <Paper
        sx={{
          p: 4, mb: 3, textAlign: "center", border: "2px dashed",
          borderColor: dragOver ? "primary.main" : "grey.300",
          bgcolor: dragOver ? "primary.50" : "grey.50",
          cursor: "pointer", transition: "all 0.2s"
        }}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current.click()}
        elevation={0}
      >
        <input ref={inputRef} type="file" accept={ACCEPTED} style={{ display: "none" }}
          onChange={(e) => handleFile(e.target.files[0])} />
        <UploadFileIcon sx={{ fontSize: 48, color: "grey.400", mb: 1 }} />
        <Typography variant="body1" fontWeight={500}>Drop file here or click to browse</Typography>
        <Typography variant="caption" color="text.secondary">CSV, XLSX, XLS, JSON up to 20MB</Typography>
        {uploading && <LinearProgress sx={{ mt: 2 }} />}
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Typography variant="h6" fontWeight={600} mb={1}>Your Uploads</Typography>
      {uploads.length === 0 ? (
        <Typography variant="body2" color="text.secondary">No files uploaded yet.</Typography>
      ) : (
        <Paper elevation={1}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Filename</TableCell>
                <TableCell>Uploaded At</TableCell>
                <TableCell>Type</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {uploads.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>{u.filename}</TableCell>
                  <TableCell>{new Date(u.uploaded_at).toLocaleString()}</TableCell>
                  <TableCell>
                    <Chip label={u.filename.split(".").pop().toUpperCase()} size="small" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}
    </Box>
  );
}
