
import { useEffect, useState } from "react";
import api from "../services/api";
import toast from "react-hot-toast";
import {
    FaFlag,
    FaChartLine,
    FaClock,
} from "react-icons/fa";

const AdminDashboard = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const res = await api.get("/reports");
                setReports(res.data.reports || []);
            } catch (error) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to load dashboard."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const stats = [
        {
            title: "Total Reports",
            value: reports.length,
            icon: <FaFlag />,
            color: "text-blue-600",
            bg: "bg-blue-50",
        },
        {
            title: "Pending Reports",
            value: reports.filter((r) => r.status === "pending").length,
            icon: <FaClock />,
            color: "text-orange-600",
            bg: "bg-orange-50",
        },
        {
            title: "Reviewed Reports",
            value: reports.filter((r) => r.status === "reviewed").length,
            icon: <FaChartLine />,
            color: "text-green-600",
            bg: "bg-green-50",
        },
        {
            title: "Dismissed Reports",
            value: reports.filter((r) => r.status === "dismissed").length,
            icon: <FaFlag />,
            color: "text-gray-600",
            bg: "bg-gray-100",
        },
    ];

    return (
        <div className="min-h-screen bg-[#F6FAFD] px-4 py-8 sm:px-8">
            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <div className="mb-8">
                    <p className="text-sm font-semibold text-[#4A7FA7]">
                        IDEAPULSE ADMIN PANEL
                    </p>

                    <h1 className="text-3xl font-bold text-[#0A1931] mt-2">
                        Admin Dashboard
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Manage your platform and monitor reported content.
                    </p>
                </div>

                {/* Statistics */}
                <h2 className="text-xl font-bold text-[#1A3D63] mb-4">
                    Platform Overview
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
                    {stats.map((stat) => (
                        <div
                            key={stat.title}
                            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100"
                        >
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${stat.bg} ${stat.color}`}>
                                {stat.icon}
                            </div>

                            <p className="text-sm text-gray-500 mt-4">
                                {stat.title}
                            </p>

                            <h3 className="text-3xl font-bold text-[#0A1931] mt-1">
                                {loading ? "..." : stat.value}
                            </h3>
                        </div>
                    ))}
                </div>

                {/* Management */}
                <h2 className="text-xl font-bold text-[#1A3D63] mb-4">
                    Management
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <a
                        href="/admin/reports"
                        className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition group"
                    >
                        <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-500 flex items-center justify-center text-xl">
                                <FaFlag />
                            </div>

                            <span className="text-gray-400 group-hover:text-[#1A3D63] transition">
                                →
                            </span>
                        </div>

                        <h3 className="text-lg font-bold text-[#1A3D63] mt-5">
                            Reports Management
                        </h3>

                        <p className="text-sm text-gray-500 mt-2">
                            Review reports, dismiss complaints, hide and restore ideas.
                        </p>
                    </a>
                </div>

            </div>
        </div>
    );
};

export default AdminDashboard;
