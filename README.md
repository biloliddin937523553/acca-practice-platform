# Reconcile · ACCA FR and TX-UK practice

A simple practice platform for ACCA Financial Reporting (FR) and Taxation – United Kingdom (TX-UK). It is built for the project owner and their classmates: practise exam-style questions by topic, sit a timed mock exam, clear missed questions from a review list, and keep a score history.

The app has **91 original FR questions** and **107 original TX-UK objective-test questions plus 3 written Section C questions**. All questions are written for this project in the style of the exam. No ACCA past-paper, BPP or Kaplan question text is copied.

Papers are stored as data, so more papers can be added later without changing the pages (see section 7).

---

## 1. Run the app on this computer

You need Node.js 20.9 or later (Node 24 is fine) and npm.

Open a terminal in the project folder. On this computer the folder is:

```bash
cd "C:/Users/bilol/.config/freebuff-desktop/local-projects/87b1b0cb-9f10-42ca-a2a1-1f2fdf066713"
```

Then run:

```bash
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

The app works straight away in **local mode**. You do not need any keys or accounts. Questions come from the repository data files, and your scores and review list are saved in this browser's local storage.

To stop the dev server, press `Ctrl + C` in the terminal.

### Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the local development server on port 3000. |
| `npm run validate:questions` | Checks the question bank: IDs, topics, chapters, four options per MCQ, numeric answers, explanations, TX-UK marks/sections and the real exam structure. Prints the question count per chapter. |
| `npm run lint` | Runs ESLint. |
| `npm run typecheck` | Runs the TypeScript checker. |
| `npm run build` | Makes the production build. |
| `npm start` | Runs the production build on port 3000 (run `npm run build` first). |

### Local mode

Local mode is on when the two Supabase values are missing. In local mode:

- Practice, timed mocks, the review list and score history all work for both FR and TX-UK.
- Progress is stored in the browser, under the local storage key `reconcile-fr-progress-v1`.
- Clearing browser data removes that progress.
- Progress does not move between browsers or devices.
- Class groups and class chat are off, because they need accounts. The class page explains this and lists the two values that turn them on.

A browser that uses local mode cannot see progress saved in another browser. This is expected.

---

## 2. What the app does

### Practice mode (`/practice`)

- Use the paper tabs at the top to switch between **FR** and **TX-UK**.
- Each paper has its main topics. For TX-UK the main topics are syllabus areas A to F and each topic lists its numbered chapters (the syllabus sub-topics) with the number of questions in each.
- Each question is multiple choice (four options) or numeric entry.
- After you check an answer, the app shows whether it is correct, the correct answer and a short explanation.
- The TX-UK practice pages show the tax year (2026/27) and the questions that use rates show a **Tax year 2026/27** tag.
- Case-style questions (TX-UK Section B items) show their shared case scenario above the question.
- The score is saved when you finish the last question in the session.
- Missed questions go to the review list for the same paper.

### Timed mock exam (`/mock`)

**FR**

- Choose a 10-question (18 minute), 20-question (36 minute) or 30-question (54 minute) mock.
- Questions are mixed across all six FR topics.
- One question is shown at a time. Use Previous, Next or the question palette to move around.
- There is a countdown timer. When it reaches zero, the mock submits automatically.
- After submitting you get a score and a review of every question.
- Mocks use 1.8 minutes per question, in line with objective-test pacing. They do not include written Section C questions.

**TX-UK real exam mock (`/mock?paper=TX-UK`, starts at `/mock/tx-uk-real`)**

- Follows the real TX-UK structure: 3 hours (180 minutes), 100 marks, all compulsory.
  - **Section A:** 15 objective-test questions of 2 marks each (30 marks), drawn from any area of the syllabus.
  - **Section B:** 3 case-style questions, each with 5 objective-test items of 2 marks each around one common scenario (10 marks per case, 30 marks in total).
  - **Section C:** 3 written questions — one 10-mark question and two 15-mark questions (40 marks). The two 15-mark questions focus on income tax (area B) and corporation tax (area E).
- Sections A and B are marked automatically when you submit.
- For Section C you type your answer during the exam. When time runs out (or you submit), the mock moves to **self-marking**: it shows the model answer and marking guide for each written question, and you enter your own marks out of the maximum.
- The saved attempt is out of 100 marks. The attempt review shows the OT question review, your written answers, the model answers and your self-marks.
- Each question in the TX-UK data has a **section** (A, B or C) and **marks**.

### Review list (`/review`)

- Use the paper tabs to see the FR or TX-UK review list.
- Every objective-test question missed in practice or a mock goes into the review list for that paper.
- A review session (`/review/session`) asks those questions again with instant feedback.
- A correct answer in a review session removes the question from the list.
- A wrong answer keeps it in the list and increases its "missed" count.
- You can also remove a question from the list by hand.

### Score history (`/history`)

- Every practice session, mock exam and review session for either paper is saved with its date, paper, score, mode and duration.
- Open any saved session (`/attempts/[id]`) to see the full question review. For the TX-UK real exam mock this includes the self-marked written answers.

### Accounts, class groups and class chat (optional, needs Supabase)

- Sign in or create an account with email and password (`/login`).
- Signed-in progress is saved to your Supabase project, so it follows the account across devices.
- Class group view (`/class`): create a group, share the 8-character join code, and see each member's latest FR score. Members cannot see each other's individual answers.
- Class chat: inside each class group there is a chat room. Members can post plain-text messages and questions. Messages show the sender's name and the time, and the newest message is at the bottom. The room checks for new messages every few seconds.
- Only signed-in members of a group can read or write that group's messages. The database enforces this with Row Level Security.

### Study Hub (`/study`)

- The **Study** link in the main navigation sits above **Practice**. The home page also has a Study Hub card above the Practice card.
- Use the **FR / TX** paper tabs to switch papers, like on the Practice page.
- The Study Hub has a small left menu (**Chapters, Flashcards, Quizzes, Practice, Search**) and a main area with tabs (**Table of Contents, Notes, Bookmarks, Highlights**).
- **Table of Contents:** chapters open as an accordion. Each chapter row shows `Chapter N: Title` with a chevron. Expanding it shows the numbered sections (for example `1.1 Scope of the syllabus`) and, under each section, its numbered sub-sections (`1.1.1`, `1.1.2`, ...) as links. There is a filter box and **Expand All | Collapse All**.
- **Section reader:** click a section or sub-section to open `/study/fr/section/[sectionId]` or `/study/tx/section/[sectionId]`. The reader shows back/forward arrows, the numbered heading, the original note body (headings, paragraphs, bullet lists, tables, exam tips and worked examples), **Previous / Next** section links and a back link to the chapter list. On the right is **Rate your confidence** (High / Medium / Low), the Category (chapter title), a **Continue** button to the next section and a bookmark button. A section is marked as read when confidence is set or Continue is pressed. Under the notes the learner can write a private note for the section, and can select text to save a highlight.
- **Notes, Bookmarks and Highlights tabs:** show the signed-in user's own entries for the current paper, with links back to the section and remove buttons where relevant.
- **Flashcards:** a short deck for each chapter, built from that chapter's key points. Click the card to flip, or use Flip card / Previous / Next.
- **Quizzes:** each chapter shows **Practise this chapter** when the existing question bank has matching questions (FR topics and TX-UK chapter codes). Chapters with no matching questions hide the button. Practice links open the existing `/practice/[topicId]` page; the question bank is not duplicated.
- **Search:** finds sections and sub-sections by title and note text in both FR and TX, with snippets and links to the section.
- **Content:** all notes are original revision notes written for this app in simple English. FR has the 26 chapter titles already in the app (chapters 23–26 are short appendices/references). TX-UK has 32 chapters in syllabus areas A to F. Content lives in `src/data/study/fr/` (one file per chapter) and `src/data/study/tx/` (one file per area). Chapter titles follow the standard FR contents order; no Kaplan or ACCA Study Hub text is copied or stored.
- **Per-user study data:** confidence ratings, read marks, notes, bookmarks and highlights are saved in the Supabase tables `study_progress`, `study_notes`, `study_bookmarks` and `study_highlights`. Row Level Security lets each user read and change only their own rows. When Supabase is not configured, when the user is signed out, or if the tables have not been created yet, the Study Hub falls back to this browser's localStorage so it still works.
- **Private PDF reader (admin only, optional):** the earlier `/study/fr/[chapter]` reader and the Admin area **Study books** card still work. Only the admin account (`profiles.role = 'admin'`) can open the PDF. Other users now study with the original notes instead. The Study Hub does not depend on the PDF.
- **Private storage:** the PDF is kept in the private Supabase Storage bucket `study-books`, not in the public GitHub repository or any public website folder. The admin uploads the PDF in the Admin area under **Study books**. The upload limit is 50 MB per file. The reader uses a short signed link (10 minutes) and shows a clear message if no book is uploaded yet. The chapter list in `src/data/study/frChapters.ts` stores only chapter titles and page numbers, with no book text. PDF page = printed page + 1.

### Admin area (`/admin`) (optional, needs Supabase and an admin account)

- Only a signed-in admin sees the **Admin area** link in the sidebar (and a small shield icon in the mobile header).
- A normal user who opens `/admin` directly sees a clear **Not allowed** message.
- **All accounts:** the admin sees every registered account with its name, email, registration date, role, banned status and last activity. The list has a search box (name or email) and a sort menu (newest or oldest registration, name, last activity). Passwords cannot be viewed for security; Supabase stores them hashed.
- **Send password reset:** each account row has a **Send password reset** button. It calls `supabase.auth.resetPasswordForEmail` and sends a link to the user's email. The link opens `/reset-password` in the app, where the user chooses a new password.
- **Study books:** the admin can upload, replace or remove the private PDF for FR and TX. Each book is saved in the `study_books` table and the private `study-books` storage bucket at a stable path (`fr/study-text.pdf` or `tx/study-text.pdf`). The card shows the current file name and upload date. If an upload fails, the page shows a clear error. The Study Hub notes for all users do not need this upload.
- **Class rules:** the admin can edit a short text. It is stored in the shared `class_rules` table and shown at the top of `/class` for everyone. In local mode the default rules text is shown.
- **Manage groups:** the admin sees every class group, can rename or delete any group, and can remove a member from a group.
- **Messages:** the admin sees every message with the sender's name and email, can filter by user, and can delete any message. Normal class chat still refreshes every 5 seconds.
- **Ban users:** the admin can ban or unban an account with a reason. A banned user cannot post class messages or create or join groups. They see a short banned message on `/class` and in class chat. The admin sees the list of banned users and can unban them.
- The database enforces all of this with Row Level Security and a security-definer function for banning. A normal user cannot delete other users' messages, change rules, ban anyone, read or change study books, or post while banned, even by calling the API by hand.

---

## 3. Question bank

Run `npm run validate:questions` to check the bank and print the counts. The current bank is:

### FR

| Topic | Questions |
| --- | ---: |
| Conceptual and regulatory framework | 15 |
| Accounting for transactions (IFRS standards) | 23 |
| Preparing financial statements | 14 |
| Consolidated financial statements | 16 |
| Analysis and interpretation | 14 |
| Ethics and professional conduct | 9 |
| **Total** | **91** |

### TX-UK

TX-UK total: **107 objective-test questions** (50 multiple choice, 57 numeric) across all 32 chapters, plus **3 written Section C questions** (10 + 15 + 15 marks).

| Syllabus area and chapter | Questions |
| --- | ---: |
| **A. The UK tax system and its administration** | **13** |
| A1 The function and purpose of taxation | 2 |
| A2 Sources of revenue law and practice | 3 |
| A3 Self-assessment and the making of returns | 2 |
| A4 Time limits for submission, claims and payment | 2 |
| A5 Compliance checks, appeals and disputes | 2 |
| A6 Penalties for non-compliance | 2 |
| **B. Income tax and NIC liabilities** | **28** |
| B1 The scope of income tax (residence) | 3 |
| B2 Income from employment | 5 |
| B3 Income from self-employment (basis period rules, capital allowances) | 6 |
| B4 Property and investment income | 3 |
| B5 Comprehensive computation of taxable income and income tax liability | 5 |
| B6 National insurance contributions (Class 2 excluded) | 3 |
| B7 Exemptions and reliefs | 3 |
| **C. Chargeable gains for individuals** | **17** |
| C1 Scope and exempt assets | 2 |
| C2 Basic principles of computing gains and losses | 3 |
| C3 Disposals of movable and immovable property | 4 |
| C4 Disposals of shares and securities | 3 |
| C5 Computation of capital gains tax | 3 |
| C6 Reliefs and basic CGT planning | 2 |
| **D. Inheritance tax** | **11** |
| D1 Basic principles of transfers of value | 3 |
| D2 Liabilities on chargeable lifetime transfers and on death | 4 |
| D3 Exemptions in deferring and minimising IHT | 2 |
| D4 Payment of inheritance tax | 2 |
| **E. Corporation tax liabilities** | **23** |
| E1 Scope of corporation tax | 3 |
| E2 Taxable total profits (including capital allowances) | 6 |
| E3 Chargeable gains for companies | 3 |
| E4 Comprehensive computation of corporation tax liability | 5 |
| E5 Groups of companies | 4 |
| E6 Exemptions and reliefs | 2 |
| **F. Value added tax** | **15** |
| F1 VAT registration requirements | 5 |
| F2 Computation of VAT liabilities | 7 |
| F3 Special schemes | 3 |
| **Total objective-test questions** | **107** |
| Section C written questions (CGT 10, income tax 15, corporation tax 15) | 3 |

Area G of the ACCA syllabus (employability and technology skills) is exam technique, so it is not a practice topic and has no questions.

### What the validator checks

- unique IDs and known topic IDs;
- known chapter IDs for papers with chapters, and at least one question in every chapter;
- exactly four options for each multiple-choice question;
- a valid correct option from A to D;
- numeric answers, rounding tolerances and formatting;
- that the answer checker accepts the marked answer;
- that every question has an explanation;
- for TX-UK: a section (A, B or C) and marks on every question, 3 Section B cases with 5 items each sharing one scenario, and a Section C set of 10 + 15 + 15 marks with the 15-mark questions on income tax and corporation tax;
- the real exam mock total of 100 marks: Section A 30 + Section B 30 + Section C 40;
- paper question ranges: FR 60–100 and TX-UK 90–110.

It is practice material, not official ACCA material. If you edit a question, run `npm run validate:questions` again.

---

## 4. TX-UK syllabus, tax year and real exam structure

### Syllabus areas and chapters

The TX-UK topics mirror the ACCA TX-UK syllabus areas A to F. The chapters under each topic are the numbered syllabus sub-topics:

- **A The UK tax system and its administration:** A1–A6.
- **B Income tax and NIC liabilities:** B1–B7 (Class 2 NIC is excluded from the current syllabus, as stated in the study guide).
- **C Chargeable gains for individuals:** C1–C6.
- **D Inheritance tax:** D1–D4.
- **E Corporation tax liabilities:** E1–E6.
- **F Value added tax:** F1–F3.

### Tax year and rates

The TX-UK questions use the **tax year 2026/27** figures from the ACCA **TX-UK examinable documents for exams in June 2026 to March 2027 and June 2027**, which examine the **Finance Act 2025**. These are the official ACCA rates and allowances for the current exam sessions. Key figures used in the bank:

- Income tax: personal allowance £12,570 (tapered over £100,000, nil at £125,140); basic rate band £1–£37,700 at 20% (dividends 8.75%); higher rate to £125,140 at 40% (dividends 33.75%); additional rate 45% (dividends 39.35%); dividend nil rate band £500; savings nil rate bands £1,000/£500; starting rate 0% for savings within the first £5,000 of taxable income.
- National insurance: Class 1 employee 8% from £12,570 to £50,270 and 2% above; employer 15% above £5,000 with employment allowance £10,500; Class 1A 15%; Class 4 6% from £12,570 to £50,270 and 2% above. Class 2 is not examined.
- Capital gains tax: annual exempt amount £3,000; rates 18% and 24%; business asset disposal relief and investors' relief 14% with a £1,000,000 lifetime limit.
- Inheritance tax: nil rate band £325,000; residence nil rate band £175,000; lifetime rate 20%; death rate 40%; taper relief 20/40/60/80%.
- Corporation tax (financial year 2025 rates, as listed in the same ACCA document for accounting periods ending in financial year 2025): small profits rate 19%, main rate 25%, limits £50,000 and £250,000, standard fraction 3/200; instalments threshold £1,500,000.
- VAT: standard rate 20%; registration limit £90,000; deregistration limit £88,000; late payment penalties up to 15 days none, 16–30 days 3%, over 30 days 6% plus a daily penalty at an annual rate of 10%.
- Capital allowances: AIA 100% up to £1,000,000; main pool 18%; special rate pool 6%; cars by CO2 emissions; companies' enhanced first year allowances 100% (main pool) and 50% (special pool); structures and buildings allowance 3%.

The tax year is shown in the TX-UK practice pages and on each question that uses rates. The full rates list is in the ACCA examinable document published on accaglobal.com. ACCA updates the rates each year: check the examinable documents for the session before you edit questions.

### How the TX-UK real exam mock follows the real sections

| Section | Real exam | Mock in the app |
| --- | --- | --- |
| A | 15 objective-test questions × 2 marks = 30 marks | 15 OT questions (MCQ or numeric) drawn at random from the Section A pool, spread across areas, marked automatically |
| B | 3 case-style questions, each with 5 OT items × 2 marks = 30 marks | 3 case studies (income tax, VAT, corporation tax), 5 items each, with the shared scenario shown above each item, marked automatically |
| C | 1 × 10 marks + 2 × 15 marks = 40 marks; the 15-mark questions focus on income tax (area B) and corporation tax (area E) | The three written questions with model answers and marking guides; the student types answers in the exam and self-marks after time is up |
| **Total** | **100 marks in 3 hours** | **100 marks in 180 minutes** |

### How to test TX-UK

1. Open <http://localhost:3000/practice> and choose the **TX-UK** tab (or open `/practice?paper=TX-UK` directly).
2. Check that six syllabus areas appear, each with its numbered chapters and question counts, and that the tax year 2026/27 banner is shown.
3. Open a topic, for example area B (Income tax and NIC liabilities), answer a question and check the feedback, the tax year tag and the marks tag. A Section B item also shows its case scenario.
4. Open <http://localhost:3000/mock> and choose the **TX-UK** tab (or `/mock?paper=TX-UK`). Check the three-section breakdown.
5. Start the real exam mock (`/mock/tx-uk-real`). Check the timer starts at 180:00, the palette shows Sections A, B and C, and the written items have an answer box.
6. To test quickly without waiting 3 hours, submit the mock early. Answer any confirmation prompt, check your marks for Section C against the model answers, save, and review the attempt. In local mode the attempt is saved in this browser.
7. Run `npm run validate:questions` to see the TX-UK count per chapter and the structure checks pass.

---

## 5. Connect Supabase (optional, for accounts and class groups)

Supabase is free for a small class. The app stays in local mode until both values below are set.

### Step 1: Create the Supabase project

1. Go to <https://supabase.com> and sign in or create a free account.
2. Create a new project. Choose a region near you and a database password you can keep safe.
3. Wait until the project is ready.

### Step 2: Create the tables and security rules

1. In the Supabase dashboard, open **SQL Editor** and choose **New query**.
2. Open the file `supabase/schema.sql` from this project. Copy all of it.
3. Paste it into the SQL editor and press **Run**.
4. You should see **Success**. The script is safe to run again. It does not delete data.

This creates these tables:

| Table | Purpose |
| --- | --- |
| `profiles` | Display name, email, role (`user` or `admin`) and ban details for each user. |
| `class_rules` | One shared row with the class rules text and who last updated it. |
| `class_groups` | A class group, its name and its join code. |
| `class_members` | Which users belong to which group. |
| `attempts` | One row per finished practice, mock or review session. |
| `attempt_answers` | One row per question in an attempt. Private to the owner. |
| `review_queue` | Missed questions for each user. Private to the owner. |
| `messages` | Class chat messages: class group, author, text and time. Members of the group can read and write. |

The script also turns on Row Level Security and adds helper functions for creating, joining and leaving a class group. It adds optional columns (`awarded_marks`, `max_marks`, `is_written`) to `attempt_answers` for the self-marked TX-UK Section C answers. Run the script again after pulling this update to add those columns. The app still saves objective-test attempts if the columns are missing.

### Step 3: Check email sign-in settings

1. In Supabase, open **Authentication → Providers** and check that **Email** is enabled.
2. **Confirm email** is on by default. If you leave it on, each new user must click the link in a confirmation email before they can sign in. The default Supabase email service is limited to about two emails per hour, so it is slow for a whole class.
3. For a small class group testing the app, you can turn **Confirm email** off. Users can then sign in straight after creating an account. Turn it back on if you need verified email addresses.

### Step 4: Set the site and redirect URLs

In Supabase, open **Authentication → URL Configuration**.

- **Site URL:** `http://localhost:3000`
- **Redirect URLs:** add `http://localhost:3000` and `http://localhost:3000/**`

