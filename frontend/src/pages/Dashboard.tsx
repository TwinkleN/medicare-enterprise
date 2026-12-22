import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Avatar,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Paper,
} from "@mui/material";

import {
    Users,
    CalendarDays,
    Clock,
} from "lucide-react";
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { fetchPatients } from "../features/patients/patientSlice";




function Dashboard() {

    const dispatch = useAppDispatch();

    const { patients, loading, error, total } = useAppSelector(
        (state) => state.patients
    );
    const totalPatients = total;

    const activePatients = patients.filter(
        (patient) => patient.status === "Active"
    ).length;
    const dashboardStats = [
        {
            title: "Total Patients",
            value: totalPatients.toString(),
            change: "Registered patients",
            icon: Users,
            color: "#0d9488",
            bg: "#ccfbf1",
        },
        {
            title: "Today's Appointments",
            value: "86",
            change: "+8% this week",
            icon: CalendarDays,
            color: "#0284c7",
            bg: "#e0f2fe",
        },
        {
            title: "Active Patients",
            value: activePatients.toString(),
            change: "Currently active patients",
            icon: Users,
            color: "#7c3aed",
            bg: "#ede9fe",
        },
        {
            title: "Pending Appointments",
            value: "14",
            change: "Needs attention",
            icon: Clock,
            color: "#d97706",
            bg: "#fef3c7",
        },
    ];
    useEffect(() => {
        dispatch(fetchPatients({ page: 1, limit: 4 }));
    }, [dispatch]);
    return (
        <Box>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" sx={{ color: "#134e4a" }}>
                    Dashboard
                </Typography>

                <Typography color="text.secondary" sx={{ mt: 1 }}>
                    Welcome back! Here's what's happening at your healthcare facility.
                </Typography>
            </Box>

            <Grid container spacing={3}>
                {dashboardStats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <Grid key={stat.title} size={{ xs: 12, sm: 6, lg: 3 }}>
                            <Card
                                elevation={0}
                                sx={{
                                    border: "1px solid #e2e8f0",
                                    borderRadius: 3,
                                    height: "100%",
                                }}
                            >
                                <CardContent>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            mb: 3,
                                        }}
                                    >
                                        <Typography color="text.secondary" variant="body2">
                                            {stat.title}
                                        </Typography>

                                        <Avatar
                                            variant="rounded"
                                            sx={{
                                                bgcolor: stat.bg,
                                                color: stat.color,
                                                width: 44,
                                                height: 44,
                                            }}
                                        >
                                            <Icon size={22} />
                                        </Avatar>
                                    </Box>

                                    <Typography variant="h4" sx={{ color: "#134e4a" }}>
                                        {stat.value}
                                    </Typography>

                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ display: "block", mt: 1 }}
                                    >
                                        {stat.change}
                                    </Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    );
                })}
            </Grid>

            <Box sx={{ mt: 4 }}>
                <Card
                    elevation={0}
                    sx={{
                        border: "1px solid #e2e8f0",
                        borderRadius: 3,
                    }}
                >
                    <CardContent>
                        <Typography variant="h6" sx={{ color: "#134e4a", mb: 2 }}>
                            Recent Patients
                        </Typography>

                        <TableContainer component={Paper} elevation={0}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Patient Name</TableCell>
                                        <TableCell>Department</TableCell>
                                        <TableCell>Age</TableCell>
                                        <TableCell>Status</TableCell>
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {loading && (
                                        <TableRow>
                                            <TableCell colSpan={4}>Loading patients...</TableCell>
                                        </TableRow>
                                    )}

                                    {error && (
                                        <TableRow>
                                            <TableCell colSpan={4}>{error}</TableCell>
                                        </TableRow>
                                    )}
                                    {!loading && !error && patients.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4}>No patients found.</TableCell>
                                        </TableRow>
                                    )}
                                    {patients.map((patient) => (
                                        <TableRow key={patient.id} hover>
                                            <TableCell>{patient.name}</TableCell>
                                            <TableCell>{patient.department}</TableCell>
                                            <TableCell>{patient.age}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={patient.status}
                                                    color={patient.status === "Active" ? "success" : "default"}
                                                    size="small"
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </CardContent>
                </Card>
            </Box>
        </Box>
    );
}

export default Dashboard;