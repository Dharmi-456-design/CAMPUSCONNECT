import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  Alert,
  Platform,
  useWindowDimensions,
  FlatList,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuthStore } from '../store/authStore';
import { Icon } from '../components';

const bannerImg1 = require('../assets/banner1.jpg');

const CAROUSEL_SLIDES = [
  {
    id: 'slide-1',
    image: bannerImg1,
    tag: 'CAMPUS LIFE',
    title: 'Smart Digital Campus 2026',
    subtitle: 'Collaborate, learn & build together with peers across departments',
    badgeBg: '#16A36A',
  },
  {
    id: 'slide-2',
    image: { uri: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=80' },
    tag: 'UPCOMING EVENT',
    title: 'Annual Tech Fest 2026',
    subtitle: 'Registrations open for Hackathon, Robotics & CodeSprint',
    badgeBg: '#2563EB',
  },
  {
    id: 'slide-3',
    image: { uri: 'https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?w=1200&q=80' },
    tag: 'PLACEMENT CELL',
    title: 'Placement Drives & Internships',
    subtitle: 'Over 80+ top tech companies hiring for batch 2026',
    badgeBg: '#7C3AED',
  },
];

const HomeScreen = ({ onNavigateTab }) => {
  const { theme, isDark } = useTheme();
  const { user } = useAuthStore();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 960;

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const slideRef = useRef(null);
  const carouselWidth = isDesktop ? 820 - 48 : width - 32;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => {
        const nextIndex = (prev + 1) % CAROUSEL_SLIDES.length;
        if (slideRef.current) {
          try {
            slideRef.current.scrollToIndex({ index: nextIndex, animated: true });
          } catch (e) {}
        }
        return nextIndex;
      });
    }, 3500);
    return () => clearInterval(timer);
  }, [carouselWidth]);

  const [activeSegment, setActiveSegment] = useState('upcoming');

  const [completedClasses, setCompletedClasses] = useState([1, 2, 3]);

  const [modalType, setModalType] = useState(null);

  const toggleClass = (classNum) => {
    if (completedClasses.includes(classNum)) {
      setCompletedClasses(completedClasses.filter((c) => c !== classNum));
    } else {
      setCompletedClasses([...completedClasses, classNum]);
    }
  };

  const studentName = user?.name || 'Dharmi Patel';
  const firstName = studentName.split(' ')[0];
  const studentId = user?.rollNumber || '17081010086';
  const gpa = user?.gpa || '8.92';
  const sks = user?.sks || '24';
  const semester = user?.semester ? `0${user.semester}` : '06';

  const ALMA_ATA_SERVICES = [
    { id: 'results', label: 'Academic Result', icon: 'file-text', color: '#3B82F6', bg: '#EFF6FF', action: () => onNavigateTab?.('academics') },
    { id: 'transkrip', label: 'Grade Card', icon: 'award', color: '#10B981', bg: '#ECFDF5', action: () => onNavigateTab?.('academics') },
    { id: 'jadwal', label: 'Time Table', icon: 'calendar', color: '#06B6D4', bg: '#ECFEFF', action: () => setActiveSegment('routine') },
    { id: 'berita', label: 'Campus News', icon: 'bell', color: '#F59E0B', bg: '#FFFBEB', action: () => onNavigateTab?.('events') },
    { id: 'pembayaran', label: 'Fee Status', icon: 'credit-card', color: '#16A36A', bg: '#E8F5EE', action: () => setModalType('payment') },
    { id: 'buku', label: 'Course Notes', icon: 'book-open', color: '#8B5CF6', bg: '#F5F3FF', action: () => onNavigateTab?.('notes') },
    { id: 'presensi', label: 'Attendance', icon: 'check-circle', color: '#EC4899', bg: '#FDF2F8', action: () => setModalType('attendance') },
    { id: 'lainnya', label: 'All Services', icon: 'grid', color: '#6366F1', bg: '#EEF2FF', action: () => onNavigateTab?.('explore') },
  ];

  const SYLLABUS_CHAPTERS = [
    { id: 1, chapter: 'Module 1', title: 'Machine Learning Foundations', lessons: '8 Topics', status: 'completed' },
    { id: 2, chapter: 'Module 2', title: 'Deep Neural Networks & Backprop', lessons: '10 Topics', status: 'completed' },
    { id: 3, chapter: 'Module 3', title: 'Convolutional & Recurrent Nets', lessons: '8 Topics', status: 'active' },
    { id: 4, chapter: 'Module 4', title: 'Cloud Native Microservices Architecture', lessons: '10 Topics', status: 'upcoming' },
    { id: 5, chapter: 'Module 5', title: 'Compiler Code Generation & Optimization', lessons: '12 Topics', status: 'upcoming' },
  ];

  const ROUTINE_CLASSES = [
    { time: '10:00 AM - 10:50 AM', room: 'Block C - Room 302', subject: 'Machine Learning', topic: 'Backpropagation & Gradient Descent', teacher: 'Dr. Rajesh Sharma', color: '#16A36A' },
    { time: '11:00 AM - 12:30 PM', room: 'Lab C-104', subject: 'Web Technologies & Cloud Native', topic: 'Docker Containers & Kubernetes Deployments', teacher: 'Prof. Harsh Patel', color: '#2563EB' },
    { time: '02:00 PM - 03:30 PM', room: 'Block C - Room 201', subject: 'Compiler Design', topic: 'LR Parsing Tables & Syntax Trees', teacher: 'Prof. Nidhi Shah', color: '#7C3AED' },
  ];

  const RECENT_NOTICES = [
    {
      id: 1,
      badge: 'Academic Notice',
      badgeColor: '#EF4444',
      badgeBg: '#FEE2E2',
      title: 'Mid-Semester Examination Schedule for Semester 6 Announced',
      date: '19 Nov 2026',
      readTime: '3 min read',
    },
    {
      id: 2,
      badge: 'Tech Fest',
      badgeColor: '#16A36A',
      badgeBg: '#DCFCE7',
      title: 'Swaminarayan University Annual Tech Fest 2026 Registration Open',
      date: '14 Nov 2026',
      readTime: '5 min read',
    },
    {
      id: 3,
      badge: 'Placement Cell',
      badgeColor: '#F59E0B',
      badgeBg: '#FEF3C7',
      title: 'Campus Placement Readiness & Mock Interviews by Placement Cell',
      date: '10 Nov 2026',
      readTime: '2 min read',
    },
  ];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: isDark ? '#0F172A' : '#F8FAFC' }]}
      contentContainerStyle={[styles.contentContainer, isDesktop && styles.desktopContainer]}
      showsVerticalScrollIndicator={false}
    >

      <View style={styles.topGreetingBar}>
        <View style={styles.greetingLeft}>
          <View style={styles.avatarCircle}>
            {user?.photoUrl ? (
              <Image source={{ uri: user.photoUrl }} style={styles.avatarImg} />
            ) : (
              <Text style={styles.avatarInitial}>{firstName.charAt(0)}</Text>
            )}
            <View style={styles.onlineBadge} />
          </View>
          <View style={styles.greetingTextCol}>
            <Text style={[styles.greetingSub, { color: isDark ? '#94A3B8' : '#64748B' }]}>
              Good Morning,
            </Text>
            <Text style={[styles.greetingName, { color: isDark ? '#F8FAFC' : '#172B4D' }]}>
              {studentName}
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.carouselContainer, { width: carouselWidth }]}>
        <FlatList
          ref={slideRef}
          data={CAROUSEL_SLIDES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          onMomentumScrollEnd={(e) => {
            const newIndex = Math.round(e.nativeEvent.contentOffset.x / carouselWidth);
            if (newIndex >= 0 && newIndex < CAROUSEL_SLIDES.length) {
              setCurrentSlideIndex(newIndex);
            }
          }}
          renderItem={({ item }) => (
            <View style={[styles.slideCard, { width: carouselWidth }]}>
              <Image source={item.image} style={styles.slideImage} resizeMode="cover" />
              <View style={styles.slideOverlay}>
                <View style={[styles.slideBadge, { backgroundColor: item.badgeBg }]}>
                  <Text style={styles.slideBadgeText}>{item.tag}</Text>
                </View>
                <Text style={styles.slideTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.slideSubtitle} numberOfLines={2}>{item.subtitle}</Text>
              </View>
            </View>
          )}
        />

        <View style={styles.dotsRow}>
          {CAROUSEL_SLIDES.map((_, idx) => (
            <TouchableOpacity
              key={idx}
              onPress={() => {
                setCurrentSlideIndex(idx);
                slideRef.current?.scrollToIndex({ index: idx, animated: true });
              }}
              style={[
                styles.dot,
                currentSlideIndex === idx ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      </View>

      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[
            styles.segmentPill,
            activeSegment === 'upcoming' && styles.segmentPillActive,
          ]}
          onPress={() => setActiveSegment('upcoming')}
        >
          <Text
            style={[
              styles.segmentText,
              activeSegment === 'upcoming' && styles.segmentTextActive,
            ]}
          >
            Upcoming class
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.segmentPill,
            activeSegment === 'syllabus' && styles.segmentPillActive,
          ]}
          onPress={() => setActiveSegment('syllabus')}
        >
          <Text
            style={[
              styles.segmentText,
              activeSegment === 'syllabus' && styles.segmentTextActive,
            ]}
          >
            My Syllabus
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.segmentPill,
            activeSegment === 'routine' && styles.segmentPillActive,
          ]}
          onPress={() => setActiveSegment('routine')}
        >
          <Text
            style={[
              styles.segmentText,
              activeSegment === 'routine' && styles.segmentTextActive,
            ]}
          >
            Routine
          </Text>
        </TouchableOpacity>
      </View>

      {activeSegment !== 'syllabus' && (
        <View style={[styles.activeClassCard, { backgroundColor: isDark ? '#1E293B' : '#FFFFFF', borderColor: isDark ? '#334155' : '#E2E8F0' }]}>
          <View style={styles.classTimeRow}>
            <View style={styles.greenTimeBadge}>
              <Icon name="clock" size={14} color="#16A36A" />
            </View>
            <View style={{ marginLeft: 10 }}>
              <Text style={[styles.classRoomText, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>Class 10 - C</Text>
              <Text style={[styles.classTimeText, { color: isDark ? '#94A3B8' : '#64748B' }]}>10:00 AM - 10:45 AM</Text>
            </View>
          </View>

          <View style={styles.classTopicRow}>
            <View style={styles.greenBookBadge}>
              <Icon name="book" size={14} color="#16A36A" />
            </View>
            <View style={{ marginLeft: 10 }}>
              <Text style={[styles.classSubjectText, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>Higher Math</Text>
              <Text style={[styles.classChapterText, { color: isDark ? '#94A3B8' : '#64748B' }]}>Chapter 7: Infinite series</Text>
            </View>
          </View>
        </View>
      )}

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: isDark ? '#F8FAFC' : '#172B4D' }]}>
          Academic Services
        </Text>
        <TouchableOpacity onPress={() => onNavigateTab?.('explore')}>
          <Text style={styles.sectionLink}>View All</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.serviceGrid}>
        {ALMA_ATA_SERVICES.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.serviceItem}
            onPress={item.action}
            activeOpacity={0.75}
          >
            <View style={[styles.serviceIconCircle, { backgroundColor: item.bg }]}>
              <Icon name={item.icon} size={22} color={item.color} />
            </View>
            <Text style={[styles.serviceLabel, { color: isDark ? '#E2E8F0' : '#172B4D' }]} numberOfLines={1}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <View style={styles.syllabusOverviewBadge}>
          <Text style={styles.syllabusOverviewText}>Syllabus overview</Text>
        </View>
        <TouchableOpacity onPress={() => onNavigateTab?.('academics')}>
          <Text style={styles.sectionLink}>Full Syllabus →</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.syllabusCard, { backgroundColor: isDark ? '#1E293B' : '#FFFFFF', borderColor: isDark ? '#334155' : '#E2E8F0' }]}>
        {SYLLABUS_CHAPTERS.map((item, index) => {
          const isLast = index === SYLLABUS_CHAPTERS.length - 1;
          const isDone = item.status === 'completed';
          const isActive = item.status === 'active';

          return (
            <View key={item.id} style={styles.syllabusRow}>

              <View style={styles.timelineCol}>
                <View
                  style={[
                    styles.timelineDot,
                    isDone && styles.timelineDotDone,
                    isActive && styles.timelineDotActive,
                  ]}
                />
                {!isLast && (
                  <View
                    style={[
                      styles.timelineLine,
                      isDone ? styles.timelineLineDone : styles.timelineLinePending,
                    ]}
                  />
                )}
              </View>

              <TouchableOpacity
                style={styles.chapterContent}
                onPress={() => onNavigateTab?.('academics')}
                activeOpacity={0.7}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.chapterName, { color: isDark ? '#F8FAFC' : '#172B4D' }]}>
                    {item.chapter}
                  </Text>
                  <Text style={[styles.chapterTitle, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                    {item.title}  •  <Text style={{ color: '#16A36A' }}>{item.lessons}</Text>
                  </Text>
                </View>
                <Icon name="arrow-right" size={16} color={isDark ? '#64748B' : '#94A3B8'} />
              </TouchableOpacity>
            </View>
          );
        })}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: isDark ? '#F8FAFC' : '#172B4D' }]}>
          Latest Campus Updates
        </Text>
        <TouchableOpacity onPress={() => onNavigateTab?.('events')}>
          <Text style={styles.sectionLink}>View All</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.noticesList}>
        {RECENT_NOTICES.map((n) => (
          <TouchableOpacity
            key={n.id}
            style={[styles.noticeCard, { backgroundColor: isDark ? '#1E293B' : '#FFFFFF', borderColor: isDark ? '#334155' : '#E2E8F0' }]}
            onPress={() => onNavigateTab?.('events')}
            activeOpacity={0.8}
          >
            <View style={styles.noticeHeaderRow}>
              <View style={[styles.noticeBadge, { backgroundColor: n.badgeBg }]}>
                <Text style={[styles.noticeBadgeText, { color: n.badgeColor }]}>{n.badge}</Text>
              </View>
              <Icon name="bookmark" size={16} color={isDark ? '#64748B' : '#94A3B8'} />
            </View>
            <Text style={[styles.noticeTitle, { color: isDark ? '#F8FAFC' : '#172B4D' }]}>
              {n.title}
            </Text>
            <View style={styles.noticeFooterRow}>
              <Text style={styles.noticeDate}>{n.date}</Text>
              <Text style={styles.noticeDate}>•  {n.readTime}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {modalType && (
        <Modal visible={true} transparent={true} animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalBox, { backgroundColor: isDark ? '#1E293B' : '#FFFFFF' }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: isDark ? '#F8FAFC' : '#172B4D' }]}>
                  {modalType === 'transcript' ? '📜 Official Transcript' : modalType === 'payment' ? '💳 Fee Payment Status' : '✅ Attendance Summary'}
                </Text>
                <TouchableOpacity onPress={() => setModalType(null)}>
                  <Icon name="x" size={20} color={isDark ? '#94A3B8' : '#64748B'} />
                </TouchableOpacity>
              </View>

              {modalType === 'transcript' && (
                <View style={styles.modalBody}>
                  <Text style={[styles.modalText, { color: isDark ? '#E2E8F0' : '#172B4D' }]}>
                    First Class Distinction: SGPA {gpa} with {sks} completed credit units in Semester 6.
                  </Text>
                  <TouchableOpacity
                    style={styles.modalPrimaryBtn}
                    onPress={() => {
                      setModalType(null);
                      if (Platform.OS === 'web') window.alert('Transcript PDF downloaded to device storage.');
                      else Alert.alert('Downloaded', 'Transcript PDF saved to downloads.');
                    }}
                  >
                    <Text style={styles.modalPrimaryBtnText}>Download Official PDF</Text>
                  </TouchableOpacity>
                </View>
              )}

              {modalType === 'payment' && (
                <View style={styles.modalBody}>
                  <View style={styles.paymentStatusBadge}>
                    <Icon name="check-circle" size={16} color="#16A36A" />
                    <Text style={styles.paymentStatusText}>All Semester 6 Tuition Fees PAID</Text>
                  </View>
                  <Text style={[styles.modalText, { color: isDark ? '#94A3B8' : '#64748B', marginTop: 10 }]}>
                    Virtual Account No: 880917081010086. No outstanding financial holds on exam registration.
                  </Text>
                  <TouchableOpacity style={styles.modalPrimaryBtn} onPress={() => setModalType(null)}>
                    <Text style={styles.modalPrimaryBtnText}>Done</Text>
                  </TouchableOpacity>
                </View>
              )}

              {modalType === 'attendance' && (
                <View style={styles.modalBody}>
                  <Text style={[styles.modalText, { color: isDark ? '#E2E8F0' : '#172B4D' }]}>
                    Overall Attendance: <Text style={{ color: '#16A36A', fontWeight: '800' }}>94.2%</Text>
                  </Text>
                  <Text style={[styles.modalText, { color: isDark ? '#94A3B8' : '#64748B', marginTop: 6 }]}>
                    Attended 51 of 54 conducted sessions. Qualified to sit for upcoming semester examinations.
                  </Text>
                  <TouchableOpacity style={styles.modalPrimaryBtn} onPress={() => setModalType(null)}>
                    <Text style={styles.modalPrimaryBtnText}>Close</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </Modal>
      )}
    </ScrollView>
  );
}

