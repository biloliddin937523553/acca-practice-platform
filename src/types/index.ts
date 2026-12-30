export type QuestionType = 'mcq' | 'numeric';

export interface NumericSpec {
  /** The correct value. */
  answer: number;
  /** Absolute tolerance accepted when marking. */
  tolerance: number;
  prefix?: string;
  suffix?: string;
  /** Decimal places used when showing the correct answer. */
  decimals?: number;
}

export interface Chapter {
  /** Syllabus sub-topic code, e.g. "A1" or "B3". */
  id: string;
  /** Sub-topic title from the ACCA syllabus. */
  title: string;
}

export interface Question {
  id: string;
  paperId: string;
  topicId: string;
  /** Optional chapter (numbered sub-topic) inside the topic. */
  chapterId?: string;
  type: QuestionType;
  prompt: string;
  /** MCQ only: exactly four options. */
  options?: string[];
  /** MCQ only: zero-based index of the correct option. */
  correctOption?: number;
  /** Numeric only. */
  numeric?: NumericSpec;
  explanation: string;
  /** Short tag shown on the question, e.g. "IAS 16". */
  standard?: string;
  /** Exam section for papers that use the real section structure. */
  section?: 'A' | 'B' | 'C';
  /** Marks for this question in the real exam mock. */
  marks?: number;
  /** Case study identifier for Section B objective-test cases. */
  caseId?: string;
  /** Short case title shown with Section B items. */
  caseTitle?: string;
  /** Shared scenario for all items in a Section B case. */
  caseScenario?: string;
  /** Tax year shown on questions where rates apply, e.g. "2026/27". */
  taxYear?: string;
}

/** A Section C written question with a model answer for self-marking. */
export interface WrittenQuestion {
  id: string;
  paperId: string;
  topicId: string;
  chapterId?: string;
  section: 'C';
  marks: number;
  title: string;
  prompt: string;
  modelAnswer: string;
  taxYear?: string;
}

/** The real exam mock structure for a paper (sections, marks and time). */
export interface RealMockSpec {
  route: string;
  label: string;
  description: string;
  timeMinutes: number;
  totalMarks: number;
  sectionAQuestions: number;
  sectionACaseCount: number;
  sectionACaseItems: number;
}

export interface Topic {
  id: string;
  paperId: string;
  /** Syllabus area letter, e.g. "A". */
  area?: string;
  title: string;
  shortTitle: string;
  description: string;
  accent: string;
  /** Numbered chapters (syllabus sub-topics) under this topic. */
  chapters?: Chapter[];
}

export interface Paper {
  id: string;
  code: string;
  name: string;
  shortName: string;
  description: string;
  examNote: string;
  /** Tax year used by the paper, e.g. "2026/27". */
  taxYear?: string;
  /** Short note about the rates source shown on the practice pages. */
  ratesNote?: string;
  topics: Topic[];
  questions: Question[];
  /** Written Section C questions for the real exam mock, when the paper has them. */
  writtenQuestions?: WrittenQuestion[];
  /** Real exam mock specification, when the paper has a full exam mock. */
  realMock?: RealMockSpec;
}

export type AttemptMode = 'practice' | 'mock' | 'review';

export interface AttemptAnswer {
  questionId: string;
  /** MCQ: option index as a string. Numeric: the learner's input. Null if skipped. */
  selectedAnswer: string | null;
  isCorrect: boolean;
  /** True when the learner marked the question as "Guessed / not sure". */
  guessed?: boolean;
  /** Written Section C answers: marks the learner awarded themselves. */
  awardedMarks?: number;
  /** Written Section C answers: maximum marks available. */
  maxMarks?: number;
  /** True for self-marked written Section C answers. */
  isWritten?: boolean;
}

export interface Attempt {
  id: string;
  paperId: string;
  mode: AttemptMode;
  topicId: string | null;
  startedAt: string;
  completedAt: string;
  score: number;
  total: number;
  durationSeconds: number;
  answers: AttemptAnswer[];
}

export interface AttemptInput {
  paperId: string;
  mode: AttemptMode;
  topicId: string | null;
  startedAt: string;
  completedAt: string;
  score: number;
  total: number;
  durationSeconds: number;
  answers: AttemptAnswer[];
  /** When true, the review list was already updated answer by answer. */
  skipReviewUpdate?: boolean;
}

export interface ReviewItem {
  paperId: string;
  questionId: string;
  wrongCount: number;
  lastWrongAt: string;
  /** True when the item is in the list because the learner marked it as not sure. */
  guessed?: boolean;
}

/** Latest saved answer for one question, used for live progress before a session ends. */
export interface QuestionProgressEntry {
  paperId: string;
  questionId: string;
  topicId: string | null;
  selectedAnswer: string | null;
  isCorrect: boolean;
  guessed?: boolean;
  answeredAt: string;
}

