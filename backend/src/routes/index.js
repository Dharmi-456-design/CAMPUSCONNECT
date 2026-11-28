const express = require('express');
const router = express.Router();

const validate = require('../middleware/validate.middleware');
const { protect, optionalAuth, authorize } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');
const { registerSchema, loginSchema, createPostSchema, updatePostSchema, createCommentSchema, createDoubtSchema, createAnswerSchema, createEventSchema, updateEventSchema, createLostFoundSchema, updateLostFoundSchema, createListingSchema, updateListingStatusSchema, createNoteSchema, updateNoteSchema, rateNoteSchema, createNoticeSchema, updateNoticeSchema, createReportSchema, blockUserSchema, createSubjectSchema, updateSubjectSchema, createTeamPostSchema, teamRequestStatusSchema, updateProfileSchema, changePasswordSchema } = require('../validators');

const adminRouter = express.Router();
const {
  getAdminReports,
  updateReportStatus,
  getAdminAnalytics
} = require('../controllers/admin.controller');

const adminOnly = require('../middleware/adminOnly.middleware');

adminRouter.use(protect, adminOnly);

adminRouter.get('/reports', getAdminReports);
adminRouter.patch('/reports/:id', updateReportStatus);
adminRouter.get('/analytics', getAdminAnalytics);
router.use('/admin', adminRouter);

const authRouter = express.Router();
const { register, login, googleAuth } = require('../controllers/auth.controller');
const { getMe } = require('../controllers/user.controller');

authRouter.post('/register', validate(registerSchema), register);
authRouter.post('/login', validate(loginSchema), login);
authRouter.post('/google', googleAuth);

authRouter.get('/me', protect, getMe);
router.use('/auth', authRouter);

const chatRouter = express.Router();
const {
  getConversations,
  createOrGetConversation,
  getMessages
} = require('../controllers/chat.controller');

chatRouter.use(protect);

chatRouter.route('/conversations')
  .get(getConversations)
  .post(createOrGetConversation);

chatRouter.get('/conversations/:id/messages', getMessages);
router.use('/chat', chatRouter);

const communityRouter = express.Router();
const {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  addComment,
  getComments,
} = require('../controllers/community.controller');

communityRouter.route('/posts')
  .post(protect, validate(createPostSchema), createPost)
  .get(optionalAuth, getPosts);

communityRouter.route('/posts/:id')
  .get(optionalAuth, getPostById)
  .put(protect, validate(updatePostSchema), updatePost)
  .delete(protect, deletePost);

communityRouter.route('/posts/:id/comments')
  .post(protect, validate(createCommentSchema), addComment)
  .get(optionalAuth, getComments);
router.use('/community', communityRouter);

const doubtRouter = express.Router();
const {
  createDoubt,
  getDoubts,
  getDoubtById,
  createAnswer,
  upvoteAnswer,
  acceptAnswer
} = require('../controllers/doubt.controller');

const optionalUpload = (req, res, next) => {
  if (req.is('multipart/form-data')) {
    return upload.single('image')(req, res, next);
  }
  next();
};

doubtRouter.route('/')
  .get(getDoubts)
  .post(protect, optionalUpload, validate(createDoubtSchema), createDoubt);

doubtRouter.get('/:id', getDoubtById);
doubtRouter.post('/:id/answers', protect, validate(createAnswerSchema), createAnswer);
doubtRouter.patch('/answers/:id/upvote', protect, upvoteAnswer);
doubtRouter.patch('/answers/:id/accept', protect, acceptAnswer);
router.use('/doubts', doubtRouter);

const eventsRouter = express.Router();
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User } = require('../models');
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  cancelEventRegistration,
  getMyRegistrations
} = require('../controllers/events.controller');

eventsRouter
  .route('/')
  .get(optionalAuth, getEvents)
  .post(protect, authorize('admin', 'faculty'), validate(createEventSchema), createEvent);

eventsRouter.get('/my-registrations', protect, getMyRegistrations);

eventsRouter
  .route('/:id/register')
  .post(protect, registerForEvent)
  .delete(protect, cancelEventRegistration);

eventsRouter
  .route('/:id')
  .get(optionalAuth, getEventById)
  .put(protect, authorize('admin', 'faculty'), validate(updateEventSchema), updateEvent)
  .delete(protect, authorize('admin', 'faculty'), deleteEvent);
router.use('/events', eventsRouter);

const lostFoundRouter = express.Router();
const {
  createLostFoundItem,
  getLostFoundItems,
  getLostFoundItemById,
  updateLostFoundItem,
  deleteLostFoundItem,
} = require('../controllers/lostFound.controller');

lostFoundRouter.route('/')
  .post(protect, validate(createLostFoundSchema), createLostFoundItem)
  .get(protect, getLostFoundItems);

lostFoundRouter.route('/:id')
  .get(protect, getLostFoundItemById)
  .put(protect, validate(updateLostFoundSchema), updateLostFoundItem)
  .delete(protect, deleteLostFoundItem);
