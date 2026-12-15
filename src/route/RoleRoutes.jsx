
import { Navigate } from "react-router";

const getUser = () => {
    try {
        return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        return null;
    }
};

export const UserOnlyRoute = ({ children }) => {
    const user = getUser();

    if (user?.role === "admin") {
        return <Navigate to="/admin" replace />;
    }

    return children;
};

export const AdminOnlyRoute = ({ children }) => {
    const user = getUser();

    if (user?.role !== "admin") {
        return <Navigate to="/homepage" replace />;
    }

    return children;
};