export interface ChatMessage {
  id: string;
  groupId: string;
  userId: string;
  authorName: string;
  body: string;
  createdAt: string;
  isMe: boolean;
  attachmentId?: string | null;
  attachment?: AttachmentInfo | null;
  replyToId?: string | null;
  replyToBody?: string | null;
  replyToAuthor?: string | null;
  editedAt?: string | null;
  reactions?: Array<{ userId: string; emoji: string; createdAt: string }>;
  myReaction?: string | null;
}

export interface ClassGroup {
  id: string;
  name: string;
  joinCode: string;
  createdBy: string;
}

export interface ClassMemberSummary {
  userId: string;
  displayName: string;
  isMe: boolean;
  latestAttempt: {
    score: number;
    total: number;
    mode: AttemptMode;
    completedAt: string;
  } | null;
  /** Latest TX-UK result (the leaderboard shows FR and TX-UK side by side). */
  latestTxAttempt?: {
    score: number;
    total: number;
    mode: AttemptMode;
    completedAt: string;
  } | null;
}

export type UserRole = 'user' | 'admin';

export interface ClassRules {
  body: string;
  updatedAt: string | null;
}

/** An emoji reaction on a direct message. */
export interface MessageReaction {
  messageId: string;
  userId: string;
  emoji: string;
  createdAt: string;
}

/** Group conversation metadata. */
export interface GroupInfo {
  conversationId: string;
  name: string;
  description: string | null;
  avatarUrl: string | null;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
  memberCount: number;
  participants: GroupParticipant[];
}

/** A participant in a group conversation. */
export interface GroupParticipant {
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  role: 'admin' | 'member';
}

/** A sticker from the catalog. */
export interface Sticker {
  id: string;
  emoji: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
}

/** Direct messaging types (Telegram-style 1:1 conversations). */

export interface Conversation {
  id: string;
  type: 'direct' | 'group';
  createdAt: string;
  updatedAt: string;
  participants: ConversationParticipant[];
  lastMessage?: DirectMessage | null;
  unreadCount?: number;
  partnerName?: string | null;
  partnerAvatarUrl?: string | null;
  groupInfo?: GroupInfo | null;
  isPinned?: boolean;
  isArchived?: boolean;
  isMuted?: boolean;
}

export interface ConversationParticipant {
  conversationId: string;
  userId: string;
  joinedAt: string;
  role: 'admin' | 'member';
  isMuted?: boolean;
  mutedUntil?: string | null;
}

/** A resolved direct-message attachment (signed URL + file info). */
export interface AttachmentInfo {
  url: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
}

export interface DirectMessage {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  attachmentId?: string | null;
  replyToId?: string | null;
  /** Resolved attachment metadata (signed URL). Present when attachmentId exists. */
  attachment?: AttachmentInfo | null;
  createdAt: string;
  editedAt?: string | null;
}

export interface MessageAttachment {
  id: string;
  conversationId: string;
  senderId: string;
  storagePath: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  createdAt: string;
  publicUrl?: string | null;
}

export interface MessageReadReceipt {
  messageId: string;
  userId: string;
  readAt: string;
}

/** A user in the directory, with profile info for starting a chat. */
export interface ChatUser {
  id: string;
  displayName: string;
  email: string | null;
  avatarUrl: string | null;
  role: string | null;
  isBanned: boolean | null;
  isOnline?: boolean;
  lastSeenAt?: string | null;
  sharesChat?: boolean;
}

/** Extended profile with avatar URL. */
export interface ProfileRow {
  id: string;
  display_name: string | null;
  email: string | null;
  avatar_url: string | null;
  role: string | null;
  banned: boolean | null;
  ban_reason: string | null;
  created_at?: string | null;
}

/** A private admin note on a user account. */
export interface AdminNote {
  id: string;
  userId: string;
  adminId: string;
  adminEmail: string | null;
  note: string;
  createdAt: string;
  updatedAt: string;
}

/** System health / statistics snapshot. */
export interface SystemStats {
  totalAccounts: number;
  activeAccounts: number;
  bannedAccounts: number;
  adminAccounts: number;
  totalGroups: number;
  totalMessages: number;
  totalAttempts: number;
  avgScorePct: number | null;
  storageBytes: number | null;
}

/** A direct message visible to admins, with sender and recipient details. */
export interface AdminDirectMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderEmail: string;
  recipientId: string;
  recipientName: string;
  recipientEmail: string;
  body: string;
  createdAt: string;
}

/** A message report submitted by a user for moderation. */
export interface MessageReport {
  id: string;
  messageId: string;
  messageType: 'class' | 'direct';
  reporterId: string;
  reporterName: string;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  adminId: string | null;
  adminAction: 'delete_message' | 'mute_sender' | 'dismiss' | null;
  resolvedAt: string | null;
  createdAt: string;
}
