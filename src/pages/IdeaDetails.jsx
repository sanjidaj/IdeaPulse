
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { toast } from "react-hot-toast";
import { IoMdArrowRoundBack } from "react-icons/io";
import { IoFlagOutline, IoClose } from "react-icons/io5";

import api from "../services/api";
import IdeaCard from "../components/IdeaCard";

const IdeaDetails = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    const [idea, setIdea] = useState(null);
    const [marketValidation, setMarketValidation] = useState(null);
    const [loading, setLoading] = useState(true);

    // Report modal states
    const [showReportModal, setShowReportModal] = useState(false);
    const [reason, setReason] = useState("Spam");
    const [details, setDetails] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const openComments = location.state?.openComments || false;

    const currentUser = JSON.parse(
        localStorage.getItem("user") || "null"
    );

    // Fetch idea details
    useEffect(() => {
        const fetchIdea = async () => {
            try {
                const res = await api.get(`/ideas/${id}`);

                setIdea({
    ...res.data.idea,
    marketValidation: res.data.marketValidation,
});
                setMarketValidation(res.data.marketValidation);
            } catch (error) {
                console.log(error);
            } finally {
                setLoading(false);
            }
        };

        fetchIdea();
    }, [id]);

    // Submit report
    const handleReportSubmit = async (e) => {
        e.preventDefault();

        if (!reason) {
            toast.error("Please select a report reason.");
            return;
        }

        try {
            setSubmitting(true);

            const res = await api.post("/reports", {
                ideaId: id,
                reason,
                details,
            });

            toast.success(
                res.data.message || "Report submitted successfully."
            );

            setShowReportModal(false);
            setReason("Spam");
            setDetails("");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to submit report."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
                <p className="text-gray-500">Loading idea...</p>
            </div>
        );
    }

    if (!idea) {
        return (
            <div className="min-h-screen bg-[#F5F7FA] flex flex-col items-center justify-center">
                <h2 className="text-xl font-semibold text-[#1A3D63]">
                    Idea not found
                </h2>

                <button
                    onClick={() => navigate("/homepage")}
                    className="mt-4 px-5 py-2 rounded-xl bg-[#1A3D63] text-white"
                >
                    Back to Home
                </button>
            </div>
        );
    }

    const isOwner =
        currentUser?.id === String(idea.userId?._id || idea.userId);

    return (
        <div className="min-h-screen bg-[#F5F7FA] mx-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-3xl mx-auto">

                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                    <button
                        onClick={() => navigate(-1)}
                        className="text-2xl font-semibold text-[#1A3D63] hover:text-[#4A7FA7]"
                    >
                        <IoMdArrowRoundBack />
                    </button>

                    {currentUser && !isOwner && (
                        <button
                            onClick={() => setShowReportModal(true)}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition"
                        >
                            <IoFlagOutline />
                            Report Idea
                        </button>
                    )}
                </div>

                {/* Idea Details */}
                <IdeaCard
                    idea={idea}
                    openComments={openComments}
                />

                {/* Market Validation Score */}
                {marketValidation && (
                    <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">

                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-[#1A3D63]">
                                    Market Validation Score
                                </h2>

                                <p className="text-xs text-gray-500 mt-1">
                                    Based on community feedback and market signals
                                </p>
                            </div>

                            <span className="text-3xl font-bold text-[#1A3D63]">
                                {marketValidation.score}/100
                            </span>
                        </div>

                        {/* Validation Factors */}
                        <div className="flex flex-wrap gap-2 mt-4">
                            {[
                                "Commenter Diversity",
                                "Comment Depth",
                                "Comment Sentiment",
                                "External Signals",
                            ].map((title) => (
                                <span
                                    key={title}
                                    className="text-xs px-3 py-1.5 rounded-full bg-[#F0F5FA] text-[#1A3D63] font-medium"
                                >
                                    {title}
                                </span>
                            ))}
                        </div>

                    </div>
                )}

            </div>

            {/* Report Modal */}
            {showReportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6">

                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-xl font-bold text-[#1A3D63]">
                                Report this idea
                            </h2>

                            <button
                                onClick={() => setShowReportModal(false)}
                                className="text-gray-500 hover:text-red-500 text-xl"
                                disabled={submitting}
                            >
                                <IoClose />
                            </button>
                        </div>

                        <form onSubmit={handleReportSubmit}>

                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Reason for reporting
                            </label>

                            <select
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="w-full border border-gray-300 rounded-xl p-3 mb-4 outline-none focus:ring-2 focus:ring-[#4A7FA7]"
                            >
                                <option value="Spam">Spam</option>
                                <option value="Inappropriate Content">
                                    Inappropriate Content
                                </option>
                                <option value="Harassment">
                                    Harassment
                                </option>
                                <option value="False Information">
                                    False Information
                                </option>
                                <option value="Other">Other</option>
                            </select>

                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Additional details (optional)
                            </label>

                            <textarea
                                value={details}
                                onChange={(e) => setDetails(e.target.value)}
                                placeholder="Explain why you are reporting this idea..."
                                maxLength={500}
                                rows={4}
                                className="w-full border border-gray-300 rounded-xl p-3 mb-2 resize-none outline-none focus:ring-2 focus:ring-[#4A7FA7]"
                            />

                            <p className="text-xs text-gray-400 text-right mb-5">
                                {details.length}/500 characters
                            </p>

                            <div className="flex justify-end gap-3">

                                <button
                                    type="button"
                                    onClick={() => setShowReportModal(false)}
                                    disabled={submitting}
                                    className="px-4 py-2 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-5 py-2 rounded-xl bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                                >
                                    {submitting ? "Submitting..." : "Submit Report"}
                                </button>

                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default IdeaDetails;