After you deploy to Vercel, add your Vercel URL there too. For example:

- Site URL: `https://your-app-name.vercel.app`
- Redirect URL: `https://your-app-name.vercel.app/**`

### Step 5: Add the two public values on your computer

1. In Supabase, open **Project Settings → API** (some dashboards call this **Project Settings → API Keys** or show it under **Connect**).
2. Copy the **Project URL**. It looks like `https://abcdefgh.supabase.co`.
3. Copy the **Publishable key**. It starts with `sb_publishable_`. If your project still shows the older **anon** key, that also works: put it in `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead.
4. In the project folder, copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

5. Open `.env.local` in a text editor and fill in the values:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
   ```

6. Save the file and restart the dev server (`Ctrl + C`, then `npm run dev`).

**Security note:** These two values are public browser values. They are meant to be in the front end, and Row Level Security protects the data. Never put a **secret key** or **service_role** key in a `NEXT_PUBLIC_` value. Do not paste keys into chat messages, screenshots or commits. `.env.local` is ignored by git.

### Step 6: Try it

1. Open <http://localhost:3000/login>.
2. Choose **Create account**, enter a name, email and password, and submit.
3. If email confirmation is on, open the email and confirm your address, then sign in. If it is off, you are signed in straight away.
4. Finish one practice session. The sidebar should say **Synced to your account**.
5. Refresh the page. Your score should still be in **Score history**.
6. Open **Class group**, create a group, copy the 8-character code, and have a classmate sign up, join with the code, and finish a session. Both of you should see each other's latest FR score.

