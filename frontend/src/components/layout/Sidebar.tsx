import {
    Box,
    Drawer,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
} from "@mui/material";

import {
    LayoutDashboard,
    Users,
    CalendarDays,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const drawerWidth = 250;

const menuItems = [
    {
        label: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        label: "Patients",
        path: "/patients",
        icon: Users,
    },
    {
        label: "Appointments",
        path: "/appointments",
        icon: CalendarDays,
    },
];

function Sidebar() {
    return (
        <Drawer
            variant="permanent"
            sx={{
                width: drawerWidth,
                flexShrink: 0,
                "& .MuiDrawer-paper": {
                    width: drawerWidth,
                    boxSizing: "border-box",
                    backgroundColor: "#134e4a",
                    color: "#ffffff",
                    borderRight: "none",
                },
            }}
        >
            <Toolbar sx={{ px: 3 }}>
                <Typography
                    variant="h6"
                    sx={{ fontWeight: 700 }}
                >
                    MediCare
                </Typography>
            </Toolbar>

            <Box sx={{ px: 2, mt: 2 }}>
                <Typography
                    variant="caption"
                    sx={{ color: "#94a3b8", px: 2 }}
                >
                    MAIN MENU
                </Typography>

                <List sx={{ mt: 1 }}>
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <ListItemButton
                                key={item.path}
                                component={NavLink}
                                to={item.path}
                                sx={{
                                    borderRadius: 2,
                                    mb: 0.5,
                                    color: "#cbd5e1",
                                    "&.active": {
                                        backgroundColor: "#0d9488",
                                        color: "#ffffff",
                                    },
                                    "&:hover": {
                                        backgroundColor: "#0f766e",
                                    },
                                    "&.active:hover": {
                                        backgroundColor: "#0f766e",
                                    },
                                }}
                            >
                                <ListItemIcon sx={{ color: "inherit", minWidth: 40 }}>
                                    <Icon size={20} />
                                </ListItemIcon>

                                <ListItemText primary={item.label} />
                            </ListItemButton>
                        );
                    })}
                </List>
            </Box>
        </Drawer>
    );
}

export default Sidebar;