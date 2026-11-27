const Report = require('../models/Report');
const User = require('../models/User');
const Note = require('../models/Note');
const Doubt = require('../models/Doubt');
const MarketplaceListing = require('../models/MarketplaceListing');
const getAdminReports = async (req, res) => {
  try {
    const {
      status = 'pending',
      page = 1,
      limit = 10
    } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const reports = await Report.find({
      status
    }).populate('reporter', 'name email college branch').sort({
      createdAt: -1
    }).skip(skip).limit(Number(limit));
    const total = await Report.countDocuments({
      status
    });
    return res.status(200).json({
      success: true,
      message: 'Admin reports queue retrieved',
      data: {
        reports,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit)
        }
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
};
const updateReportStatus = async (req, res) => {
  try {
    const {
      status
    } = req.body;
    const report = await Report.findByIdAndUpdate(req.params.id, {
      status
    }, {
      new: true
    });
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }
    return res.status(200).json({
      success: true,
      message: `Report status updated to ${status}`,
      data: {
        report
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
};
const getAdminAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalNotes = await Note.countDocuments();
    const totalDoubts = await Doubt.countDocuments();
    const totalListings = await MarketplaceListing.countDocuments();
    const pendingReportsCount = await Report.countDocuments({
      status: 'pending'
    });
    const topDownloadedNotes = await Note.aggregate([{
      $match: {
        approvalStatus: 'approved'
      }
    }, {
      $sort: {
        downloadCount: -1
      }
    }, {
      $limit: 5
    }, {
      $project: {
        title: 1,
        subject: 1,
        downloadCount: 1,
        avgRating: 1
      }
    }]);
    const popularSubjects = await Note.aggregate([{
      $group: {
        _id: '$subject',
        noteCount: {
          $sum: 1
        },
        totalDownloads: {
          $sum: '$downloadCount'
        }
      }
    }, {
      $sort: {
        noteCount: -1
      }
    }, {
      $limit: 5
    }]);
    const marketplaceStats = await MarketplaceListing.aggregate([{
      $group: {
        _id: '$status',
        count: {
          $sum: 1
        }
      }
    }]);
    return res.status(200).json({
      success: true,
      message: 'Real-time MongoDB analytics generated',
      data: {
        counts: {
          totalUsers,
          totalNotes,
          totalDoubts,
          totalListings,
          pendingReports: pendingReportsCount
        },
        topDownloadedNotes,
        popularSubjects,
        marketplaceStats
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
};
module.exports = {
  getAdminReports,
  updateReportStatus,
  getAdminAnalytics
};
