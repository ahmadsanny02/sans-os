import { pgTable, text, uuid, timestamp, integer, boolean, index, uniqueIndex } from "drizzle-orm/pg-core"
import { relations, sql } from "drizzle-orm"

// 1. Profiles (user info linked to Supabase Auth.users)
export const profiles = pgTable("profiles", {
  id: text("id").primaryKey(), // references auth.users.id
  fullName: text("full_name"),
  avatarUrl: text("avatar_url"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}).enableRLS()

// 2. Habits (Metadata for tracked habits)
export const habits = pgTable("habits", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  category: text("category").default("General"), // e.g. Health, Work, Mind, Finance
  subCategory: text("sub_category"),
  frequency: text("frequency").default("daily").notNull(), // daily, weekly, or specific days
  orderIndex: integer("order_index").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_habits_user").on(t.userId),
]).enableRLS()

// 3. Habit Logs (Individual check-ins)
export const habitLogs = pgTable("habit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  habitId: uuid("habit_id")
    .references(() => habits.id, { onDelete: "cascade" })
    .notNull(),
  date: text("date").notNull(), // timezone-independent ISO string "YYYY-MM-DD"
  status: text("status").default("completed").notNull(), // completed, missed
  notes: text("notes"),
  loggedAt: timestamp("logged_at").defaultNow().notNull(),
}, (t) => [
  index("idx_habit_logs_user_date").on(t.userId, t.date),
  uniqueIndex("idx_habit_logs_user_habit_date").on(t.userId, t.habitId, t.date),
  index("idx_habit_logs_habit").on(t.habitId),
]).enableRLS()

// Relations for Habits & Logs
export const habitsRelations = relations(habits, ({ many }) => ({
  logs: many(habitLogs),
}))

export const habitLogsRelations = relations(habitLogs, ({ one }) => ({
  habit: one(habits, {
    fields: [habitLogs.habitId],
    references: [habits.id],
  }),
}))

// 4. Reading Journal (Rating/Review conditionally rendered based on status === 'Completed')
export const readingJournal = pgTable("reading_journal", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  status: text("status").default("To Read").notNull(), // To Read, Reading, Completed
  rating: integer("rating"), // nullable (1-5)
  review: text("review"), // nullable
  currentProgress: text("current_progress"), // progress when status is Reading
  finishedAt: timestamp("finished_at"), // set when status goes to Completed
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_reading_journal_user").on(t.userId),
]).enableRLS()

// 4.1 Reading Progress Logs (History of reading progress updates)
export const readingProgressLogs = pgTable("reading_progress_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  bookId: uuid("book_id")
    .references(() => readingJournal.id, { onDelete: "cascade" })
    .notNull(),
  progress: text("progress").notNull(), // e.g. "Hal. 150" or "+30 Hal"
  notes: text("notes"), // optional note or key takeaways for this session
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_reading_progress_book").on(t.bookId),
  index("idx_reading_progress_user").on(t.userId),
]).enableRLS()

// Relations for Reading Journal & Progress Logs
export const readingJournalRelations = relations(readingJournal, ({ many }) => ({
  progressLogs: many(readingProgressLogs),
}))

export const readingProgressLogsRelations = relations(readingProgressLogs, ({ one }) => ({
  book: one(readingJournal, {
    fields: [readingProgressLogs.bookId],
    references: [readingJournal.id],
  }),
}))

// 5. Vision Board (Drag-and-drop custom offset coordinates)
export const visionBoardItems = pgTable("vision_board_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  type: text("type").default("image").notNull(), // image, text
  content: text("content").notNull(), // Image URL or Text content
  xOffset: integer("x_offset").default(0).notNull(), // Drag coordinates X
  yOffset: integer("y_offset").default(0).notNull(), // Drag coordinates Y
  width: integer("width").default(200),
  height: integer("height").default(200),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_vision_board_user").on(t.userId),
]).enableRLS()

