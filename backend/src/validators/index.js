const Joi = require('joi');


const registerSchema = Joi.object({
  name: Joi.string().trim().required().messages({
    'string.empty': 'Name is required'
  }),
  email: Joi.string().email().trim().lowercase().required().messages({
    'string.email': 'Please provide a valid email address',
    'string.empty': 'Email is required'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters long',
    'string.empty': 'Password is required'
  }),
  rollNumber: Joi.string().trim().allow('').optional(),
  college: Joi.string().trim().allow('').optional(),
  branch: Joi.string().trim().allow('').optional(),
  semester: Joi.number().integer().min(1).max(10).optional(),
  year: Joi.number().integer().min(1).max(6).optional(),
  role: Joi.string().valid('student', 'admin', 'faculty').optional()
});

const loginSchema = Joi.object({
  email: Joi.string().email().trim().lowercase().required().messages({
    'string.email': 'Please provide a valid email address',
    'string.empty': 'Email is required'
  }),
  password: Joi.string().required().messages({
    'string.empty': 'Password is required'
  })
});

const updateProfileSchema = Joi.object({
  name: Joi.string().trim().optional(),
  rollNumber: Joi.string().trim().allow('').optional(),
  college: Joi.string().trim().optional(),
  branch: Joi.string().trim().optional(),
  semester: Joi.number().integer().min(1).max(10).optional(),
  year: Joi.number().integer().min(1).max(6).optional(),
  gpa: Joi.number().min(0).max(4).optional(),
  sks: Joi.number().integer().min(0).optional(),
  skills: Joi.array().items(Joi.string().trim()).optional(),
  bio: Joi.string().allow('').optional(),
  photoUrl: Joi.string().allow('').optional()
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required().messages({
    'string.empty': 'Current password is required'
  }),
  newPassword: Joi.string().min(6).required().messages({
    'string.min': 'New password must be at least 6 characters long',
    'string.empty': 'New password is required'
  })
});



const createPostSchema = Joi.object({
  title: Joi.string().trim().max(200).required().messages({
    'string.empty': 'Post title is required',
    'any.required': 'Post title is required',
  }),
  content: Joi.string().trim().max(5000).required().messages({
    'string.empty': 'Post content is required',
    'any.required': 'Post content is required',
  }),
  category: Joi.string()
    .valid(
      'Discussion',
      'Question',
      'Study Group',
      'Hackathon Squad',
      'General',
      'Tech & Coding',
      'Campus Life'
    )
    .default('General'),
  subject: Joi.string().trim().allow('').optional().default(''),
  helpType: Joi.string().valid('community', 'tutor').default('community'),
  tags: Joi.array().items(Joi.string().trim()).default([]),
  imageUrl: Joi.string().trim().allow('').default(''),
});

const updatePostSchema = Joi.object({
  title: Joi.string().trim().max(200).optional(),
  content: Joi.string().trim().max(5000).optional(),
  category: Joi.string()
    .valid(
      'Discussion',
      'Question',
      'Study Group',
      'Hackathon Squad',
      'General',
      'Tech & Coding',
      'Campus Life'
    )
    .optional(),
  subject: Joi.string().trim().allow('').optional(),
  helpType: Joi.string().valid('community', 'tutor').optional(),
  tags: Joi.array().items(Joi.string().trim()).optional(),
  status: Joi.string().valid('open', 'solved', 'closed').optional(),
  imageUrl: Joi.string().trim().allow('').optional(),
});

const createCommentSchema = Joi.object({
  content: Joi.string().trim().max(2000).required().messages({
    'string.empty': 'Comment content cannot be empty',
    'any.required': 'Comment content is required',
  }),
});



const createDoubtSchema = Joi.object({
  title: Joi.string().trim().required().messages({
    'string.empty': 'Doubt title is required'
  }),
  description: Joi.string().trim().required().messages({
    'string.empty': 'Description is required'
  }),
  subject: Joi.string().trim().required().messages({
    'string.empty': 'Subject is required'
  }),
  imageUrl: Joi.string().allow('').optional()
}).unknown(true);

const createAnswerSchema = Joi.object({
  text: Joi.string().trim().required().messages({
    'string.empty': 'Answer text is required'
  })
}).unknown(true);



