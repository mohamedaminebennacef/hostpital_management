import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export function AlertDialogComponent({ 
    open = false, 
    onOpenChange, 
    title = "Alerte", 
    description = "", 
    actionText = "OK",
    cancelText = null,
    onAction,
    onCancel,
    isError = false,
    isSuccess = false
}) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className={isError ? "border-red-200 bg-red-50" : isSuccess ? "border-emerald-200 bg-emerald-50" : ""}>
                <AlertDialogHeader>
                    <AlertDialogTitle className={isError ? "text-red-700" : isSuccess ? "text-emerald-700" : ""}>
                        {title}
                    </AlertDialogTitle>
                    {description && (
                        <AlertDialogDescription className={isError ? "text-red-600" : isSuccess ? "text-emerald-600" : ""}>
                            {description}
                        </AlertDialogDescription>
                    )}
                </AlertDialogHeader>
                <AlertDialogFooter>
                    {cancelText && (
                        <AlertDialogCancel onClick={onCancel}>
                            {cancelText}
                        </AlertDialogCancel>
                    )}
                    <AlertDialogAction 
                        onClick={onAction}
                        className={isError ? "bg-red-600 hover:bg-red-700 text-white" : isSuccess ? "bg-emerald-600 hover:bg-emerald-700 text-white" : ""}
                    >
                        {actionText}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
