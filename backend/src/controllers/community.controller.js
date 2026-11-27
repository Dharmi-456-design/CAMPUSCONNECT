const CommunityPost = require('../models/CommunityPost');
const Comment = require('../models/Comment');
const seedStarterCommunityData = async userId => {
  const count = await CommunityPost.countDocuments();
  if (count > 0) return;
  const starterPosts = [{
    title: 'How to calculate Time Complexity for Nested Loops with logarithmic increments?',
    content: 'In my ADA tutorial test, there was a loop where i multiplies by 2 each iteration while j increases by 1. How do we derive the exact Big-O master theorem equation for this?',
    category: 'Question',
    subject: 'Analysis & Design of Algorithms',
    helpType: 'community',
    tags: ['ADA', 'Algorithms', 'Big-O', 'ExamPrep'],
    upvoteCount: 18,
    commentCount: 2,
    status: 'solved',
    author: userId
  }, {
    title: 'Looking for 2 React Native + Node.js devs for SIH Hackathon 2026!',
    content: 'Hey everyone! We are building an AI-powered diagnostic app for rural healthcare workers for Smart India Hackathon. We already have ML models ready in Python and need fullstack mobile devs to integrate APIs and smooth UI.',
    category: 'Hackathon Squad',
    subject: 'Mobile & AI Dev',
    helpType: 'community',
    tags: ['Hackathon', 'ReactNative', 'AI', 'NodeJS'],
    upvoteCount: 24,
    commentCount: 1,
    status: 'open',
    author: userId
  }, {
    title: 'Noyes-Whitney equation for Dissolution Rate calculations in Pharmaceutics',
    content: 'Can someone explain how boundary layer thickness (h) affects dissolution rate in solid dosage form testing under sink conditions?',
    category: 'Question',
    subject: 'Physical Pharmaceutics',
    helpType: 'tutor',
    tags: ['Pharmaceutics', 'Formulation', 'Chemistry'],
    upvoteCount: 12,
    commentCount: 1,
    status: 'open',
    author: userId
  }, {
    title: 'Discussion: Will AI code assistants change engineering hiring in 2026?',
    content: 'What are professors and senior campus recruiters advising regarding LeetCode vs System Design and AI fundamentals for 2026 placements? Let us share perspectives.',
    category: 'Discussion',
    subject: 'Software Engineering',
    helpType: 'community',
    tags: ['Discussion', 'AI', 'Placements', 'Careers'],
    upvoteCount: 29,
    commentCount: 8,
    status: 'open',
    author: userId
  }, {
    title: 'Study group for DevOps & Cloud Native Architecture final exam',
    content: 'Meeting daily at Library Block C, 4 PM to solve previous year question papers on Kubernetes, Docker and CI/CD pipelines. All semester 6 students welcome!',
    category: 'Study Group',
    subject: 'Cloud Computing & DevOps',
    helpType: 'community',
    tags: ['StudyGroup', 'DevOps', 'Cloud', 'Exams'],
    upvoteCount: 16,
    commentCount: 4,
    status: 'open',
    author: userId
  }, {
    title: 'General: Central Campus Library & Labs extended timings till 10 PM',
    content: 'Official notice: Due to upcoming mid-sem & end-sem evaluations, SSIT central library reading halls and computing facilities will remain operational till 10:00 PM on weekdays.',
    category: 'General',
    subject: 'Campus Facility',
    helpType: 'community',
    tags: ['General', 'Notice', 'Library', 'CampusLife'],
    upvoteCount: 42,
    commentCount: 3,
    status: 'open',
    author: userId
  }];
  try {
    const created = await CommunityPost.insertMany(starterPosts);
    if (created && created[0]) {
      await Comment.create([{
        post: created[0]._id,
        author: userId,
        content: 'Since i doubles every iteration (i = i * 2), the outer loop runs log₂(N) times. The inner loop running N times gives total time complexity O(N log N)!',
        isSolution: true
      }, {
        post: created[0]._id,
        author: userId,
        content: 'Thanks! That matches Prof. Harsh Patel’s slide 14 derivation perfectly.',
        isSolution: false
      }]);
    }
  } catch (err) {}
};
const createPost = async (req, res) => {
  try {
    const {
      title,
      content,
      category,
      subject,
      helpType,
      tags,
      imageUrl
    } = req.body;
    const post = await CommunityPost.create({
      title: title.trim(),
      content: content.trim(),
      category: category || 'General',
      subject: subject ? subject.trim() : '',
      helpType: helpType || 'community',
      tags: Array.isArray(tags) ? tags : [],
      imageUrl: imageUrl || '',
      author: req.user._id
    });
    const populated = await CommunityPost.findById(post._id).populate('author', 'name email avatar role department branch');
    return res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: populated
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
};
const getPosts = async (req, res) => {
  try {
    if (req.user) {
      await seedStarterCommunityData(req.user._id);
    }
    const {
      search,
      category,
      subject,
      helpType,
      page = 1,
      limit = 10
    } = req.query;
    const filter = {};
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (subject && subject !== 'All Subjects') {
      filter.subject = {
        $regex: subject,
        $options: 'i'
      };
    }
    if (helpType) {
      filter.helpType = helpType;
    }
    if (search && search.trim()) {
      const s = search.trim();
      filter.$or = [{
        title: {
          $regex: s,
          $options: 'i'
        }
      }, {
        content: {
          $regex: s,
          $options: 'i'
        }
      }, {
        subject: {
          $regex: s,
          $options: 'i'
        }
      }, {
        tags: {
          $in: [new RegExp(s, 'i')]
        }
      }];
    }
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;
    const total = await CommunityPost.countDocuments(filter);
    const posts = await CommunityPost.find(filter).populate('author', 'name email avatar role department branch').sort({
      createdAt: -1
    }).skip(skip).limit(limitNum);
    return res.status(200).json({
      success: true,
      message: 'Community posts retrieved successfully',
      data: {
        posts,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum) || 1,
          hasMore: skip + posts.length < total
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
const getPostById = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id).populate('author', 'name email avatar role department branch');
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Community post not found'
      });
    }
    const comments = await Comment.find({
      post: post._id
    }).populate('author', 'name email avatar role department branch').sort({
      createdAt: 1
    });
    return res.status(200).json({
      success: true,
      message: 'Community post retrieved successfully',
      data: {
        post,
        comments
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
const updatePost = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Community post not found'
      });
    }
    const isAuthor = post.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this post'
      });
    }
    const updated = await CommunityPost.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('author', 'name email avatar role department branch');
    return res.status(200).json({
      success: true,
      message: 'Post updated successfully',
      data: updated
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
};
const deletePost = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Community post not found'
      });
    }
    const isAuthor = post.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this post'
      });
    }
    await Comment.deleteMany({
      post: post._id
    });
    await CommunityPost.findByIdAndDelete(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Post and associated comments deleted successfully',
      data: null
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
};
const addComment = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Community post not found'
      });
    }
    const {
      content
    } = req.body;
    const comment = await Comment.create({
      post: post._id,
      author: req.user._id,
      content: content.trim()
    });
    await CommunityPost.findByIdAndUpdate(post._id, {
      $inc: {
        commentCount: 1
      }
    });
    const populated = await Comment.findById(comment._id).populate('author', 'name email avatar role department branch');
    return res.status(201).json({
      success: true,
      message: 'Comment posted successfully',
      data: populated
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
};
const getComments = async (req, res) => {
  try {
    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Community post not found'
      });
    }
    const comments = await Comment.find({
      post: post._id
    }).populate('author', 'name email avatar role department branch').sort({
      createdAt: 1
    });
    return res.status(200).json({
      success: true,
      message: 'Comments retrieved successfully',
      data: comments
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
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  addComment,
  getComments
};
