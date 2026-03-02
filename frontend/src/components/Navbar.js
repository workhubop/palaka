import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <AppBar position="static" color="default" elevation={1}>
      <Toolbar>
        <Typography
          variant="h6"
          component={Link}
          to="/"
          sx={{ flexGrow: 1, textDecoration: "none", color: "inherit", fontWeight: 700, letterSpacing: 1 }}
        >
          🍶 Palaka Fermentation
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button component={Link} to="/model" color="inherit">Model</Button>
          {user ? (
            <>
              <Button component={Link} to="/upload" color="inherit">Upload</Button>
              <Button component={Link} to="/feedback" color="inherit">Feedback</Button>
              <Button onClick={handleLogout} variant="outlined" size="small">Logout</Button>
            </>
          ) : (
            <>
              <Button component={Link} to="/feedback" color="inherit">Feedback</Button>
              <Button component={Link} to="/login" variant="outlined" size="small">Login</Button>
              <Button component={Link} to="/register" variant="contained" size="small" disableElevation>Register</Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
