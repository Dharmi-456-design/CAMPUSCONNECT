const Doubt = require('../models/Doubt');
const Answer = require('../models/Answer');
const {
  uploadToCloudinary
} = require('../middleware/upload.middleware');
const createDoubt = async (req, res) => {
  try {
    const {
      title,
      description,
      subject
    } = req.body;
    let imageUrl = '';
    if (req.file) {
      try {
        const result = await uploadToCloudinary(req.file.buffer, 'campusconnect/doubts');
        imageUrl = result.secure_url;
      } catch (err) {
        return res.status(500).json({
          success: false,
          message: 'Failed to upload image',
          errors: [err.message]
        });
      }
    }
    const doubt = await Doubt.create({
      title,
      description,
      subject,
      imageUrl,
      student: req.user._id
    });
    try {
      const {
        sendBroadcastPush
      } = require('../services/pushNotification.service');
      await sendBroadcastPush('❓ New Doubt Posted!', `${req.user.name} asked: "${title}" (${subject})`, {
        tab: 'doubts',
        doubtId: doubt._id.toString()
      });
    } catch (pushErr) {
      console.error('[Doubt Post Push] Failed:', pushErr.message);
    }
    return res.status(201).json({
      success: true,
      message: 'Doubt posted successfully',
      data: {
        doubt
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
const getDoubts = async (req, res) => {
  try {
    const {
      subject,
      status,
      search,
      page = 1,
      limit = 10
    } = req.query;
    const query = {};
    if (subject && subject !== 'All') {
      const escaped = subject.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.subject = new RegExp(escaped, 'i');
    }
    if (status) query.status = status;
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [{
        title: new RegExp(escaped, 'i')
      }, {
        description: new RegExp(escaped, 'i')
      }, {
        subject: new RegExp(escaped, 'i')
      }];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const doubts = await Doubt.find(query).populate('student', 'name college branch photoUrl').sort({
      createdAt: -1
    }).skip(skip).limit(Number(limit)).lean();
    const doubtIds = doubts.map(d => d._id);
    const answers = await Answer.find({
      doubt: {
        $in: doubtIds
      }
    }).populate('author', 'name college branch photoUrl').sort({
      isAccepted: -1,
      upvotes: -1,
      createdAt: 1
    }).lean();
    const doubtsWithAnswers = doubts.map(d => ({
      ...d,
      answers: answers.filter(a => a.doubt.toString() === d._id.toString())
    }));
    const total = await Doubt.countDocuments(query);
    return res.status(200).json({
      success: true,
      message: 'Doubts retrieved successfully',
      data: {
        doubts: doubtsWithAnswers,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit))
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
const getDoubtById = async (req, res) => {
  try {
    const doubt = await Doubt.findById(req.params.id).populate('student', 'name college branch photoUrl');
    if (!doubt) {
      return res.status(404).json({
        success: false,
        message: 'Doubt not found'
      });
    }
    const answers = await Answer.find({
      doubt: req.params.id
    }).populate('author', 'name college branch photoUrl').sort({
      isAccepted: -1,
      upvotes: -1,
      createdAt: 1
    });
    return res.status(200).json({
      success: true,
      message: 'Doubt details retrieved',
      data: {
        doubt,
        answers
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
const {
  sendNotification
} = require('../sockets/notification.socket');
const createAnswer = async (req, res) => {
  try {
    const doubt = await Doubt.findById(req.params.id);
    if (!doubt) {
      return res.status(404).json({
        success: false,
        message: 'Doubt not found'
      });
    }
    const answer = await Answer.create({
      doubt: req.params.id,
      author: req.user._id,
      text: req.body.text
    });
    const populatedAnswer = await Answer.findById(answer._id).populate('author', 'name college branch photoUrl');
    if (doubt.student.toString() !== req.user._id.toString()) {
      const io = req.app.get('io');
      await sendNotification(io, {
        userId: doubt.student,
        type: 'doubt_answer',
        message: `${req.user.name} answered your doubt "${doubt.title}"`,
        relatedId: doubt._id
      });
      try {
        const User = require('../models/User');
        const {
          sendExpoPush
        } = require('../services/pushNotification.service');
        const doubtOwner = await User.findById(doubt.student).select('expoPushToken').lean();
        if (doubtOwner?.expoPushToken) {
          await sendExpoPush(doubtOwner.expoPushToken, '💡 Your Doubt Got an Answer!', `${req.user.name} answered: "${doubt.title}"`, {
            tab: 'doubts',
            doubtId: doubt._id.toString()
          });
        }
      } catch (pushErr) {
        console.error('[Doubt Answer Push] Failed:', pushErr.message);
      }
    }
    return res.status(201).json({
      success: true,
      message: 'Answer posted successfully',
      data: {
        answer: populatedAnswer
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
const upvoteAnswer = async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id);
    if (!answer) {
      return res.status(404).json({
        success: false,
        message: 'Answer not found'
      });
    }
    const hasUpvoted = answer.upvotes.includes(req.user._id);
    if (hasUpvoted) {
      answer.upvotes.pull(req.user._id);
    } else {
      answer.upvotes.push(req.user._id);
    }
    await answer.save();
    return res.status(200).json({
      success: true,
      message: hasUpvoted ? 'Upvote removed' : 'Answer upvoted',
      data: {
        upvotesCount: answer.upvotes.length,
        hasUpvoted: !hasUpvoted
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
const acceptAnswer = async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id);
    if (!answer) {
      return res.status(404).json({
        success: false,
        message: 'Answer not found'
      });
    }
    const doubt = await Doubt.findById(answer.doubt);
    if (!doubt) {
      return res.status(404).json({
        success: false,
        message: 'Associated doubt not found'
      });
    }
    if (doubt.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the doubt author can mark an answer as accepted'
      });
    }
    await Answer.updateMany({
      doubt: doubt._id
    }, {
      isAccepted: false
    });
    answer.isAccepted = true;
    await answer.save();
    doubt.status = 'resolved';
    await doubt.save();
    return res.status(200).json({
      success: true,
      message: 'Answer marked as accepted',
      data: {
        answer,
        doubt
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
  createDoubt,
  getDoubts,
  getDoubtById,
  createAnswer,
  upvoteAnswer,
  acceptAnswer
};