### How to test class chat

1. Use two accounts: sign in on two browsers, or use one normal window and one private window. Both accounts must join the same class group (one creates the group and shares the code; the other joins with the code).
2. On the **Class group** page, find the **Class chat** box inside the group card.
3. Type a message in the first account and press **Send**. The message appears at the bottom of the chat with your name, **(you)** and the time.
4. Open the second account in the same group. Within about five seconds (or after you press **Send** in that window) the message appears with the first user's name.
5. Reply from the second account. Both windows should show the reply at the bottom.
6. To check the security rule, try to read messages without signing in or from an account that is not in the group: the query returns nothing, because Row Level Security only allows group members.
7. If the chat shows "The cloud tables were not found", run `supabase/schema.sql` again in the Supabase SQL editor. The script is safe to run more than once.

### How to make your account an admin

1. Run `supabase/schema.sql` again in the Supabase SQL Editor. This adds the `role`, `email`, `banned`, `ban_reason` and `banned_at` columns to `profiles`, creates the `class_rules` table, and adds the admin policies and the `admin_set_ban` and `admin_list_accounts` functions. The script is safe to run again.
2. Sign in to the app once with your account so your profile exists and has your email. Existing accounts get their email filled in when the schema runs.
3. In the Supabase SQL Editor, run this one line with **your** account email:

   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```

4. Sign out and sign in again (or refresh and wait a moment). The **Admin area** link now appears in the sidebar. You can also open <http://localhost:3000/admin>.

New accounts get the role `user`. Only an admin (or the Supabase SQL Editor) can change roles. The app does not have a screen to make other admins yet; run the same SQL line with another email if needed.

### Admin security rules

- `profiles`: normal users can read their own row and classmates' rows, and can change only their own `display_name`. Only admins can read every profile. Role and ban columns cannot be changed by normal users through the API. Banning uses the `admin_set_ban` function, which checks that the caller is an admin and cannot ban their own admin account.
- `class_rules`: everyone can read the rules. Only admins can update the row.
- `class_groups` and `class_members`: normal users keep the current behaviour (read their groups, join and leave through functions). Admins can rename, delete groups and remove members.
- `messages`: members can read and post in their own groups. The insert policy now also checks that the user is not banned. Admins can read all messages and delete any message. Normal users cannot delete messages.
- `admin_list_accounts`: a function that returns every account with its last activity time (latest attempt or message). Only an admin can call it. It never returns passwords.
- `create_class` and `join_class` refuse to run for a banned user.

### Moving from local mode to an account

Progress saved in local mode stays in that browser. It is not copied into a new account automatically. Start an account before you build up a lot of local scores if you want them in the cloud, or keep using local mode on that device.

### How the tables map to the app

- `attempts` stores the paper, mode, topic, start and finish time, score, total and duration. For the TX-UK real exam mock, `mode` is `mock`, `total` is 100, and `topic_id` is `real-exam`.
- `attempt_answers` stores the chosen answer and whether it was correct for each question. For written Section C answers it also stores the self-mark (`awarded_marks`), `max_marks` and `is_written`.
- `review_queue` stores one row per missed question with a `wrong_count` and `last_wrong_at`.
- Trying to read another user's `attempt_answers` or `review_queue` returns nothing, because of Row Level Security.
- Classmates in the same group can read each other's `profiles` and `attempts` summaries. The class page uses the latest FR attempt for each member.

---

## 6. Deploy to Vercel (free tier)

1. Put this project in a GitHub repository (do not commit `.env.local`).
2. In Vercel, choose **Add New → Project** and import the repository. Vercel detects Next.js.
3. Add these Environment Variables in Vercel (for Production, Preview and Development as needed):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Deploy. The build command is `npm run build`.
5. In Supabase, update **Authentication → URL Configuration** with the Vercel URL (see Step 4).
6. Without the environment variables, the deployed app still works in local mode.

---

## 7. Adding another paper later

Papers are data, not code. The app discovers papers from `src/data/papers/index.ts`. FR and TX-UK are added the same way.

1. Create `src/data/papers/<paper>/topics.ts` with the topic list (each topic has `id`, `paperId`, `title`, `shortTitle`, `description`, `accent`, and optionally `area` and `chapters`).
2. Create question files in `src/data/papers/<paper>/questions/`. Each question has an `id`, `paperId`, `topicId`, `type` (`'mcq'` or `'numeric'`) and answer data. For a paper that uses the real exam structure, also add `chapterId`, `section` (`'A'`, `'B'` or `'C'`), `marks`, `taxYear`, and for Section B items `caseId`, `caseTitle` and `caseScenario`.
3. For a written Section C mock, add `writtenQuestions` (with `marks`, `prompt` and `modelAnswer`) and a `realMock` spec to the `Paper` object.
4. Build a `Paper` object in `src/data/papers/<paper>/index.ts` and add it to the `papers` array in `src/data/papers/index.ts`.
5. Run `npm run validate:questions` and `npm run build`. Add the new paper's question range to `PAPER_RANGES` in `scripts/validate-questions.ts`.

The database already stores `paper_id` on attempts and review items. The practice, mock and review pages read the paper list and show paper tabs automatically. No database migration is needed to store questions, because questions stay in the repository.

---

## 8. Project structure

```text
src/
  app/                         Pages (Next.js App Router)
    page.tsx                   Dashboard
    practice/                  Paper/topic list and practice session
    mock/                      Mock setup, FR timed mock and TX-UK real exam mock
    review/                    Review list and review session
    history/                   Score history
    attempts/[id]/             One saved session with full review
    class/                     Class group page (class rules, groups, class chat)
    admin/                     Admin area (accounts, rules, groups, messages, bans)
    study/                     Study Hub, section reader pages and study CSS
    reset-password/            Set a new password from an email reset link
    login/                     Sign in, sign up and local-mode notice
  components/
    AppShell.tsx               Sidebar, mobile top bar and bottom navigation
    ProgressProvider.tsx       Local storage + Supabase progress logic
    StudyDataProvider.tsx      Per-user study confidence, notes, bookmarks, highlights
    StudySectionReader.tsx     Study Hub section reader
    study/                     Note blocks renderer and flashcards
    StudySession.tsx           Practice and review session UI
    MockSession.tsx            Timed OT mock exam UI (FR)
    TxRealMockSession.tsx      TX-UK real exam mock with Sections A, B and C and self-marking
    AttemptReview.tsx          Score and full question review (including written answers)
    PaperTabs.tsx              FR / TX-UK paper switcher
  data/papers/                 Papers as data
    fr/                        FR topics, questions
    tx-uk/                     TX-UK topics, chapters, questions, written questions
  data/study/                  Study Hub content and helpers
    fr/                        Original FR revision notes (26 chapters)
    tx/                        Original TX-UK revision notes (areas A to F)
  lib/                         Answer checking, attempt helpers, Supabase client
  types/                       Shared TypeScript types
