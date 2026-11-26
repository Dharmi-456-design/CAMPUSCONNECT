const Note = require('../models/Note');
const TeamPost = require('../models/TeamPost');
const Doubt = require('../models/Doubt');
const MarketplaceListing = require('../models/MarketplaceListing');

const getRecommendationsForUser = async (user) => {
  const { branch, semester, skills = [], _id: userId } = user;

  let noteFilter = {
    approvalStatus: 'approved'
  };

  if (branch || (skills && skills.length > 0)) {
    noteFilter.$or = [
      ...(branch && semester ? [{ branch, semester }] : []),
      ...(branch ? [{ branch }] : []),
      ...(skills.length > 0 ? [{ tags: { $in: skills } }] : [])
    ];
  }

  let recommendedNotes = await Note.find(noteFilter)
    .populate('uploader', 'name college branch photoUrl')
    .sort({ downloadCount: -1, createdAt: -1 })
    .limit(10);

  if (recommendedNotes.length === 0) {
    recommendedNotes = await Note.find({ approvalStatus: 'approved' })
      .populate('uploader', 'name college branch photoUrl')
      .sort({ createdAt: -1 })
      .limit(10);
  }

  let teamFilter = {
    status: 'open'
  };

  if (branch || (skills && skills.length > 0)) {
    teamFilter.$or = [
      ...(branch ? [{ department: branch }] : []),
      ...(skills.length > 0 ? [{ requiredSkills: { $in: skills } }] : [])
    ];
  }

  let recommendedTeamPosts = await TeamPost.find(teamFilter)
    .populate('owner', 'name college branch photoUrl')
    .sort({ createdAt: -1 })
    .limit(10);

  if (recommendedTeamPosts.length === 0) {
    recommendedTeamPosts = await TeamPost.find({ status: 'open' })
      .populate('owner', 'name college branch photoUrl')
      .sort({ createdAt: -1 })
      .limit(10);
  }

  const [totalNotesInDb, totalDoubtsInDb, userNotesCount, userDoubtsCount, totalMarketplaceCount] = await Promise.all([
    Note.countDocuments({ approvalStatus: 'approved' }),
    Doubt.countDocuments({}),
    Note.countDocuments({ uploader: userId }),
    Doubt.countDocuments({ student: userId }),
    MarketplaceListing.countDocuments({ status: 'available' })
  ]);

  return {
    notes: recommendedNotes,
    teamPosts: recommendedTeamPosts,
    stats: {
      totalNotes: totalNotesInDb,
      totalDoubts: totalDoubtsInDb,
      totalListings: totalMarketplaceCount,
      userNotes: userNotesCount,
      userDoubts: userDoubtsCount,
      userPoints: user.points || 120
    }
  };
};

module.exports = {
  getRecommendationsForUser
};