// 6. Timetable Blocks (Daily schedule timeline with custom duration bounds)
export const timetableBlocks = pgTable("timetable_blocks", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  dayOfWeek: integer("day_of_week").notNull(), // 0 = Sunday, 1 = Monday, etc.
  startTime: text("start_time").notNull(), // e.g. "08:30"
  endTime: text("end_time").notNull(), // e.g. "10:00"
  title: text("title").notNull(),
  category: text("category").default("General"), // Work, Health, Leisure, Study
  subCategory: text("sub_category"),
  color: text("color").default("blue"), // css class or hex color
  date: text("date"), // YYYY-MM-DD for one-off custom blocks (null for everyday fixed)
  isTodo: boolean("is_todo").default(false).notNull(),
  link: text("link"),
  location: text("location"),
  googleEventId: text("google_event_id"),
  googleCalendarId: text("google_calendar_id"),
  googleEtag: text("google_etag"),
  syncSource: text("sync_source").default("sansos").notNull(), // sansos | google
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_timetable_user_day").on(t.userId, t.dayOfWeek),
  uniqueIndex("idx_timetable_user_google_event")
    .on(t.userId, t.googleEventId)
    .where(sql`${t.googleEventId} is not null`),
]).enableRLS()

// 6.5 Timetable Sub-Schedules (Nested breakdown of daily schedule blocks)
export const timetableSubSchedules = pgTable("timetable_sub_schedules", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  timetableBlockId: uuid("timetable_block_id")
    .references(() => timetableBlocks.id, { onDelete: "cascade" })
    .notNull(),
  title: text("title").notNull(),
  startTime: text("start_time"), // e.g. "08:00"
  endTime: text("end_time"), // e.g. "08:30"
  completed: boolean("completed").default(false).notNull(),
  completedDate: text("completed_date"), // YYYY-MM-DD
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_timetable_sub_block").on(t.timetableBlockId),
]).enableRLS()

// Relations for Timetable Blocks & Sub-Schedules
export const timetableBlocksRelations = relations(timetableBlocks, ({ many }) => ({
  subSchedules: many(timetableSubSchedules),
}))

export const timetableSubSchedulesRelations = relations(timetableSubSchedules, ({ one }) => ({
  timetableBlock: one(timetableBlocks, {
    fields: [timetableSubSchedules.timetableBlockId],
    references: [timetableBlocks.id],
  }),
}))


// 7. Priorities (Top 5 priorities supporting rollover logic)
export const priorities = pgTable("priorities", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  date: text("date").notNull(), // timezone-independent ISO string "YYYY-MM-DD"
  text: text("text").notNull(),
  category: text("category").default("General").notNull(),
  subCategory: text("sub_category"),
  orderIndex: integer("order_index").notNull(), // 0 to 4 (Top 5)
  completed: boolean("completed").default(false).notNull(),
  rolloverCount: integer("rollover_count").default(0).notNull(), // keeps track of rollovers
  link: text("link"),
  location: text("location"),
  timetableBlockId: uuid("timetable_block_id").references(() => timetableBlocks.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_priorities_user_date").on(t.userId, t.date),
  index("idx_priorities_timetable_block").on(t.timetableBlockId),
]).enableRLS()

// 8. Vocabulary Logs (Language learning)
export const vocabularyLogs = pgTable("vocabulary_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  word: text("word").notNull(),
  partOfSpeech: text("part_of_speech").notNull(), // e.g., noun, verb, adjective, adverb
  definition: text("definition").notNull(),
  translation: text("translation").notNull(),
  exampleSentence: text("example_sentence"),
  masteryLevel: integer("mastery_level").default(1).notNull(), // scale 1-5
  memorized: boolean("memorized").default(false).notNull(),
  autoTranslation: text("auto_translation"),
  v1: text("v1"),
  v2: text("v2"),
  v3: text("v3"),
  vIng: text("v_ing"),
  v1Translation: text("v1_translation"),
  v2Translation: text("v2_translation"),
  v3Translation: text("v3_translation"),
  vIngTranslation: text("v_ing_translation"),
  langDirection: text("lang_direction").default("en-id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  memorizedAt: timestamp("memorized_at"),
}, (t) => [
  index("idx_vocab_user").on(t.userId),
  uniqueIndex("idx_vocab_user_word").on(t.userId, sql`lower(trim(${t.word}))`),
]).enableRLS()

