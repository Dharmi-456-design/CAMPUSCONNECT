const mongoose = require('mongoose');

// --- Answer ---
const answerSchema = new mongoose.Schema(
  {
    doubt: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doubt',
      required: true,
      index: true
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    text: {
      type: String,
      required: [true, 'Answer text is required'],
      trim: true
    },
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    isAccepted: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

answerSchema.index({ doubt: 1, createdAt: 1 });

const Answer = mongoose.model('Answer', answerSchema);

// --- Block ---
const blockSchema = new mongoose.Schema(
  {
    blocker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    blocked: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

blockSchema.index({ blocker: 1, blocked: 1 }, { unique: true });

const Block = mongoose.model('Block', blockSchema);

// --- Bookmark ---
const bookmarkSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    targetType: {
      type: String,
      enum: ['note', 'listing', 'event'],
      required: true
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    }
  },
  {
    timestamps: true
  }
);

bookmarkSchema.index({ user: 1, targetType: 1, targetId: 1 }, { unique: true });

const Bookmark = mongoose.model('Bookmark', bookmarkSchema);

// --- Comment ---
const CommentSchema = new mongoose.Schema(
  {
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CommunityPost',
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Comment content cannot be empty'],
      trim: true,
      maxlength: 2000,
    },
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    isSolution: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

CommentSchema.index({ post: 1, createdAt: 1 });

const Comment = mongoose.model('Comment', CommentSchema);

// --- CommunityPost ---
const CommunityPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      maxlength: 200,
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
      trim: true,
      maxlength: 5000,
    },
    category: {
      type: String,
      enum: [
        'Discussion',
        'Question',
        'Study Group',
        'Hackathon Squad',
        'General',
        'Tech & Coding',
        'Campus Life',
      ],
      default: 'General',
    },
    subject: {
      type: String,
      trim: true,
      default: '',
    },
    helpType: {
      type: String,
      enum: ['community', 'tutor'],
      default: 'community',
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    upvoteCount: {
      type: Number,
      default: 0,
    },
    commentCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['open', 'solved', 'closed'],
      default: 'open',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

CommunityPostSchema.index({ createdAt: -1, category: 1 });
CommunityPostSchema.index({ title: 'text', content: 'text', subject: 'text' });

const CommunityPost = mongoose.model('CommunityPost', CommunityPostSchema);

// --- Conversation ---
const conversationSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      }
    ],
    lastMessage: {
      text: { type: String, default: '' },
      sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      createdAt: { type: Date, default: Date.now }
    }
  },
  {
    timestamps: true
  }
);

conversationSchema.index({ participants: 1 });

const Conversation = mongoose.model('Conversation', conversationSchema);

// --- Doubt ---
const doubtSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Doubt title is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true
    },
    imageUrl: {
      type: String,
      default: ''
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['open', 'resolved'],
      default: 'open'
    }
  },
  {
    timestamps: true
  }
);

doubtSchema.index({ title: 'text', description: 'text', subject: 'text' });
doubtSchema.index({ subject: 1, status: 1 });

const Doubt = mongoose.model('Doubt', doubtSchema);

// --- Event ---
const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [120, 'Event title cannot exceed 120 characters']
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true
    },
    category: {
      type: String,
      enum: ['Technology', 'Cultural', 'Sports', 'Academic', 'Career', 'Workshop', 'Clubs and Orgs', 'Networking', 'Other'],
      default: 'Cultural'
    },
    date: {
      type: Date,
      required: [true, 'Event date is required']
    },
    time: {
      type: String,
      required: [true, 'Event time is required'],
      trim: true
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true
    },
    organizer: {
      type: String,
      default: 'Student Council',
      trim: true
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      default: 100,
      min: [1, 'Capacity must be at least 1']
    },
    registeredCount: {
      type: Number,
      default: 0,
      min: 0
    },
    imageUrl: {
      type: String,
      default: ''
    },
    perks: {
      type: [String],
      default: []
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

eventSchema.index({ date: 1, category: 1 });
eventSchema.index({ title: 'text', description: 'text', venue: 'text', organizer: 'text' });

const Event = mongoose.model('Event', eventSchema);

// --- EventNotice ---
const eventNoticeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    type: {
      type: String,
      enum: ['event', 'notice', 'holiday', 'workshop'],
      default: 'notice'
    },
    category: {
      type: String,
      default: 'Academic'
    },
    university: {
      type: String,
      default: 'Swaminarayan University'
    },
    department: {
      type: String,
      default: 'All Departments'
    },
    description: {
      type: String,
      required: [true, 'Description is required']
    },
    date: {
      type: Date,
      default: Date.now
    },
    venue: {
      type: String,
      default: 'Main Campus'
    },
    isUrgent: {
      type: Boolean,
      default: false
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  { timestamps: true }
);

const EventNotice = mongoose.model('EventNotice', eventNoticeSchema);

// --- EventRegistration ---
const eventRegistrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event reference is required'],
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true
    },
    status: {
      type: String,
      enum: ['CONFIRMED', 'CANCELLED', 'WAITLIST'],
      default: 'CONFIRMED'
    },
    registeredAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

