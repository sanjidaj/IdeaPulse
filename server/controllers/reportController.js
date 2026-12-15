/* eslint-disable no-unused-vars */
import Report from "../models/Report.js";
import Idea from "../models/idea.js";

export const createReport = async (req, res) => {
  try {
    const { ideaId, reason, details } = req.body;
    const reporterId = req.user.id;

    // Validate required fields
    if (!ideaId || !reason) {
      return res.status(400).json({
        success: false,
        message: "Idea ID and report reason are required.",
      });
    }

    // Validate reason
    const allowedReasons = [
      "Spam",
      "Inappropriate Content",
      "Harassment",
      "False Information",
      "Other",
    ];

    if (!allowedReasons.includes(reason)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report reason.",
      });
    }

    // Check whether the idea exists
    const idea = await Idea.findById(ideaId);

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: "Idea not found.",
      });
    }

    // Prevent users from reporting their own ideas
    if (String(idea.userId) === String(reporterId)) {
      return res.status(403).json({
        success: false,
        message: "You cannot report your own idea.",
      });
    }

    // Create report
    const report = await Report.create({
      reporter: reporterId,
      idea: ideaId,
      reason,
      details: details || "",
    });

    return res.status(201).json({
      success: true,
      message: "Report submitted successfully.",
      report,
    });
  } catch (error) {
    console.error("Create Report Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all reports (Admin only)
export const getAllReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate("reporter", "name email")
      .populate("idea", "title description userId isHidden")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      reports,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch reports.",
    });
  }
};

// Hide a reported idea (Admin only)
export const hideReportedIdea = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    const idea = await Idea.findById(report.idea);

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: "Reported idea not found.",
      });
    }

    idea.isHidden = true;
    await idea.save();

    report.status = "reviewed";
    await report.save();

    return res.status(200).json({
      success: true,
      message: "Idea hidden successfully.",
      idea,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to hide idea.",
    });
  }
};

// Restore a reported idea (Admin only)
export const restoreReportedIdea = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    const idea = await Idea.findById(report.idea);

    if (!idea) {
      return res.status(404).json({
        success: false,
        message: "Reported idea not found.",
      });
    }

    idea.isHidden = false;
    await idea.save();

    report.status = "reviewed";
    await report.save();

    return res.status(200).json({
      success: true,
      message: "Idea restored successfully.",
      idea,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to restore idea.",
    });
  }
};
// Dismiss a report
export const dismissReport = async (req, res) => {
    try {
        const { id } = req.params;

        const report = await Report.findById(id);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found.",
            });
        }

        report.status = "dismissed";
        await report.save();

        return res.status(200).json({
            success: true,
            message: "Report dismissed successfully.",
            report,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to dismiss report.",
        });
    }
};