// 8.1 Formulas (Master data untuk rumus tata bahasa)
export const formulas = pgTable("formulas", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  formula: text("formula").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_formulas_user").on(t.userId),
]).enableRLS()

// 8.2 Writing Logs (Sentence practice logs)
export const writingLogs = pgTable("writing_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  vocabId: uuid("vocab_id"), // Nullable link to vocabulary log
  vocabWord: text("vocab_word"), // Store word text directly for quick access
  sentenceType: text("sentence_type"), // 'Positive', 'Negative', 'Interrogative'
  englishSentence: text("english_sentence").notNull(),
  indonesianTranslation: text("indonesian_translation").notNull(),
  autoTranslation: text("auto_translation"),
  formulaId: uuid("formula_id").references(() => formulas.id, { onDelete: "set null" }),
  formula: text("formula"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_writing_logs_user").on(t.userId),
  index("idx_writing_logs_vocab").on(t.vocabId),
]).enableRLS()

// 8.3 Dialogue Logs (Q&A Dialogue practice logs)
export const dialogueLogs = pgTable("dialogue_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  vocabId: uuid("vocab_id").references(() => vocabularyLogs.id, { onDelete: "cascade" }),
  vocabWord: text("vocab_word"),
  englishQuestion: text("english_question").notNull(),
  indonesianQuestion: text("indonesian_question").notNull(),
  englishAnswer: text("english_answer").notNull(),
  indonesianAnswer: text("indonesian_answer").notNull(),
  autoTranslationQuestion: text("auto_translation_question"),
  autoTranslationAnswer: text("auto_translation_answer"),
  formulaId: uuid("formula_id").references(() => formulas.id, { onDelete: "set null" }),
  formula: text("formula"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_dialogue_logs_user").on(t.userId),
  index("idx_dialogue_logs_vocab").on(t.vocabId),
]).enableRLS()

// 9. Projects (Hierarchical project tracking)
export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").default("General").notNull(),
  subCategory: text("sub_category"),
  status: text("status").default("Planning").notNull(), // Planning, In Progress, On Hold, Completed
  priority: text("priority").default("Medium").notNull(), // Low, Medium, High
  deadline: timestamp("deadline"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_projects_user").on(t.userId),
]).enableRLS()

// 10. Project Tasks (Hierarchical child relation)
export const projectTasks = pgTable("project_tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  projectId: uuid("project_id")
    .references(() => projects.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  status: text("status").default("Planning").notNull(), // Planning, In Progress, On Hold, Completed
  completed: boolean("completed").default(false).notNull(),
  priority: text("priority").default("Medium").notNull(), // Low, Medium, High
  deadline: timestamp("deadline"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_project_tasks_project").on(t.projectId),
  index("idx_project_tasks_user").on(t.userId),
]).enableRLS()

// 10.5 Project Sub-Tasks
export const projectSubTasks = pgTable("project_sub_tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  taskId: uuid("task_id")
    .references(() => projectTasks.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  status: text("status").default("Planning").notNull(), // Planning, In Progress, On Hold, Completed
  completed: boolean("completed").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_project_sub_tasks_task").on(t.taskId),
  index("idx_project_sub_tasks_user").on(t.userId),
]).enableRLS()

// Relations for Projects & Tasks
export const projectsRelations = relations(projects, ({ many }) => ({
  tasks: many(projectTasks),
}))

export const projectTasksRelations = relations(projectTasks, ({ one, many }) => ({
  project: one(projects, {
    fields: [projectTasks.projectId],
    references: [projects.id],
  }),
  subTasks: many(projectSubTasks),
}))

export const projectSubTasksRelations = relations(projectSubTasks, ({ one }) => ({
  task: one(projectTasks, {
    fields: [projectSubTasks.taskId],
    references: [projectTasks.id],
  }),
}))

// 11. Bucket List
export const bucketList = pgTable("bucket_list", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  imageUrl: text("image_url"),
  completed: boolean("completed").default(false).notNull(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_bucket_list_user").on(t.userId),
]).enableRLS()

// 12. Daily To-Dos
export const dailyTodos = pgTable("daily_todos", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  date: text("date").notNull(), // timezone-independent ISO string "YYYY-MM-DD"
  text: text("text").notNull(),
  completed: boolean("completed").default(false).notNull(),
  category: text("category").default("General").notNull(),
  subCategory: text("sub_category"),
  link: text("link"),
  location: text("location"),
  rolloverCount: integer("rollover_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_daily_todos_user_date").on(t.userId, t.date),
]).enableRLS()