supabase/schema.sql            Database tables, security rules and functions
scripts/validate-questions.ts  Question bank and TX-UK structure checker
```

---

## 9. Known limits

- Two papers are available in the interface: FR and TX-UK. The data model is ready for more papers.
- FR mocks cover objective-test questions only. There are no FR written Section C questions or marking of written answers.
- TX-UK Section C answers are self-marked against model answers; the app does not mark written answers automatically. The bank has one fixed set of 3 Section C questions and one fixed set of 3 Section B cases, so repeated real exam mocks reuse those cases and written questions while Section A is drawn at random.
- TX-UK written self-marks are stored in local progress. In cloud accounts, the answer text and OT score save without the optional columns until you re-run `supabase/schema.sql`; run it again to keep self-marks in the cloud too.
- Accounts use email and password. Passwords are stored hashed in Supabase Auth and cannot be viewed by anyone, including admins. An admin can send a password reset email from `/admin`; the user then sets a new password on `/reset-password`. For this link to work, add `https://your-site/reset-password` to **Authentication → URL Configuration → Redirect URLs** in Supabase.
- Class groups, class chat and the admin area need Supabase. In local mode the class page explains how to turn them on, shows the two values needed (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) and shows the default class rules text. The admin page explains that admin tools need Supabase and a signed-in admin.
- The first admin is made by hand in the Supabase SQL Editor (see "How to make your account an admin"). There is no screen to change roles. A banned user can still sign in and practise questions; they are only blocked from class chat and from creating or joining groups. A ban takes effect in the database immediately and appears in the app after the user reloads or refreshes.
- Class chat is plain text. There are no edits, deletes, reactions, attachments or direct messages yet. New messages arrive by a check every few seconds, not by a live connection.
- The class page shows all your class groups, and each group has its own chat room. The current design is ready for more than one group. The class page leaderboard still uses the latest FR result.
- Local-mode progress is tied to one browser. It is not merged into a new account.
- Study Hub notes are original summaries written for this app, not a copy of any textbook. FR chapters 23–26 (employability, appendices and references) are short. Always check the ACCA examinable documents for your exam sitting, especially for TX-UK rates and allowances. Highlights are saved as quoted text from a section and shown with a yellow mark where the text appears; they are not a full annotation editor.
- Tax rates and allowances change each year. The TX-UK bank uses the ACCA June 2026 to June 2027 examinable documents (Finance Act 2025, tax year 2026/27). Check the ACCA examinable documents before each new exam session and update the questions and `ratesNote` if rates change.
- The app is not affiliated with ACCA. Questions are original practice material written in the style of the exam.