const createEventSchema = Joi.object({
  title: Joi.string().trim().max(120).required().messages({
    'string.empty': 'Event title is required',
    'any.required': 'Event title is required'
  }),
  description: Joi.string().trim().required().messages({
    'string.empty': 'Event description is required',
    'any.required': 'Event description is required'
  }),
  category: Joi.string()
    .valid(
      'Technology',
      'Cultural',
      'Sports',
      'Academic',
      'Career',
      'Workshop',
      'Clubs and Orgs',
      'Networking',
      'Other'
    )
    .default('Cultural'),
  date: Joi.date().iso().required().messages({
    'date.base': 'Please provide a valid event date',
    'any.required': 'Event date is required'
  }),
  time: Joi.string().trim().required().messages({
    'string.empty': 'Event time is required',
    'any.required': 'Event time is required'
  }),
  venue: Joi.string().trim().required().messages({
    'string.empty': 'Venue is required',
    'any.required': 'Venue is required'
  }),
  organizer: Joi.string().trim().allow('').default('Student Council'),
  capacity: Joi.number().integer().min(1).default(100).messages({
    'number.min': 'Capacity must be at least 1 seat'
  }),
  registeredCount: Joi.number().integer().min(0).optional().default(0),
  imageUrl: Joi.string().trim().allow('').default(''),
  perks: Joi.array().items(Joi.string().trim()).default([])
});

const updateEventSchema = Joi.object({
  title: Joi.string().trim().max(120).optional(),
  description: Joi.string().trim().optional(),
  category: Joi.string()
    .valid(
      'Technology',
      'Cultural',
      'Sports',
      'Academic',
      'Career',
      'Workshop',
      'Clubs and Orgs',
      'Networking',
      'Other'
    )
    .optional(),
  date: Joi.date().iso().optional(),
  time: Joi.string().trim().optional(),
  venue: Joi.string().trim().optional(),
  organizer: Joi.string().trim().allow('').optional(),
  capacity: Joi.number().integer().min(1).optional(),
  imageUrl: Joi.string().trim().allow('').optional(),
  perks: Joi.array().items(Joi.string().trim()).optional()
});



const createLostFoundSchema = Joi.object({
  type: Joi.string()
    .valid('LOST', 'FOUND', 'lost', 'found')
    .insensitive()
    .required()
    .messages({
      'any.required': 'Item type (LOST or FOUND) is required',
      'any.only': 'Item type must be either LOST or FOUND',
    }),
  title: Joi.string().trim().max(120).required().messages({
    'string.empty': 'Item title is required',
    'any.required': 'Item title is required',
  }),
  description: Joi.string().trim().max(1500).required().messages({
    'string.empty': 'Item description is required',
    'any.required': 'Item description is required',
  }),
  category: Joi.string()
    .valid(
      'Electronics',
      'Wallets & Bags',
      'ID Cards',
      'Books & Notes',
      'Keys',
      'Watches & Jewelry',
      'Bottles & Bags',
      'Accessories',
      'Clothing',
      'Other'
    )
    .default('Other'),
  location: Joi.string().trim().max(150).required().messages({
    'string.empty': 'Location is required',
    'any.required': 'Location is required',
  }),
  date: Joi.date().iso().optional().default(() => new Date()),
  status: Joi.string()
    .valid('OPEN', 'CLAIMED', 'RESOLVED', 'open', 'claimed', 'resolved')
    .insensitive()
    .default('OPEN'),
  imageUrl: Joi.string().trim().allow('').default(''),
  contactInfo: Joi.object({
    name: Joi.string().trim().allow('').optional(),
    phone: Joi.string().trim().allow('').optional(),
    email: Joi.string().email().trim().allow('').optional(),
    showPhone: Joi.boolean().default(false),
    showEmail: Joi.boolean().default(true),
  }).optional().default({}),
});