eventRegistrationSchema.index({ event: 1, user: 1 }, { unique: true });

const EventRegistration = mongoose.model('EventRegistration', eventRegistrationSchema);

// --- LostFoundItem ---
const LostFoundItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['LOST', 'FOUND'],
      required: [true, 'Item type must be LOST or FOUND'],
      uppercase: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 1500,
    },
    category: {
      type: String,
      enum: [
        'Electronics',
        'Wallets & Bags',
        'ID Cards',
        'Books & Notes',
        'Keys',
        'Watches & Jewelry',
        'Bottles & Bags',
        'Accessories',
        'Clothing',
        'Other',
      ],
      default: 'Other',
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: 150,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['OPEN', 'CLAIMED', 'RESOLVED'],
      default: 'OPEN',
      uppercase: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    contactInfo: {
      name: { type: String, trim: true },
      phone: { type: String, trim: true },
      email: { type: String, trim: true },
      showPhone: { type: Boolean, default: false },
      showEmail: { type: Boolean, default: true },
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

LostFoundItemSchema.index({ type: 1, status: 1, createdAt: -1 });
LostFoundItemSchema.index({ category: 1 });
LostFoundItemSchema.index({ title: 'text', description: 'text', location: 'text' });

const LostFoundItem = mongoose.model('LostFoundItem', LostFoundItemSchema);

// --- MarketplaceListing ---
const marketplaceListingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0
    },
    condition: {
      type: String,
      enum: ['new', 'like_new', 'used', 'fair'],
      default: 'used'
    },
    images: {
      type: [String],
      default: []
    },
    location: {
      type: String,
      default: ''
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['available', 'reserved', 'sold'],
      default: 'available'
    }
  },
  {
    timestamps: true
  }
);

marketplaceListingSchema.index({ title: 'text', description: 'text' });
marketplaceListingSchema.index({ category: 1, status: 1, price: 1 });

const MarketplaceListing = mongoose.model('MarketplaceListing', marketplaceListingSchema);

// --- Message ---
const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    text: {
      type: String,
      required: [true, 'Message text is required'],
      trim: true
    },
    readBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  {
    timestamps: true
  }
);

messageSchema.index({ conversation: 1, createdAt: 1 });

const Message = mongoose.model('Message', messageSchema);

// --- Note ---
const noteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ownership is required for notes'],
      index: true
    },
    title: {
      type: String,
      required: [true, 'Note title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    content: {
      type: String,
      default: '',
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      default: null,
      index: true
    },
    subjectName: {
      type: String,
      default: 'General',
      trim: true
    },
    tags: {
      type: [String],
      default: []
    },
    category: {
      type: String,
      default: 'General',
      trim: true
    },
    isPinned: {
      type: Boolean,
      default: false
    },
    isLocked: {
      type: Boolean,
      default: false
    },
    color: {
      type: String,
      default: '#16A36A',
      trim: true
    },
    characterCount: {
      type: Number,
      default: 0
    },

    fileUrl: {
      type: String,
      default: ''
    },
    fileType: {
      type: String,
      default: 'text'
    },
    uploader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved'
    },
    branch: {
      type: String,
      default: 'General',
      trim: true
    },
    semester: {
      type: Number,
      default: 1
    },
    downloadCount: {
      type: Number,
      default: 0
    },
    avgRating: {
      type: Number,
      default: 5.0
    }
  },
  {
    timestamps: true
  }
);

noteSchema.pre('save', function (next) {
  if (!this.uploader && this.user) {
    this.uploader = this.user;
  }
  if (!this.user && this.uploader) {
    this.user = this.uploader;
  }
  const textLen = (this.content || '').length;
  this.characterCount = textLen;
  if (!this.description && this.content) {
    this.description = this.content.slice(0, 160);
  }
  next();
});

noteSchema.index({ title: 'text', content: 'text', tags: 'text', subjectName: 'text' });

noteSchema.index({ user: 1, createdAt: -1 });
noteSchema.index({ user: 1, subject: 1, createdAt: -1 });
noteSchema.index({ user: 1, isPinned: -1, createdAt: -1 });

const Note = mongoose.model('Note', noteSchema);

// --- Notice ---
const noticeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Notice title is required'],
      trim: true,
      maxlength: [140, 'Notice title cannot exceed 140 characters']
    },
    content: {
      type: String,
      required: [true, 'Notice content is required'],
      trim: true
    },
    category: {
      type: String,
      enum: ['Academic', 'Administration', 'Examination', 'Campus', 'Emergency'],
      default: 'Campus'
    },
    isImportant: {
      type: Boolean,
      default: false
    },
    department: {
      type: String,
      default: 'All Departments',
      trim: true
    },
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

noticeSchema.index({ createdAt: -1, isImportant: 1 });
noticeSchema.index({ title: 'text', content: 'text', department: 'text' });

const Notice = mongoose.model('Notice', noticeSchema);

