import {
    AppBar,
    Toolbar,
    Typography,
    Box,
    IconButton,
    Avatar,
    InputBase,
    Badge,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";

function Topbar() {
    return (
        <AppBar
            position="sticky"
            elevation={0}
            sx={{
                backgroundColor: "#ffffff",
                color: "#0f172a",
                borderBottom: "1px solid #e2e8f0",
            }}
        >
            <Toolbar sx={{ justifyContent: "space-between" }}>
                <Typography
                    variant="h6"
                    sx={{ fontWeight: 600 }}
                >
                    MediCare Dashboard
                </Typography>

                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            backgroundColor: "#f1f5f9",
                            borderRadius: 2,
                            px: 2,
                            py: 0.5,
                        }}
                    >
                        <SearchIcon sx={{ color: "#64748b" }} />

                        <InputBase
                            placeholder="Search..."
                            sx={{ ml: 1, width: 150 }}
                        />
                    </Box>

                    <IconButton>
                        <Badge badgeContent={3} color="error">
                            <NotificationsNoneIcon />
                        </Badge>
                    </IconButton>

                    <Avatar sx={{ bgcolor: "#2563eb", width: 36, height: 36 }}>
                        A
                    </Avatar>
                </Box>
            </Toolbar>
        </AppBar>
    );
}

export default Topbar;