const updateLostFoundSchema = Joi.object({
  title: Joi.string().trim().max(120).optional(),
  description: Joi.string().trim().max(1500).optional(),
  category: Joi.string()
    .valid(
      'Electronics',
      'Wallets & Bags',
      'ID Cards',
      'Books & Notes',
      'Keys',
      'Watches & Jewelry',
      'Bottles & Bags',
      'Accessories',
      'Clothing',
      'Other'
    )
    .optional(),
  location: Joi.string().trim().max(150).optional(),
  date: Joi.date().iso().optional(),
  status: Joi.string()
    .valid('OPEN', 'CLAIMED', 'RESOLVED', 'open', 'claimed', 'resolved')
    .insensitive()
    .optional(),
  imageUrl: Joi.string().trim().allow('').optional(),
  contactInfo: Joi.object({
    name: Joi.string().trim().allow('').optional(),
    phone: Joi.string().trim().allow('').optional(),
    email: Joi.string().email().trim().allow('').optional(),
    showPhone: Joi.boolean().optional(),
    showEmail: Joi.boolean().optional(),
  }).optional(),
});



const createListingSchema = Joi.object({
  title: Joi.string().trim().required().messages({
    'string.empty': 'Title is required'
  }),
  description: Joi.string().trim().required().messages({
    'string.empty': 'Description is required'
  }),
  category: Joi.string().trim().required().messages({
    'string.empty': 'Category is required'
  }),
  price: Joi.number().min(0).required().messages({
    'number.min': 'Price must be a non-negative number'
  }),
  condition: Joi.string().valid('new', 'like_new', 'used', 'fair').optional(),
  location: Joi.string().trim().allow('').optional()
});

const updateListingStatusSchema = Joi.object({
  status: Joi.string().valid('available', 'reserved', 'sold').required().messages({
    'any.only': 'Status must be available, reserved, or sold'
  })
});



const createNoteSchema = Joi.object({
  title: Joi.string().trim().max(200).required().messages({
    'string.empty': 'Note title is required',
    'any.required': 'Note title is required',
    'string.max': 'Note title cannot exceed 200 characters'
  }),
  content: Joi.string().allow('').optional().default(''),
  description: Joi.string().trim().allow('').optional().default(''),
  subject: Joi.string().trim().allow('', null).optional(),
  subjectName: Joi.string().trim().allow('').optional().default('General'),
  tags: Joi.alternatives().try(
    Joi.array().items(Joi.string().trim()),
    Joi.string().trim()
  ).optional().default([]),
  category: Joi.string().trim().allow('').optional().default('General'),
  isPinned: Joi.boolean().optional().default(false),
  isLocked: Joi.boolean().optional().default(false),
  color: Joi.string().trim().optional().default('#16A36A'),
  branch: Joi.string().trim().allow('').optional().default('General'),
  semester: Joi.number().integer().min(1).max(10).optional().default(1),
  fileUrl: Joi.string().trim().allow('').optional().default(''),
  fileType: Joi.string().trim().allow('').optional().default('text')
});

const updateNoteSchema = Joi.object({
  title: Joi.string().trim().max(200).optional(),
  content: Joi.string().allow('').optional(),
  description: Joi.string().trim().allow('').optional(),
  subject: Joi.string().trim().allow('', null).optional(),
  subjectName: Joi.string().trim().allow('').optional(),
  tags: Joi.alternatives().try(
    Joi.array().items(Joi.string().trim()),
    Joi.string().trim()
  ).optional(),
  category: Joi.string().trim().allow('').optional(),
  isPinned: Joi.boolean().optional(),
  isLocked: Joi.boolean().optional(),
  color: Joi.string().trim().optional(),
  branch: Joi.string().trim().allow('').optional(),
  semester: Joi.number().integer().min(1).max(10).optional(),
  fileUrl: Joi.string().trim().allow('').optional(),
  fileType: Joi.string().trim().allow('').optional()
});

const rateNoteSchema = Joi.object({
  score: Joi.number().integer().min(1).max(5).required().messages({
    'number.min': 'Rating score must be at least 1',
    'number.max': 'Rating score cannot exceed 5'
  })
});



const createNoticeSchema = Joi.object({
  title: Joi.string().trim().max(140).required().messages({
    'string.empty': 'Notice title is required',
    'any.required': 'Notice title is required',
    'string.max': 'Notice title cannot exceed 140 characters'
  }),
  content: Joi.string().trim().required().messages({
    'string.empty': 'Notice content is required',
    'any.required': 'Notice content is required'
  }),
  category: Joi.string()
    .valid('Academic', 'Administration', 'Examination', 'Campus', 'Emergency')
    .default('Campus'),
  isImportant: Joi.boolean().default(false),
  department: Joi.string().trim().allow('').default('All Departments')
});

