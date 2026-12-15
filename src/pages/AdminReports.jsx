
import { useEffect, useState } from "react";
import api from "../services/api";
import toast from "react-hot-toast";
import {
    FaFlag,
    FaEye,
    FaEyeSlash,
    FaSyncAlt,
    FaClock,
    FaUser,
    FaTimesCircle,
} from "react-icons/fa";

const AdminReports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    // Fetch all reports
    const fetchReports = async (showLoader = true) => {
        try {
            if (showLoader) {
                setLoading(true);
            }

            const res = await api.get("/reports");
            setReports(res.data.reports || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to load reports."
            );
        } finally {
            if (showLoader) {
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        const loadReports = async () => {
            try {
                const res = await api.get("/reports");
                setReports(res.data.reports || []);
            } catch (error) {
                toast.error(
                    error.response?.data?.message || "Failed to load reports."
                );
            } finally {
                setLoading(false);
            }
        };

        loadReports();
    }, []);

    // Hide reported idea
    const handleHide = async (reportId) => {
        try {
            setProcessingId(reportId);

            const res = await api.put(`/reports/${reportId}/hide`);

            toast.success(
                res.data.message || "Idea hidden successfully."
            );

            await fetchReports(false);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to hide idea."
            );
        } finally {
            setProcessingId(null);
        }
    };

    // Restore hidden idea
    const handleRestore = async (reportId) => {
        try {
            setProcessingId(reportId);

            const res = await api.put(`/reports/${reportId}/restore`);

            toast.success(
                res.data.message || "Idea restored successfully."
            );

            await fetchReports(false);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to restore idea."
            );
        } finally {
            setProcessingId(null);
        }
    };

    // Dismiss report
    const handleDismiss = async (reportId) => {
        try {
            setProcessingId(reportId);

            const res = await api.put(`/reports/${reportId}/dismiss`);

            toast.success(
                res.data.message || "Report dismissed successfully."
            );

            await fetchReports(false);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to dismiss report."
            );
        } finally {
            setProcessingId(null);
        }
    };

    // Report reason badge colors
    const getReasonColor = (reason) => {
        switch (reason) {
            case "Spam":
                return "bg-orange-100 text-orange-700";

            case "Inappropriate Content":
                return "bg-red-100 text-red-700";

            case "Harassment":
                return "bg-purple-100 text-purple-700";

            case "False Information":
                return "bg-yellow-100 text-yellow-700";

            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    // Loading screen
    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-[#1A3D63] border-t-transparent rounded-full animate-spin mx-auto" />

                    <p className="mt-3 text-gray-500 text-sm">
                        Loading reports...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8">

            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

                <div className="flex items-center gap-3">

                    <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center">
                        <FaFlag className="text-red-500 text-xl" />
                    </div>

                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-[#1A3D63]">
                            Reports Management
                        </h1>

                        <p className="text-sm text-gray-500 mt-1">
                            Review and manage reported ideas.
                        </p>
                    </div>

                </div>

                <button
                    onClick={() => fetchReports()}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-[#1A3D63] hover:bg-gray-50 transition"
                >
                    <FaSyncAlt />
                    Refresh
                </button>

            </div>

            {/* Report Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">

                {/* Total Reports */}
                <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Total Reports
                    </p>

                    <h2 className="text-3xl font-bold text-[#1A3D63] mt-2">
                        {reports.length}
                    </h2>
                </div>

                {/* Pending Reports */}
                <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Pending Reports
                    </p>

                    <h2 className="text-3xl font-bold text-orange-500 mt-2">
                        {reports.filter((r) => r.status === "pending").length}
                    </h2>
                </div>

                {/* Reviewed Reports */}
                <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Reviewed Reports
                    </p>

                    <h2 className="text-3xl font-bold text-green-600 mt-2">
                        {reports.filter((r) => r.status === "reviewed").length}
                    </h2>
                </div>

                {/* Dismissed Reports */}
                <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Dismissed Reports
                    </p>

                    <h2 className="text-3xl font-bold text-gray-500 mt-2">
                        {reports.filter((r) => r.status === "dismissed").length}
                    </h2>
                </div>

            </div>

            {/* Reports List */}
            {reports.length === 0 ? (

                <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">

                    <FaFlag className="text-4xl text-gray-300 mx-auto mb-4" />

                    <h2 className="text-lg font-semibold text-[#1A3D63]">
                        No reports found
                    </h2>

                    <p className="text-sm text-gray-500 mt-2">
                        There are currently no submitted reports.
                    </p>

                </div>

            ) : (

                <div className="space-y-5">

                    {reports.map((report) => {

                        const idea = report.idea;
                        const isHidden = idea?.isHidden;

                        return (
                            <div
                                key={report._id}
                                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6"
                            >

                                {/* Report Header */}
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">

                                    <div className="flex items-center gap-2 flex-wrap">

                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getReasonColor(report.reason)}`}>
                                            {report.reason}
                                        </span>

                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                report.status === "pending"
                                                    ? "bg-orange-100 text-orange-700"
                                                    : report.status === "reviewed"
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-gray-100 text-gray-600"
                                            }`}
                                        >
                                            {report.status}
                                        </span>

                                        {isHidden && (
                                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                                                Hidden
                                            </span>
                                        )}

                                    </div>

                                    <p className="text-xs text-gray-400 flex items-center gap-1">
                                        <FaClock />
                                        {new Date(report.createdAt).toLocaleString()}
                                    </p>

                                </div>

                                {/* Report Details */}
                                <div className="mt-5">

                                    <h3 className="text-lg font-bold text-[#1A3D63]">
                                        {idea?.title || "Idea unavailable"}
                                    </h3>

                                    <p className="text-sm text-gray-500 mt-2">
                                        {idea?.description || "No description available."}
                                    </p>

                                </div>

                                {/* Idea Information */}
                                <div className="grid sm:grid-cols-2 gap-3 mt-5">

                                    <div className="bg-[#F7FAFC] rounded-xl p-3">
                                        <p className="text-xs text-gray-400 mb-1">
                                            Reported By
                                        </p>

                                        <p className="text-sm font-medium text-[#1A3D63] flex items-center gap-2">
                                            <FaUser />
                                            {report.reporter?.name || "Unknown user"}
                                        </p>
                                    </div>

                                    <div className="bg-[#F7FAFC] rounded-xl p-3">
                                        <p className="text-xs text-gray-400 mb-1">
                                            Idea Category
                                        </p>

                                        <p className="text-sm font-medium text-[#1A3D63]">
                                            {idea?.category || "N/A"}
                                        </p>
                                    </div>

                                </div>

                                {/* Additional Details */}
                                {report.details && (
                                    <div className="mt-4 bg-red-50/70 rounded-xl p-4">

                                        <p className="text-xs font-semibold text-red-600 mb-1">
                                            Additional Report Details
                                        </p>

                                        <p className="text-sm text-gray-700">
                                            {report.details}
                                        </p>

                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex flex-wrap justify-end gap-3 mt-5 pt-4 border-t border-gray-100">

                                    {/* Dismiss Button */}
                                    {report.status === "pending" && (
                                        <button
                                            onClick={() => handleDismiss(report._id)}
                                            disabled={processingId === report._id}
                                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-600 text-white text-sm hover:bg-gray-700 disabled:opacity-50 transition"
                                        >
                                            <FaTimesCircle />

                                            {processingId === report._id
                                                ? "Processing..."
                                                : "Dismiss Report"}
                                        </button>
                                    )}

                                    {/* Hide / Restore Button */}
                                    {isHidden ? (

                                        <button
                                            onClick={() => handleRestore(report._id)}
                                            disabled={processingId === report._id}
                                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 text-white text-sm hover:bg-green-700 disabled:opacity-50 transition"
                                        >
                                            <FaEye />

                                            {processingId === report._id
                                                ? "Processing..."
                                                : "Restore Idea"}
                                        </button>

                                    ) : (

                                        <button
                                            onClick={() => handleHide(report._id)}
                                            disabled={processingId === report._id || !idea}
                                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500 text-white text-sm hover:bg-red-600 disabled:opacity-50 transition"
                                        >
                                            <FaEyeSlash />

                                            {processingId === report._id
                                                ? "Processing..."
                                                : "Hide Idea"}
                                        </button>

                                    )}

                                </div>

                            </div>
                        );
                    })}

                </div>

            )}

        </div>
    );
};

export default AdminReports;