// --- Notification ---
const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    type: {
      type: String,
      enum: ['doubt_answer', 'note_approval', 'note_upload', 'team_request', 'new_team', 'new_doubt', 'new_event', 'chat_message', 'general'],
      required: true
    },
    message: {
      type: String,
      required: true
    },
    relatedId: {
      type: mongoose.Schema.Types.ObjectId
    },
    isRead: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);

// --- Rating ---
const ratingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    targetType: {
      type: String,
      enum: ['note', 'seller'],
      required: true
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    score: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    }
  },
  {
    timestamps: true
  }
);

ratingSchema.index({ user: 1, targetType: 1, targetId: 1 }, { unique: true });

const Rating = mongoose.model('Rating', ratingSchema);

// --- Report ---
const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    targetType: {
      type: String,
      enum: ['user', 'note', 'doubt', 'listing', 'teamPost'],
      required: true
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    reason: {
      type: String,
      required: [true, 'Report reason is required'],
      trim: true
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'dismissed'],
      default: 'pending'
    }
  },
  {
    timestamps: true
  }
);

reportSchema.index({ status: 1, createdAt: -1 });

const Report = mongoose.model('Report', reportSchema);

// --- Subject ---
const subjectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ownership is required for subjects'],
      index: true
    },
    code: {
      type: String,
      required: [true, 'Subject code is required'],
      trim: true,
      uppercase: true
    },
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true
    },
    credits: {
      type: Number,
      required: [true, 'Credits are required'],
      default: 3,
      min: [1, 'Credits must be at least 1'],
      max: [12, 'Credits cannot exceed 12']
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      default: 1,
      min: [1, 'Semester must be between 1 and 10'],
      max: [10, 'Semester must be between 1 and 10']
    },
    department: {
      type: String,
      default: 'Computer Science & Engineering',
      trim: true
    },
    instructor: {
      type: String,
      default: '',
      trim: true
    },
    grade: {
      type: String,
      default: 'A',
      trim: true
    },
    color: {
      type: String,
      default: '#10B981',
      trim: true
    },
    category: {
      type: String,
      enum: ['my_subjects', 'main_hub'],
      default: 'my_subjects'
    },
    description: {
      type: String,
      default: '',
      trim: true
    }
  },
  {
    timestamps: true
  }
);

subjectSchema.index({ user: 1, code: 1 });
subjectSchema.index({ user: 1, category: 1 });
subjectSchema.index({ name: 'text', code: 'text', instructor: 'text' });

const Subject = mongoose.model('Subject', subjectSchema);

// --- TeamPost ---
const teamPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true
    },
    department: {
      type: String,
      required: [true, 'Department/Branch is required'],
      trim: true
    },
    requiredSkills: {
      type: [String],
      default: []
    },
    teamSizeMax: {
      type: Number,
      required: [true, 'Maximum team size is required'],
      min: 2
    },
    currentTeamSize: {
      type: Number,
      default: 1
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open'
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

teamPostSchema.index({ title: 'text', description: 'text' });
teamPostSchema.index({ department: 1, status: 1 });

const TeamPost = mongoose.model('TeamPost', teamPostSchema);

// --- TeamRequest ---
const teamRequestSchema = new mongoose.Schema(
  {
    teamPost: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TeamPost',
      required: true
    },
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending'
    }
  },
  {
    timestamps: true
  }
);

teamRequestSchema.index({ teamPost: 1, requester: 1 }, { unique: true });

const TeamRequest = mongoose.model('TeamRequest', teamRequestSchema);

// --- User ---
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    passwordHash: {
      type: String,
      required: false,
      select: false
    },
    rollNumber: {
      type: String,
      trim: true,
      default: ''
    },
    googleId: {
      type: String,
      sparse: true,
      index: true
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local'
    },
    college: {
      type: String,
      default: 'College of Engineering'
    },
    branch: {
      type: String,
      default: 'Computer Science & Engineering'
    },
    semester: {
      type: Number,
      default: 6
    },
    year: {
      type: Number,
      default: 3
    },
    gpa: {
      type: Number,
      default: 3.67
    },
    sks: {
      type: Number,
      default: 89
    },
    skills: {
      type: [String],
      default: []
    },
    bio: {
      type: String,
      default: ''
    },
    photoUrl: {
      type: String,
      default: ''
    },
    role: {
      type: String,
      enum: ['student', 'admin', 'faculty'],
      default: 'student'
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    points: {
      type: Number,
      default: 0
    },
    expoPushToken: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

userSchema.index({ college: 1, branch: 1, semester: 1 });

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  }
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.passwordHash) return false;
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

userSchema.statics.hashPassword = async function (plainPassword) {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(plainPassword, salt);
};

const User = mongoose.model('User', userSchema);

module.exports = {
  Answer,
  Block,
  Bookmark,
  Comment,
  CommunityPost,
  Conversation,
  Doubt,
  Event,
  EventNotice,
  EventRegistration,
  LostFoundItem,
  MarketplaceListing,
  Message,
  Note,
  Notice,
  Notification,
  Rating,
  Report,
  Subject,
  TeamPost,
  TeamRequest,
  User
};
