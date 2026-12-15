
import { useState } from "react";
import api from "../services/api";
import toast from "react-hot-toast";

import {
    BiLike,
    BiSolidLike,
    BiDislike,
    BiSolidDislike,
} from "react-icons/bi";

import {
    FaEdit,
    FaExclamationTriangle,
    FaLightbulb,
    FaTrash,
    FaHeart,
    FaChartLine,
    FaChevronDown,
    FaChevronUp,
} from "react-icons/fa";

import { IoMdHeartEmpty } from "react-icons/io";
import { MdOutlineInsertComment } from "react-icons/md";
import { IoSend, IoFlagOutline, IoClose } from "react-icons/io5";

// Get MongoDB ID whether populated or just an ObjectId string
const getId = (item) => String(item?._id ?? item ?? "");

// Check whether an array contains the current user's ID
const hasUser = (array, userId) => {
    if (!userId || !Array.isArray(array)) return false;
    return array.some((item) => getId(item) === String(userId));
};

const IdeaCard = ({
    idea,
    showActions = false,
    onDelete,
    onEdit,
    openComments = false,
}) => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const userId = user?.id || user?._id || null;

    const isOwner = userId === getId(idea.userId);

    // Market validation score
    const validationScore = Math.min(
        100,
        Math.max(0, Number(idea.validationScore) || 0)
    );

    // Engagement states
    const [likedBy, setLikedBy] = useState(idea.likedBy || []);
    const [dislikedBy, setDislikedBy] = useState(idea.dislikedBy || []);
    const [savedBy, setSavedBy] = useState(idea.savedBy || []);

    const liked = hasUser(likedBy, userId);
    const disliked = hasUser(dislikedBy, userId);
    const saved = hasUser(savedBy, userId);

    // Comment states
    const [showComments, setShowComments] = useState(openComments);
    const [comment, setComment] = useState("");
    const [comments, setComments] = useState(idea.comments || []);

    // Market validation state
    const [showValidation, setShowValidation] = useState(false);

    // Report states
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportReason, setReportReason] = useState("Spam");
    const [reportDetails, setReportDetails] = useState("");
    const [reporting, setReporting] = useState(false);

    // LIKE IDEA
    const handleLike = async () => {
        try {
            if (!userId) {
                toast.error("Please login to like an idea.");
                return;
            }

            const res = await api.put(`/ideas/${idea._id}/like`);

            setLikedBy(res.data.idea.likedBy || []);
            setDislikedBy(res.data.idea.dislikedBy || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to like idea."
            );
        }
    };

    // DISLIKE IDEA
    const handleDislike = async () => {
        try {
            if (!userId) {
                toast.error("Please login to dislike an idea.");
                return;
            }

            const res = await api.put(`/ideas/${idea._id}/dislike`);

            setLikedBy(res.data.idea.likedBy || []);
            setDislikedBy(res.data.idea.dislikedBy || []);
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to dislike idea."
            );
        }
    };

    // SAVE / UNSAVE IDEA
    const handleSave = async () => {
        try {
            if (!userId) {
                toast.error("Please login to save an idea.");
                return;
            }

            const res = await api.put(`/ideas/${idea._id}/save`);

            if (res.data.saved) {
                setSavedBy((prev) => {
                    if (hasUser(prev, userId)) return prev;
                    return [...prev, userId];
                });
            } else {
                setSavedBy((prev) =>
                    prev.filter((item) => getId(item) !== String(userId))
                );
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to save idea."
            );
        }
    };

    // ADD COMMENT
    const handleComment = async () => {
        if (!comment.trim()) return;

        try {
            if (!userId) {
                toast.error("Please login to comment.");
                return;
            }

            const res = await api.post(`/ideas/${idea._id}/comment`, {
                text: comment.trim(),
            });

            setComments(
                res.data.comments || res.data.idea?.comments || []
            );

            setComment("");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to add comment."
            );
        }
    };

    const handleCommentKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleComment();
        }
    };

    // REPORT IDEA
    const handleReport = async (e) => {
        e.preventDefault();

        try {
            setReporting(true);

            const res = await api.post("/reports", {
                ideaId: idea._id,
                reason: reportReason,
                details: reportDetails,
            });

            toast.success(
                res.data.message || "Report submitted successfully."
            );

            setShowReportModal(false);
            setReportReason("Spam");
            setReportDetails("");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to submit report."
            );
        } finally {
            setReporting(false);
        }
    };

    return (
        <div className="w-full min-w-0 mb-4 sm:mb-6 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow duration-300 hover:shadow-lg sm:p-6 lg:p-8">

            {/* Header */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#1A3D63] to-[#4A7FA7] text-sm font-semibold text-white shadow-sm sm:h-11 sm:w-11 sm:text-base">
                        {idea.createdBy?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold text-[#1A3D63]">
                            {idea.createdBy || "User"}
                        </h2>

                        <p className="truncate text-xs text-gray-400">
                            {new Date(idea.createdAt).toLocaleString(undefined, {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                            })}
                        </p>
                    </div>
                </div>

                <span className="max-w-[40%] shrink-0 truncate rounded-full bg-[#EAF3FB] px-2.5 py-1 text-[10px] font-medium tracking-wide text-[#1A3D63] sm:px-3 sm:text-xs">
                    {idea.category}
                </span>
            </div>

            {/* Title */}
            <h1 className="mt-4 break-words text-lg font-bold leading-snug text-[#0F2A47] sm:mt-5 sm:text-xl lg:text-2xl">
                {idea.title}
            </h1>

            {/* Description */}
            <p className="mt-3 break-words text-sm leading-relaxed text-gray-600 sm:text-[15px]">
                {idea.description}
            </p>

            {/* Problem / Solution */}
            <div className="mt-5 grid gap-3 sm:mt-6 sm:gap-4">

                {/* Problem */}
                <div className="group rounded-2xl border border-[#D8EAF6] bg-[#F7FBFE] p-4 transition-all duration-300 hover:border-[#B9D9EE] hover:shadow-md hover:shadow-[#4A7FA7]/10 sm:p-5">
                    <div className="mb-3 flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DDEEF9] sm:h-10 sm:w-10">
                            <FaExclamationTriangle className="text-[#4A7FA7]" />
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold text-[#1A3D63]">
                                Problem
                            </h3>
                            <p className="text-xs text-gray-400">
                                Challenge to solve
                            </p>
                        </div>
                    </div>

                    <p className="break-words text-sm leading-relaxed text-gray-700">
                        {idea.problem}
                    </p>
                </div>

                {/* Solution */}
                <div className="group rounded-2xl border border-[#D8EAF6] bg-[#F7FBFE] p-4 transition-all duration-300 hover:border-[#B9D9EE] hover:shadow-md hover:shadow-[#4A7FA7]/10 sm:p-5">
                    <div className="mb-3 flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#DDEEF9] sm:h-10 sm:w-10">
                            <FaLightbulb className="text-[#4A7FA7]" />
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold text-[#1A3D63]">
                                Solution
                            </h3>
                            <p className="text-xs text-gray-400">
                                Proposed approach
                            </p>
                        </div>
                    </div>

                    <p className="break-words text-sm leading-relaxed text-gray-700">
                        {idea.solution}
                    </p>
                </div>
            </div>

            {/* Market Validation Score */}
            <div className="mt-5">
                <button
                    onClick={() => setShowValidation((prev) => !prev)}
                    className="flex items-center gap-2 text-sm font-semibold text-[#1A3D63] transition hover:text-[#4A7FA7]"
                >
                    <FaChartLine size={15} />

                    <span>
                        {showValidation
                            ? "Hide Market Validation"
                            : "View Market Validation"}
                    </span>

                    {showValidation
                        ? <FaChevronUp size={12} />
                        : <FaChevronDown size={12} />}
                </button>

                {showValidation && (
                    <div className="mt-4 overflow-hidden rounded-2xl border border-[#D8EAF6] bg-gradient-to-br from-[#F6FAFD] to-[#EAF4FB] p-5">

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

                            {/* Circular Score */}
                            <div className="flex justify-center sm:justify-start">
                                <div
                                    className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full shadow-sm"
                                    style={{
                                        background: `conic-gradient(#1A3D63 ${validationScore * 3.6}deg, #D8EAF6 0deg)`,
                                    }}
                                >
                                    <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full bg-white">
                                        <span className="text-2xl font-bold text-[#1A3D63]">
                                            {validationScore}
                                        </span>
                                        <span className="text-[10px] font-medium text-gray-500">
                                            OUT OF 100
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Score Information */}
                            <div className="flex-1 text-center sm:text-left">
                                <h3 className="text-lg font-bold text-[#0A1931]">
                                    Market Validation Score
                                </h3>

                                <p className="mt-1 text-sm leading-relaxed text-gray-600">
                                   Shows the idea's potential through community feedback and market interest.
                                </p>

                                {/* Progress Bar */}
                                <div className="mt-4">
                                    <div className="mb-2 flex justify-between text-xs font-medium text-gray-600">
                                        <span>Validation Progress</span>
                                        <span>{validationScore}%</span>
                                    </div>

                                    <div className="h-2.5 overflow-hidden rounded-full bg-[#D8EAF6]">
                                        <div
                                            className="h-full rounded-full bg-[#1A3D63] transition-all duration-500"
                                            style={{
                                                width: `${validationScore}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Methodology Note */}
                        <div className="mt-5 flex items-start gap-2 border-t border-[#D8EAF6] pt-4">
                            <FaChartLine
                                className="mt-0.5 shrink-0 text-[#4A7FA7]"
                                size={14}
                            />

                            <p className="text-xs leading-relaxed text-gray-500">
                                Calculated using unique commenter diversity,
                                comment depth, sentiment analysis, and optional
                                external market signals. 
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="mt-5 border-t border-gray-100 pt-4 sm:mt-6">

                {/* Report Button */}
                {!isOwner && (
                    <div className="mb-3 flex justify-end">
                        <button
                            onClick={() => setShowReportModal(true)}
                            className="flex items-center gap-2 text-sm text-gray-500 transition hover:text-red-500"
                        >
                            <IoFlagOutline />
                            Report Idea
                        </button>
                    </div>
                )}

                {showActions ? (
                    /* My Ideas Page */
                    <div className="flex flex-col justify-end gap-2 sm:flex-row sm:gap-3">
                        <button
                            onClick={() => onEdit(idea)}
                            className="flex items-center justify-center gap-2 rounded-xl px-5 py-2 text-sm font-medium text-[#1A3D63] transition-colors hover:bg-[#264F7E] hover:text-white"
                        >
                            <FaEdit size={14} />
                            Edit
                        </button>

                        <button
                            onClick={() => onDelete(idea._id)}
                            className="flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-50"
                        >
                            <FaTrash size={13} />
                            Delete
                        </button>
                    </div>
                ) : (
                    /* Homepage */
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                        {/* Like / Dislike */}
                        <div className="flex w-full items-center justify-between p-1 sm:w-auto sm:justify-start">

                            <button
                                onClick={handleLike}
                                className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-all duration-200 sm:px-3.5 ${
                                    liked
                                        ? "bg-white font-medium text-[#1A3D63]"
                                        : "text-gray-500 hover:text-[#1A3D63]"
                                }`}
                            >
                                {liked
                                    ? <BiSolidLike size={18} />
                                    : <BiLike size={18} />}
                                <span>{likedBy.length}</span>
                            </button>

                            <button
                                onClick={handleDislike}
                                className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-all duration-200 sm:px-3.5 ${
                                    disliked
                                        ? "bg-white font-medium text-gray-800"
                                        : "text-gray-500 hover:text-gray-800"
                                }`}
                            >
                                {disliked
                                    ? <BiSolidDislike size={18} />
                                    : <BiDislike size={18} />}
                                <span>{dislikedBy.length}</span>
                            </button>
                        </div>

                        {/* Comment / Save */}
                        <div className="flex w-full items-center justify-between gap-1 sm:w-auto sm:justify-end">

                            <button
                                onClick={() => setShowComments((prev) => !prev)}
                                className={`flex items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm transition-all duration-200 sm:px-3.5 ${
                                    showComments
                                        ? "bg-[#EAF3FB] font-medium text-[#1A3D63]"
                                        : "text-gray-500 hover:bg-gray-100"
                                }`}
                            >
                                <MdOutlineInsertComment size={19} />
                                <span>
                                    {comments.length > 0
                                        ? comments.length
                                        : "Comment"}
                                </span>
                            </button>

                            <button
                                onClick={handleSave}
                                className={`flex items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm transition-all duration-200 sm:px-3.5 ${
                                    saved
                                        ? "bg-[#FCE8EA] font-medium text-[#E0263A]"
                                        : "text-gray-500 hover:bg-gray-100"
                                }`}
                            >
                                {saved
                                    ? <FaHeart size={16} />
                                    : <IoMdHeartEmpty size={19} />}
                                <span>{saved ? "Saved" : "Save"}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Comments */}
            {showComments && (
                <div className="mt-5 border-t border-gray-100 pt-5">

                    {/* Comment Input */}
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            onKeyDown={handleCommentKeyDown}
                            placeholder="Write a comment..."
                            className="min-w-0 flex-1 rounded-full border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-[#4A7FA7] focus:ring-2 focus:ring-[#EAF3FB]"
                        />

                        <button
                            onClick={handleComment}
                            disabled={comment.trim() === ""}
                            aria-label="Send comment"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1A3D63] text-white transition-colors hover:bg-[#264F7E] disabled:opacity-40 disabled:hover:bg-[#1A3D63]"
                        >
                            <IoSend size={16} />
                        </button>
                    </div>

                    {/* Comments List */}
                    <div className="mt-4 space-y-2.5">
                        {comments.map((c, index) => {
                            const commentUser =
                                typeof c.user === "object"
                                    ? c.user?.name || "User"
                                    : "User";

                            return (
                                <div
                                    key={c._id || index}
                                    className="flex gap-3 rounded-2xl bg-[#F7F9FB] p-3 sm:p-3.5"
                                >
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4A7FA7] text-xs font-semibold text-white">
                                        {commentUser.charAt(0).toUpperCase()}
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="text-sm font-semibold text-[#1A3D63]">
                                            {commentUser}
                                        </h3>

                                        <p className="mt-0.5 break-words text-sm text-gray-600">
                                            {c.text}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Report Idea Modal */}
            {showReportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

                        {/* Modal Header */}
                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-[#1A3D63]">
                                Report this idea
                            </h2>

                            <button
                                onClick={() => setShowReportModal(false)}
                                disabled={reporting}
                                className="text-xl text-gray-500 hover:text-red-500"
                            >
                                <IoClose />
                            </button>
                        </div>

                        <form onSubmit={handleReport}>

                            {/* Report Reason */}
                            <label className="mb-2 block text-sm font-medium">
                                Reason
                            </label>

                            <select
                                value={reportReason}
                                onChange={(e) => setReportReason(e.target.value)}
                                className="mb-4 w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-[#4A7FA7]"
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

                            {/* Additional Details */}
                            <label className="mb-2 block text-sm font-medium">
                                Additional details (optional)
                            </label>

                            <textarea
                                value={reportDetails}
                                onChange={(e) => setReportDetails(e.target.value)}
                                maxLength={500}
                                rows={4}
                                placeholder="Explain why you are reporting this idea..."
                                className="mb-4 w-full resize-none rounded-xl border border-gray-200 p-3 outline-none focus:border-[#4A7FA7]"
                            />

                            {/* Modal Buttons */}
                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    disabled={reporting}
                                    onClick={() => setShowReportModal(false)}
                                    className="rounded-xl border border-gray-200 px-4 py-2 text-gray-600 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={reporting}
                                    className="rounded-xl bg-red-500 px-5 py-2 text-white transition-colors hover:bg-red-600 disabled:opacity-50"
                                >
                                    {reporting
                                        ? "Submitting..."
                                        : "Submit Report"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default IdeaCard;
