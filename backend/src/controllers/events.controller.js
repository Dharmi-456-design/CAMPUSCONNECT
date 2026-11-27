const mongoose = require('mongoose');
const Event = require('../models/Event');
const EventRegistration = require('../models/EventRegistration');
const DEFAULT_CAMPUS_EVENTS = [{
  title: 'Onam Celebration',
  description: 'Roll Call in the university is a celebratory cultural event organized to welcome new students, featuring traditional flower rangoli (Pookkalam), cultural music, and feast.',
  category: 'Cultural',
  date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  time: 'June 24, 5:30 PM',
  venue: 'Bulman centre',
  organizer: 'International Student Services',
  capacity: 150,
  registeredCount: 42,
  perks: ['Food Available', 'Recent'],
  imageUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=800&auto=format&fit=crop'
}, {
  title: 'HKN hosts Carollo Engineering',
  description: 'Exclusive industry networking session with engineering leadership from Carollo. Learn about full-time and internship career opportunities in infrastructure systems.',
  category: 'Networking',
  date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
  time: 'Friday, 1:00pm - 2:00pm',
  venue: 'Engineering Hall 101',
  organizer: 'Clubs and Orgs',
  capacity: 80,
  registeredCount: 35,
  perks: ['Free lunch!! Hiring!!', 'Networking'],
  imageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=800&auto=format&fit=crop'
}, {
  title: 'Communities of Practice host Lam Research',
  description: 'EECS Design Student Communities of Practice host Semiconductor Industry Info Session with senior engineers from Lam Research.',
  category: 'Technology',
  date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
  time: 'April 10th, 11:00am - 12:00pm',
  venue: 'Seminar Hall B',
  organizer: 'Clubs and Orgs',
  capacity: 100,
  registeredCount: 60,
  perks: ['Recent', 'Limited seats'],
  imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=800&auto=format&fit=crop'
}, {
  title: 'EECS Design Student CoP host RF and Power Industry Session',
  description: 'Interactive workshop with Zack Pelser from Qorvo exploring RF integrated circuits, power amplifiers, and 5G transceiver architectures.',
  category: 'Workshop',
  date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
  time: 'April 17th, 11:00am - 12:00pm',
  venue: 'Hardware Innovation Lab',
  organizer: 'Clubs and Orgs',
  capacity: 50,
  registeredCount: 28,
  perks: ['Limited seats'],
  imageUrl: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?q=80&w=800&auto=format&fit=crop'
}];
const getEvents = async (req, res) => {
  try {
    const {
      search,
      category,
      perk,
      page = 1,
      limit = 20
    } = req.query;
    const filter = {};
    if (category && category !== 'All' && category !== 'all') {
      filter.category = category;
    }
    if (perk && perk !== 'All') {
      filter.perks = new RegExp(perk.trim(), 'i');
    }
    if (search && search.trim()) {
      const term = search.trim();
      const regex = new RegExp(term, 'i');
      filter.$or = [{
        title: regex
      }, {
        description: regex
      }, {
        venue: regex
      }, {
        organizer: regex
      }, {
        category: regex
      }];
    }
    let total = await Event.countDocuments(filter);
    if (total === 0 && !search && !category) {
      const defaultCreatorId = req.user?._id || new mongoose.Types.ObjectId();
      const starterDocs = DEFAULT_CAMPUS_EVENTS.map(e => ({
        ...e,
        createdBy: defaultCreatorId
      }));
      await Event.insertMany(starterDocs);
      total = starterDocs.length;
    }
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;
    const events = await Event.find(filter).populate('createdBy', 'name email role').sort({
      date: 1,
      createdAt: -1
    }).skip(skip).limit(limitNum);
    let userRegistrations = [];
    if (req.user) {
      userRegistrations = await EventRegistration.find({
        user: req.user._id,
        status: 'CONFIRMED'
      }).select('event');
    }
    const registeredEventIds = new Set(userRegistrations.map(r => r.event.toString()));
    const eventsWithStatus = events.map(ev => {
      const obj = ev.toJSON ? ev.toJSON() : {
        ...ev
      };
      obj.isRegistered = registeredEventIds.has(ev._id.toString());
      obj.isFull = (ev.registeredCount || 0) >= (ev.capacity || 100);
      return obj;
    });
    return res.status(200).json({
      success: true,
      message: 'Events retrieved successfully',
      data: {
        events: eventsWithStatus,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum)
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
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('createdBy', 'name email role');
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    let isRegistered = false;
    if (req.user) {
      const reg = await EventRegistration.findOne({
        event: event._id,
        user: req.user._id,
        status: 'CONFIRMED'
      });
      isRegistered = Boolean(reg);
    }
    const eventData = event.toJSON ? event.toJSON() : {
      ...event
    };
    eventData.isRegistered = isRegistered;
    eventData.isFull = (event.registeredCount || 0) >= (event.capacity || 100);
    return res.status(200).json({
      success: true,
      message: 'Event details retrieved',
      data: {
        event: eventData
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
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      date,
      time,
      venue,
      organizer,
      capacity,
      imageUrl,
      perks
    } = req.body;
    const eventDate = new Date(date);
    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event date provided'
      });
    }
    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category: category || 'Cultural',
      date: eventDate,
      time: time.trim(),
      venue: venue.trim(),
      organizer: organizer ? organizer.trim() : 'Student Council',
      capacity: Number(capacity) || 100,
      registeredCount: Number(req.body.registeredCount) || 0,
      imageUrl: imageUrl ? imageUrl.trim() : '',
      perks: Array.isArray(perks) ? perks : [],
      createdBy: req.user._id
    });
    return res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: {
        event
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
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    const allowedUpdates = ['title', 'description', 'category', 'date', 'time', 'venue', 'organizer', 'capacity', 'imageUrl', 'perks'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'date') {
          event.date = new Date(req.body.date);
        } else {
          event[field] = req.body[field];
        }
      }
    });
    await event.save();
    return res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: {
        event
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
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    await Event.deleteOne({
      _id: event._id
    });
    await EventRegistration.deleteMany({
      event: event._id
    });
    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
      data: {
        deletedId: event._id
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
const registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    if (new Date(event.date).getTime() < Date.now() - 24 * 60 * 60 * 1000) {
      return res.status(400).json({
        success: false,
        message: 'Cannot register for an event that has already ended'
      });
    }
    const existingRegistration = await EventRegistration.findOne({
      event: event._id,
      user: req.user._id,
      status: 'CONFIRMED'
    });
    if (existingRegistration) {
      return res.status(400).json({
        success: false,
        message: 'You are already registered for this event'
      });
    }
    const currentCount = event.registeredCount || 0;
    const maxCapacity = event.capacity || 100;
    if (currentCount >= maxCapacity) {
      return res.status(400).json({
        success: false,
        message: 'Event is currently at full capacity'
      });
    }
    const registration = await EventRegistration.findOneAndUpdate({
      event: event._id,
      user: req.user._id
    }, {
      status: 'CONFIRMED',
      registeredAt: new Date()
    }, {
      upsert: true,
      new: true
    });
    event.registeredCount = currentCount + 1;
    await event.save();
    return res.status(201).json({
      success: true,
      message: 'Successfully registered for event',
      data: {
        registration,
        event: {
          ...event.toJSON(),
          isRegistered: true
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
const cancelEventRegistration = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    const registration = await EventRegistration.findOne({
      event: event._id,
      user: req.user._id,
      status: 'CONFIRMED'
    });
    if (!registration) {
      return res.status(404).json({
        success: false,
        message: 'You are not registered for this event'
      });
    }
    await EventRegistration.deleteOne({
      _id: registration._id
    });
    if (event.registeredCount > 0) {
      event.registeredCount = Math.max(0, event.registeredCount - 1);
      await event.save();
    }
    return res.status(200).json({
      success: true,
      message: 'Event registration cancelled successfully',
      data: {
        eventId: event._id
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
const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await EventRegistration.find({
      user: req.user._id,
      status: 'CONFIRMED'
    }).populate('event').sort({
      createdAt: -1
    });
    const myEvents = registrations.filter(r => r.event != null).map(r => {
      const evObj = r.event.toJSON ? r.event.toJSON() : {
        ...r.event
      };
      evObj.isRegistered = true;
      evObj.registeredAt = r.registeredAt || r.createdAt;
      evObj.registrationId = r._id;
      return evObj;
    });
    return res.status(200).json({
      success: true,
      message: 'My registered events retrieved successfully',
      data: {
        events: myEvents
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
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  cancelEventRegistration,
  getMyRegistrations
};