export const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
  desktopContainer: {
    maxWidth: 820,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: 24,
  },

  carouselContainer: {
    height: 195,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    position: 'relative',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  slideCard: {
    height: 195,
    position: 'relative',
    justifyContent: 'flex-end',
  },
  slideImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  slideOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.48)',
    padding: 18,
    justifyContent: 'flex-end',
  },
  slideBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  slideBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  slideTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  slideSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  dotsRow: {
    position: 'absolute',
    bottom: 12,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 20,
    backgroundColor: '#16A36A',
  },
  dotInactive: {
    width: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },

  topGreetingBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greetingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#16A36A',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginRight: 12,
  },
  avatarImg: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatarInitial: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  onlineBadge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22C55E',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  greetingTextCol: {},
  greetingSub: {
    fontSize: 12,
    fontWeight: '500',
  },
  greetingName: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    position: 'absolute',
    top: 9,
    right: 9,
  },

  almaAtaCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#172B4D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  studentIdRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  studentCardName: {
    fontSize: 16,
    fontWeight: '700',
  },
  studentCardId: {
    fontSize: 12,
    marginTop: 2,
  },
  activeStatusPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeStatusText: {
    color: '#16A36A',
    fontSize: 11,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 12,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 4,
  },
  statVal: {
    fontSize: 18,
    fontWeight: '800',
  },
  statDivider: {
    width: 1,
    height: 28,
  },

  darkBanner: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
  },
  darkBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  bookIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(22, 163, 106, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  darkBannerTextCol: {},
  darkBannerTitle: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '700',
  },
  darkBannerSub: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  classPillsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  classCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  classCircleDone: {
    backgroundColor: '#16A36A',
  },
  classCirclePending: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  classCircleText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  },

  segmentContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  segmentPill: {
    backgroundColor: '#F1F5F9',
  },
  segmentPillActive: {
    backgroundColor: '#E8F5EE',
    borderWidth: 1,
    borderColor: '#16A36A',
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  segmentTextActive: {
    color: '#16A36A',
    fontWeight: '700',
  },

  activeClassCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  classTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  greenTimeBadge: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: 'rgba(22, 163, 106, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  classRoomText: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '700',
  },
  classTimeText: {
    color: '#64748B',
    fontSize: 11,
  },
  classTopicRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greenBookBadge: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: 'rgba(22, 163, 106, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  classSubjectText: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '700',
  },
  classChapterText: {
    color: '#64748B',
    fontSize: 11,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  sectionLink: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16A36A',
  },

  serviceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  serviceItem: {
    width: '23%',
    alignItems: 'center',
    marginBottom: 14,
  },
  serviceIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  serviceLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },

  syllabusOverviewBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  syllabusOverviewText: {
    color: '#16A36A',
    fontSize: 12,
    fontWeight: '700',
  },
  syllabusCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  syllabusRow: {
    flexDirection: 'row',
  },
  timelineCol: {
    alignItems: 'center',
    width: 22,
    marginRight: 10,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#CBD5E1',
    marginTop: 4,
  },
  timelineDotDone: {
    backgroundColor: '#16A36A',
  },
  timelineDotActive: {
    backgroundColor: '#16A36A',
    borderWidth: 2,
    borderColor: '#DCFCE7',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginVertical: 4,
  },
  timelineLineDone: {
    backgroundColor: '#16A36A',
  },
  timelineLinePending: {
    backgroundColor: '#E2E8F0',
  },
  chapterContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 16,
  },
  chapterName: {
    fontSize: 13,
    fontWeight: '700',
  },
  chapterTitle: {
    fontSize: 11,
    marginTop: 2,
  },

  noticesList: {
    gap: 12,
    marginBottom: 20,
  },
  noticeCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  noticeHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  noticeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  noticeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  noticeTitle: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
    marginBottom: 8,
  },
  noticeFooterRow: {
    flexDirection: 'row',
    gap: 6,
  },
  noticeDate: {
    fontSize: 11,
    color: '#94A3B8',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 18,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  modalBody: {
    marginTop: 4,
  },
  modalText: {
    fontSize: 13,
    lineHeight: 19,
  },
  modalPrimaryBtn: {
    backgroundColor: '#16A36A',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 18,
  },
  modalPrimaryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  paymentStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#DCFCE7',
    padding: 10,
    borderRadius: 10,
  },
  paymentStatusText: {
    color: '#16A36A',
    fontSize: 12,
    fontWeight: '700',
  },
});


export default HomeScreen;