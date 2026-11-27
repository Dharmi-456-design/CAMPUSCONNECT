const express = require('express');
const router = express.Router();
const {
  protect
} = require('../middleware/auth.middleware');
const {
  getRecommendationsForUser
} = require('../services/recommendation.service');
router.get('/', protect, async (req, res) => {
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
module.exports = router;