// 13. Daily Logs (Journal, Notes, Gratitude, Pic of the Day)
export const dailyLogs = pgTable("daily_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  date: text("date").notNull(), // timezone-independent ISO string "YYYY-MM-DD"
  journal: text("journal"),
  notes: text("notes"),
  gratitude: text("gratitude"),
  picUrl: text("pic_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  uniqueIndex("idx_daily_logs_user_date").on(t.userId, t.date),
]).enableRLS()

// 14. Learning Hub
export const learningSubjects = pgTable("learning_subjects", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").default("General").notNull(),
  subCategory: text("sub_category"),
  status: text("status").default("Learning").notNull(), // Planned, Learning, Completed
  color: text("color").default("hsl(var(--primary))").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_learning_subjects_user").on(t.userId),
]).enableRLS()

export const learningMaterials = pgTable("learning_materials", {
  id: uuid("id").primaryKey().defaultRandom(),
  subjectId: uuid("subject_id")
    .references(() => learningSubjects.id, { onDelete: "cascade" })
    .notNull(),
  title: text("title").notNull(),
  status: text("status").default("Not Started").notNull(), // Not Started, In Progress, Completed
  notes: text("notes"),
  linkUrl: text("link_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_learning_materials_subject").on(t.subjectId),
]).enableRLS()

export const learningTasks = pgTable("learning_tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  subjectId: uuid("subject_id")
    .references(() => learningSubjects.id, { onDelete: "cascade" })
    .notNull(),
  title: text("title").notNull(),
  completed: boolean("completed").default(false).notNull(),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_learning_tasks_subject").on(t.subjectId),
]).enableRLS()

// Relations for Learning Subjects, Materials, and Tasks
export const learningSubjectsRelations = relations(learningSubjects, ({ many }) => ({
  materials: many(learningMaterials),
  tasks: many(learningTasks),
}))

export const learningMaterialsRelations = relations(learningMaterials, ({ one }) => ({
  subject: one(learningSubjects, {
    fields: [learningMaterials.subjectId],
    references: [learningSubjects.id],
  }),
}))

export const learningTasksRelations = relations(learningTasks, ({ one }) => ({
  subject: one(learningSubjects, {
    fields: [learningTasks.subjectId],
    references: [learningSubjects.id],
  }),
}))

// 15. Custom Categories Table
export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  name: text("name").notNull(),
  module: text("module").default("general").notNull(), // habits, timetable, learning, projects, general
  color: text("color").default("primary").notNull(),
  description: text("description"),
  isSystemDefault: boolean("is_system_default").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_categories_user").on(t.userId),
  uniqueIndex("idx_categories_user_name").on(t.userId, sql`lower(${t.name})`),
]).enableRLS()

// 16. Custom Sub-Categories Table
export const subCategories = pgTable("sub_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  categoryId: uuid("category_id")
    .references(() => categories.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("idx_sub_categories_category").on(t.categoryId),
  index("idx_sub_categories_user").on(t.userId),
]).enableRLS()

// 17. Google Calendar OAuth Connections (Two-way sync for specific-date timetable blocks)
export const googleCalendarConnections = pgTable("google_calendar_connections", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull(),
  googleEmail: text("google_email"),
  calendarId: text("calendar_id").default("primary").notNull(),
  timeZone: text("time_zone").default("Asia/Jakarta").notNull(),
  accessTokenEnc: text("access_token_enc").notNull(),
  refreshTokenEnc: text("refresh_token_enc").notNull(),
  tokenExpiresAt: timestamp("token_expires_at").notNull(),
  syncToken: text("sync_token"),
  lastSyncedAt: timestamp("last_synced_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [
  uniqueIndex("idx_google_calendar_connections_user").on(t.userId),
]).enableRLS()

