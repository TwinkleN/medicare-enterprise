import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
} from "@mui/material";

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    confirmColor?: "primary" | "error" | "warning" | "success";
    loading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

/**
 * Generic confirmation dialog for destructive or important actions.
 * The parent component owns the action and its loading state.
 */
function ConfirmDialog({
    open,
    title,
    message,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    confirmColor = "primary",
    loading = false,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onCancel}
            maxWidth="xs"
            fullWidth
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-description"
        >
            <DialogTitle id="confirm-dialog-title">
                {title}
            </DialogTitle>

            <DialogContent>
                <Typography id="confirm-dialog-description">
                    {message}
                </Typography>
            </DialogContent>

            <DialogActions sx={{ p: 3 }}>
                <Button
                    onClick={onCancel}
                    color="inherit"
                    disabled={loading}
                >
                    {cancelLabel}
                </Button>

                <Button
                    variant="contained"
                    color={confirmColor}
                    onClick={onConfirm}
                    disabled={loading}
                >
                    {loading ? "Please wait..." : confirmLabel}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default ConfirmDialog;