const updateNoticeSchema = Joi.object({
  title: Joi.string().trim().max(140).optional(),
  content: Joi.string().trim().optional(),
  category: Joi.string()
    .valid('Academic', 'Administration', 'Examination', 'Campus', 'Emergency')
    .optional(),
  isImportant: Joi.boolean().optional(),
  department: Joi.string().trim().allow('').optional()
});



const createReportSchema = Joi.object({
  targetType: Joi.string().valid('user', 'note', 'doubt', 'listing', 'teamPost').required().messages({
    'any.only': 'Target type must be user, note, doubt, listing, or teamPost'
  }),
  targetId: Joi.string().hex().length(24).required().messages({
    'string.empty': 'Target ID is required'
  }),
  reason: Joi.string().trim().required().messages({
    'string.empty': 'Reason is required'
  })
});

const blockUserSchema = Joi.object({
  blockedUserId: Joi.string().hex().length(24).required().messages({
    'string.empty': 'Blocked user ID is required'
  })
});



const createSubjectSchema = Joi.object({
  code: Joi.string().trim().uppercase().min(2).max(20).required().messages({
    'string.empty': 'Subject code is required',
    'any.required': 'Subject code is required'
  }),
  name: Joi.string().trim().min(2).max(120).required().messages({
    'string.empty': 'Subject name is required',
    'any.required': 'Subject name is required'
  }),
  credits: Joi.number().integer().min(1).max(12).default(3).messages({
    'number.min': 'Credits must be at least 1',
    'number.max': 'Credits cannot exceed 12'
  }),
  semester: Joi.number().integer().min(1).max(10).default(1).messages({
    'number.min': 'Semester must be between 1 and 10',
    'number.max': 'Semester must be between 1 and 10'
  }),
  department: Joi.string().trim().allow('').default('Computer Science & Engineering'),
  instructor: Joi.string().trim().allow('').default(''),
  grade: Joi.string().trim().allow('').default('A'),
  color: Joi.string().trim().default('#10B981'),
  category: Joi.string().valid('my_subjects', 'main_hub').default('my_subjects'),
  description: Joi.string().trim().allow('').default('')
});

const updateSubjectSchema = Joi.object({
  code: Joi.string().trim().uppercase().min(2).max(20).optional(),
  name: Joi.string().trim().min(2).max(120).optional(),
  credits: Joi.number().integer().min(1).max(12).optional(),
  semester: Joi.number().integer().min(1).max(10).optional(),
  department: Joi.string().trim().allow('').optional(),
  instructor: Joi.string().trim().allow('').optional(),
  grade: Joi.string().trim().allow('').optional(),
  color: Joi.string().trim().optional(),
  category: Joi.string().valid('my_subjects', 'main_hub').optional(),
  description: Joi.string().trim().allow('').optional()
});



const createTeamPostSchema = Joi.object({
  title: Joi.string().trim().required().messages({
    'string.empty': 'Title is required'
  }),
  description: Joi.string().trim().required().messages({
    'string.empty': 'Description is required'
  }),
  department: Joi.string().trim().optional().allow(''),
  requiredSkills: Joi.alternatives().try(
    Joi.array().items(Joi.string().trim()),
    Joi.string().trim()
  ).optional(),
  teamSizeMax: Joi.number().integer().min(2).optional().default(4),
  deadline: Joi.any().optional()
}).unknown(true);

const teamRequestStatusSchema = Joi.object({
  status: Joi.string().valid('accepted', 'rejected').required().messages({
    'any.only': 'Status must be either accepted or rejected'
  })
});

module.exports = {
  Joi,
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
  createPostSchema,
  updatePostSchema,
  createCommentSchema,
  createDoubtSchema,
  createAnswerSchema,
  createEventSchema,
  updateEventSchema,
  createLostFoundSchema,
  updateLostFoundSchema,
  createListingSchema,
  updateListingStatusSchema,
  createNoteSchema,
  updateNoteSchema,
  rateNoteSchema,
  createNoticeSchema,
  updateNoticeSchema,
  createReportSchema,
  blockUserSchema,
  createSubjectSchema,
  updateSubjectSchema,
  createTeamPostSchema,
  teamRequestStatusSchema
};
