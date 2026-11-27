const MarketplaceListing = require('../models/MarketplaceListing');
const Bookmark = require('../models/Bookmark');
const {
  uploadToCloudinary
} = require('../middleware/upload.middleware');
const createListing = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      price,
      condition,
      location,
      imageUrl,
      images
    } = req.body;
    const imageUrls = [];
    if (images) {
      if (Array.isArray(images)) imageUrls.push(...images);else if (typeof images === 'string') imageUrls.push(images);
    } else if (imageUrl) {
      imageUrls.push(imageUrl);
    }
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        try {
          const result = await uploadToCloudinary(file.buffer, 'campusconnect/marketplace');
          imageUrls.push(result.secure_url);
        } catch (err) {
          console.error('Cloudinary upload error:', err);
        }
      }
    }
    const listing = await MarketplaceListing.create({
      title,
      description,
      category,
      price: Number(price),
      condition: condition || 'used',
      location: location || '',
      images: imageUrls,
      seller: req.user._id,
      status: 'available'
    });
    return res.status(201).json({
      success: true,
      message: 'Marketplace listing created successfully',
      data: {
        listing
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
const getListings = async (req, res) => {
  try {
    const {
      category,
      status = 'available',
      minPrice,
      maxPrice,
      search,
      page = 1,
      limit = 10
    } = req.query;
    const query = {
      status
    };
    if (category && category !== 'All') {
      const escaped = category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.category = new RegExp(escaped, 'i');
    }
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [{
        title: new RegExp(escaped, 'i')
      }, {
        description: new RegExp(escaped, 'i')
      }, {
        category: new RegExp(escaped, 'i')
      }, {
        location: new RegExp(escaped, 'i')
      }];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const listings = await MarketplaceListing.find(query).populate('seller', 'name college branch photoUrl').sort({
      createdAt: -1
    }).skip(skip).limit(Number(limit));
    const total = await MarketplaceListing.countDocuments(query);
    return res.status(200).json({
      success: true,
      message: 'Listings retrieved successfully',
      data: {
        listings,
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
const getListingById = async (req, res) => {
  try {
    const listing = await MarketplaceListing.findById(req.params.id).populate('seller', 'name college branch photoUrl');
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }
    return res.status(200).json({
      success: true,
      message: 'Listing details retrieved',
      data: {
        listing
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
const updateListingStatus = async (req, res) => {
  try {
    const {
      status
    } = req.body;
    const listing = await MarketplaceListing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }
    if (listing.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update status for this listing'
      });
    }
    listing.status = status;
    await listing.save();
    return res.status(200).json({
      success: true,
      message: `Listing status updated to ${status}`,
      data: {
        listing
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
const toggleFavoriteListing = async (req, res) => {
  try {
    const listingId = req.params.id;
    const userId = req.user._id;
    const existing = await Bookmark.findOne({
      user: userId,
      targetType: 'listing',
      targetId: listingId
    });
    if (existing) {
      await existing.deleteOne();
      return res.status(200).json({
        success: true,
        message: 'Listing removed from favorites',
        data: {
          isFavorite: false
        }
      });
    } else {
      await Bookmark.create({
        user: userId,
        targetType: 'listing',
        targetId: listingId
      });
      return res.status(200).json({
        success: true,
        message: 'Listing added to favorites',
        data: {
          isFavorite: true
        }
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Server error"
    });
  }
};
module.exports = {
  createListing,
  getListings,
  getListingById,
  updateListingStatus,
  toggleFavoriteListing
};