router.use('/lost-found', lostFoundRouter);

const marketplaceRouter = express.Router();
const {
  createListing,
  getListings,
  getListingById,
  updateListingStatus,
  toggleFavoriteListing
} = require('../controllers/marketplace.controller');

marketplaceRouter.route('/')
  .get(getListings)
  .post(protect, upload.array('images', 5), validate(createListingSchema), createListing);

marketplaceRouter.get('/:id', getListingById);
marketplaceRouter.patch('/:id/status', protect, validate(updateListingStatusSchema), updateListingStatus);
marketplaceRouter.post('/:id/favorite', protect, toggleFavoriteListing);
router.use('/marketplace', marketplaceRouter);

const noteRouter = express.Router();
const {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  quickUploadNote,
  approveNote,
  toggleBookmark,
  rateNote
} = require('../controllers/note.controller');

noteRouter.use(protect);

noteRouter.route('/')
  .get(getNotes)
  .post(upload.single('file'), validate(createNoteSchema), createNote);

noteRouter.post('/quick-upload', quickUploadNote);

noteRouter.route('/:id')
  .get(getNoteById)
  .put(validate(updateNoteSchema), updateNote)
  .delete(deleteNote);

noteRouter.patch('/:id/approve', adminOnly, approveNote);
noteRouter.post('/:id/bookmark', toggleBookmark);
noteRouter.post('/:id/rate', validate(rateNoteSchema), rateNote);
router.use('/notes', noteRouter);

const noticeRouter = express.Router();
const {
  getNotices,
  getNoticeById,
  createNotice,
  updateNotice,
  deleteNotice
} = require('../controllers/notice.controller');

noticeRouter.route('/')
  .get(getNotices)
  .post(protect, authorize('admin', 'faculty'), validate(createNoticeSchema), createNotice);

noticeRouter.route('/:id')
  .get(getNoticeById)
  .put(protect, authorize('admin', 'faculty'), validate(updateNoticeSchema), updateNotice)
  .delete(protect, authorize('admin', 'faculty'), deleteNotice);
router.use('/notices', noticeRouter);

const notificationRouter = express.Router();
const {
  getNotifications,
  markAsRead,
  markAllAsRead
} = require('../controllers/notification.controller');

notificationRouter.use(protect);

notificationRouter.get('/', getNotifications);
notificationRouter.patch('/read-all', markAllAsRead);
notificationRouter.patch('/:id/read', markAsRead);
router.use('/notifications', notificationRouter);

const recommendationRouter = express.Router();

const {
  getRecommendationsForUser
} = require('../services/recommendation.service');
recommendationRouter.get('/', protect, async (req, res) => {
  try {
    const recommendations = await getRecommendationsForUser(req.user);
    return res.status(200).json({
      success: true,
      message: 'Recommendations retrieved successfully',
      data: recommendations
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
});
router.use('/recommendations', recommendationRouter);

const reportRouter = express.Router();
const { createReport, blockUser, unblockUser } = require('../controllers/report.controller');

reportRouter.post('/reports', protect, validate(createReportSchema), createReport);
reportRouter.post('/blocks', protect, validate(blockUserSchema), blockUser);
reportRouter.delete('/blocks/:userId', protect, unblockUser);
router.use('/reports', reportRouter);

const subjectRouter = express.Router();
const {
  createSubject,
  getSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject
} = require('../controllers/subject.controller');

subjectRouter.use(protect);

subjectRouter.route('/')
  .post(validate(createSubjectSchema), createSubject)
  .get(getSubjects);

subjectRouter.route('/:id')
  .get(getSubjectById)
  .put(validate(updateSubjectSchema), updateSubject)
  .delete(deleteSubject);
router.use('/subjects', subjectRouter);

const teamPostRouter = express.Router();
const {
  createTeamPost,
  getTeamPosts,
  getTeamPostById,
  createTeamRequest,
  respondToTeamRequest
} = require('../controllers/teamPost.controller');

teamPostRouter.route('/')
  .get(getTeamPosts)
  .post(protect, validate(createTeamPostSchema), createTeamPost);

teamPostRouter.get('/:id', getTeamPostById);
teamPostRouter.post('/:id/requests', protect, createTeamRequest);
teamPostRouter.patch('/requests/:id', protect, validate(teamRequestStatusSchema), respondToTeamRequest);
router.use('/team-posts', teamPostRouter);

const userRouter = express.Router();
const { updateProfile, changePassword, savePushToken } = require('../controllers/user.controller');

userRouter.get('/profile', protect, getMe);
userRouter.get('/me', protect, getMe);

userRouter.put('/profile', protect, upload.single('photo'), validate(updateProfileSchema), updateProfile);
userRouter.put('/me', protect, upload.single('photo'), validate(updateProfileSchema), updateProfile);

userRouter.put('/change-password', protect, validate(changePasswordSchema), changePassword);

userRouter.post('/push-token', protect, savePushToken);
router.use('/users', userRouter);

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CampusConnect API is running smoothly',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
