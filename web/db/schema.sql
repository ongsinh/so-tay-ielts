-- Sổ Tay IELTS – lược đồ CSDL (Postgres). Chạy lại nhiều lần được.
create extension if not exists pg_trgm;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  password_hash text,
  role text not null default 'student' check (role in ('student','admin')),
  feed_public boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists sessions (
  token_hash text primary key,
  user_id uuid not null references users on delete cascade,
  expires_at timestamptz not null
);
create index if not exists sessions_user on sessions(user_id);

create table if not exists channels (
  id serial primary key, slug text not null unique, name text not null, url text, color text not null default 'pink'
);
create table if not exists topics (
  id serial primary key, slug text not null unique, name text not null, grp text not null, pos int not null default 0
);
create table if not exists videos (
  id serial primary key,
  slug text not null unique,
  youtube_id text not null,
  title_en text not null,
  title_vi text not null default '',
  channel_id int references channels,
  channel_name text not null default '',
  duration_sec int not null default 0,
  cefr text not null check (cefr in ('A1','A2','B1','B2','C1','C2')),
  kind text not null check (kind in ('library','user')),
  owner_id uuid references users on delete cascade,
  review text not null default 'none' check (review in ('none','pending','approved','rejected')),
  hidden boolean not null default false,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  check (kind = 'library' or (owner_id is not null and expires_at is not null))
);
create unique index if not exists videos_library_yt on videos(youtube_id) where kind = 'library';
create unique index if not exists videos_owner_yt on videos(owner_id, youtube_id) where kind = 'user';
create index if not exists videos_expire on videos(expires_at) where kind = 'user';
create table if not exists video_topics (
  video_id int not null references videos on delete cascade, topic_id int not null references topics on delete cascade,
  primary key (video_id, topic_id)
);
create table if not exists segments (
  id serial primary key,
  video_id int not null references videos on delete cascade,
  idx int not null, start_ms int not null, end_ms int not null,
  en text not null, vi text not null default '', ipa text not null default '',
  proper_nouns text[] not null default '{}',
  unique (video_id, idx)
);
create table if not exists quiz_questions (
  id serial primary key,
  video_id int not null references videos on delete cascade,
  idx int not null, question text not null, options jsonb not null, correct int not null,
  explanation text not null default '', segment_id int references segments on delete set null,
  unique (video_id, idx)
);

create table if not exists video_progress (
  user_id uuid not null references users on delete cascade,
  video_id int not null references videos on delete cascade,
  mode text not null check (mode in ('dictation','shadowing','quiz','chill')),
  done int not null default 0, percent int not null default 0, last_idx int not null default 0,
  completed_at timestamptz, updated_at timestamptz not null default now(),
  primary key (user_id, video_id, mode)
);
create table if not exists segment_done (
  user_id uuid not null references users on delete cascade,
  segment_id int not null references segments on delete cascade,
  mode text not null, score int not null default 100, done_at timestamptz not null default now(),
  primary key (user_id, segment_id, mode)
);
create table if not exists segment_attempts (
  id bigserial primary key,
  user_id uuid not null references users on delete cascade,
  segment_id int not null references segments on delete cascade,
  mode text not null, input text not null default '', score int not null, passed boolean not null,
  wrong int not null default 0, hints int not null default 0, created_at timestamptz not null default now()
);
create index if not exists attempts_user on segment_attempts(user_id, created_at desc);
create table if not exists quiz_attempts (
  id bigserial primary key,
  user_id uuid not null references users on delete cascade,
  video_id int not null references videos on delete cascade,
  answers jsonb not null, correct int not null, total int not null, created_at timestamptz not null default now()
);
create index if not exists quiz_attempts_user on quiz_attempts(user_id, video_id, created_at desc);

create table if not exists video_requests (
  id bigserial primary key,
  user_id uuid not null references users on delete cascade,
  url text not null, status text not null, error text, video_id int references videos on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists daily_quota (
  user_id uuid not null references users on delete cascade,
  feature text not null, day date not null, used int not null default 0,
  primary key (user_id, feature, day)
);
create table if not exists saved_words (
  id bigserial primary key,
  user_id uuid not null references users on delete cascade,
  word text not null, ipa text not null default '', pos text not null default '', meaning text not null default '',
  context text not null default '',
  video_id int references videos on delete set null, segment_id int references segments on delete set null,
  ease real not null default 2.5, interval_days real not null default 0, reps int not null default 0, lapses int not null default 0,
  due_at timestamptz not null default now(), created_at timestamptz not null default now(),
  unique (user_id, word)
);
create index if not exists saved_words_due on saved_words(user_id, due_at);
create table if not exists dictionary (
  word text not null, pos text not null, ipa text not null default '', senses jsonb not null, pos_rank int not null default 0,
  primary key (word, pos)
);
create index if not exists dictionary_prefix on dictionary(word text_pattern_ops);

create table if not exists xp_ledger (
  user_id uuid not null references users on delete cascade,
  item_key text not null, xp int not null, created_at timestamptz not null default now(),
  primary key (user_id, item_key)
);
create table if not exists study_days (
  user_id uuid not null references users on delete cascade,
  day date not null, seconds int not null default 0, xp int not null default 0, active boolean not null default false,
  primary key (user_id, day)
);
create table if not exists recently_watched (
  user_id uuid not null references users on delete cascade,
  video_id int not null references videos on delete cascade,
  opened_at timestamptz not null default now(),
  primary key (user_id, video_id)
);
create table if not exists feed_events (
  id bigserial primary key,
  user_id uuid not null references users on delete cascade,
  feature text not null, item_key text not null, created_at timestamptz not null default now(),
  unique (user_id, item_key)
);
create index if not exists feed_time on feed_events(created_at desc);
create table if not exists rate_limits (
  key text not null, bucket bigint not null, hits int not null default 0, primary key (key, bucket)
);

-- ===== Module Ngữ pháp & Từ vựng (B1, B2) =====
create table if not exists g_topics (
  code text primary key, name_vi text not null, name_en text not null, ielts text not null default '', pos int not null
);
create table if not exists g_kps (
  code text primary key, topic text not null references g_topics on delete cascade,
  title text not null, levels text[] not null, body jsonb not null, pos int not null
);
create table if not exists g_lessons (
  id text primary key, track text not null check (track in ('B1','B2')), unit int not null, kind text not null check (kind in ('G','V')),
  name_vi text not null, name_en text not null, goal text not null default '', vocab text, kps text[] not null default '{}',
  unique (track, unit)
);
create table if not exists g_exercises (
  id serial primary key, lesson text not null references g_lessons on delete cascade, idx int not null,
  type text not null, instruction text not null default '', data jsonb not null default '{}', unique (lesson, idx)
);
create table if not exists g_questions (
  id serial primary key, ext_key text not null unique, exercise_id int not null references g_exercises on delete cascade, idx int not null,
  type text not null, level text not null, difficulty int not null default 1, kps text[] not null check (cardinality(kps) > 0),
  data jsonb not null, answers jsonb not null, explanation text not null, src text not null,
  source_ref text not null default 'ORIGINAL', license_status text not null default 'original' check (license_status in ('original','licensed','internal_only')),
  status text not null default 'published' check (status in ('draft','in_review','published','archived')),
  auto_hidden boolean not null default false, edited boolean not null default false, version int not null default 1, updated_at timestamptz not null default now()
);
create index if not exists g_questions_ex on g_questions(exercise_id, idx);
create index if not exists g_questions_kps on g_questions using gin(kps);
create table if not exists g_question_versions (
  question_id int not null references g_questions on delete cascade, version int not null, src text not null, explanation text not null,
  replaced_at timestamptz not null default now(), primary key (question_id, version)
);
create table if not exists g_entries (
  id serial primary key, vocab text not null, kind text not null, idx int not null, term text not null, pos text not null default '',
  ipa text not null default '', meaning text not null default '', examples jsonb not null default '[]', family jsonb not null default '[]', grp int not null default 0,
  unique (vocab, kind, idx)
);
create table if not exists g_assessments (
  id text primary key, kind text not null check (kind in ('REVIEW','PROGRESS','REVISION')), track text not null, pos int not null,
  units int[] not null, minutes int not null, parts jsonb not null, total int not null
);
create table if not exists g_attempts (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references users on delete cascade,
  kind text not null, ref text not null, exam boolean not null, items jsonb not null, answers jsonb not null default '{}',
  score real, total real, report jsonb, started_at timestamptz not null default now(), updated_at timestamptz not null default now(), submitted_at timestamptz
);
create index if not exists g_attempts_user on g_attempts(user_id, kind, ref, started_at desc);
create unique index if not exists g_attempts_open on g_attempts(user_id, kind, ref) where submitted_at is null;
create table if not exists g_answers (
  id bigserial primary key, user_id uuid not null references users on delete cascade, question_id int not null references g_questions on delete cascade,
  version int not null, kp text not null, type text not null, points real not null, created_at timestamptz not null default now()
);
create index if not exists g_answers_user on g_answers(user_id, kp, id desc);
create table if not exists g_exercise_done (
  user_id uuid not null references users on delete cascade, exercise_id int not null references g_exercises on delete cascade,
  best real not null, last real not null, runs int not null default 1, updated_at timestamptz not null default now(), primary key (user_id, exercise_id)
);
create table if not exists g_lesson_state (
  user_id uuid not null references users on delete cascade, lesson text not null references g_lessons on delete cascade,
  theory text[] not null default '{}', skipped_score real, completed_at timestamptz, opened_at timestamptz not null default now(), primary key (user_id, lesson)
);
create table if not exists g_cards (
  user_id uuid not null references users on delete cascade, entry_id int not null references g_entries on delete cascade,
  box int not null default 1, due_at timestamptz not null, reviews int not null default 0, first_at timestamptz not null default now(), last_at timestamptz not null default now(),
  primary key (user_id, entry_id)
);
create index if not exists g_cards_due on g_cards(user_id, due_at);
create table if not exists g_mistakes (
  user_id uuid not null references users on delete cascade, question_id int not null references g_questions on delete cascade,
  given text not null default '', times int not null default 1, last_at timestamptz not null default now(), resolved_at timestamptz, primary key (user_id, question_id)
);
create table if not exists g_reports (
  id bigserial primary key, question_id int not null references g_questions on delete cascade, user_id uuid not null references users on delete cascade,
  reason text not null, note text not null default '', status text not null default 'open' check (status in ('open','resolved')), created_at timestamptz not null default now()
);
create unique index if not exists g_reports_one on g_reports(question_id, user_id) where status='open';
create table if not exists g_prefs (
  user_id uuid primary key references users on delete cascade, track text not null default 'B1', mastered text[] not null default '{}', placement_at timestamptz
);
-- Quản lý tài khoản: khoá, lần đăng nhập gần nhất và cài đặt chung của web.
alter table users add column if not exists locked_at timestamptz;
alter table users add column if not exists last_login_at timestamptz;
create table if not exists app_settings (key text primary key, value jsonb not null, updated_at timestamptz not null default now());


-- ===== Module Từ vựng =====
-- Một kho từ cho mỗi người (saved_words), một lịch ôn; bộ từ hệ thống (v_sets) và danh sách của tôi (v_lists) chỉ là cách nhóm.
create table if not exists v_words (
  id serial primary key, word text not null unique, pos text not null default '', ipa_uk text not null default '', ipa_us text not null default '',
  meaning text not null, example text not null default '', example_vi text not null default '',
  collocations text[] not null default '{}', synonyms text[] not null default '{}', family text[] not null default '{}',
  cefr text, source text not null default 'original', edited boolean not null default false, updated_at timestamptz not null default now()
);
create table if not exists v_sets (
  id serial primary key, slug text not null unique, name text not null, name_en text not null default '', grp text not null check (grp in ('ielts','academic','b1','b2','other')),
  cefr text, note text not null default '', vocab text, pos int not null default 0, published boolean not null default true, edited boolean not null default false, created_at timestamptz not null default now()
);
create table if not exists v_set_words (
  set_id int not null references v_sets on delete cascade, word_id int not null references v_words on delete cascade, pos int not null default 0, primary key (set_id, word_id)
);
create index if not exists v_set_words_word on v_set_words(word_id);
alter table saved_words add column if not exists word_id int references v_words on delete set null;
alter table saved_words add column if not exists source text not null default 'dictionary';
alter table saved_words add column if not exists box int not null default 0;
alter table saved_words add column if not exists extra jsonb not null default '{}';
alter table saved_words add column if not exists rights int not null default 0;
alter table saved_words add column if not exists wrongs int not null default 0;
alter table saved_words add column if not exists learned_at timestamptz;
alter table saved_words add column if not exists last_at timestamptz;
alter table saved_words add column if not exists deleted_at timestamptz;
create table if not exists v_lists (
  id bigserial primary key, user_id uuid not null references users on delete cascade, name text not null, source text not null default 'manual' check (source in ('manual','file','ai')), created_at timestamptz not null default now()
);
create index if not exists v_lists_user on v_lists(user_id);
create table if not exists v_list_words (
  list_id bigint not null references v_lists on delete cascade, word_id bigint not null references saved_words on delete cascade, added_at timestamptz not null default now(), primary key (list_id, word_id)
);
create index if not exists v_list_words_word on v_list_words(word_id);
create table if not exists v_reviews (
  id bigserial primary key, user_id uuid not null references users on delete cascade, word_id bigint not null references saved_words on delete cascade,
  kind text not null check (kind in ('new','review','learn','extra')), form text not null, ok boolean not null, seconds int not null default 0, created_at timestamptz not null default now()
);
create index if not exists v_reviews_user on v_reviews(user_id, created_at desc);
create index if not exists v_reviews_time on v_reviews(created_at);
create table if not exists v_prefs (
  user_id uuid primary key references users on delete cascade, new_per_day int not null default 10, review_per_day int not null default 60, batch int not null default 8,
  ai_ok_at timestamptz, ai_off_at timestamptz
);
create table if not exists v_ai_requests (
  id bigserial primary key, user_id uuid not null references users on delete cascade, kind text not null, status text not null, suggested int not null default 0, saved int not null default 0, created_at timestamptz not null default now()
);
create table if not exists v_push (
  endpoint text primary key, user_id uuid not null references users on delete cascade, p256dh text not null, auth text not null, hour int not null check (hour between 0 and 23), sent_on date, created_at timestamptz not null default now()
);
create index if not exists v_push_hour on v_push(hour);
alter table users add column if not exists voice text not null default 'uk' check (voice in ('uk','us'));

-- ===== Module Game Destination (3 game theo chặng sách B1, B2, C1 & C2) =====
create table if not exists gm_sets (
  id text primary key, book text not null check (book in ('B1','B2','C')), no int not null, units text not null, topic_en text not null, topic_vi text not null, grammar_vi text not null,
  words jsonb not null, grammar jsonb not null, status text not null default 'published' check (status in ('draft','published','archived')), updated_at timestamptz not null default now()
);
create table if not exists gm_maps (id text primary key, rows text[] not null, status text not null default 'published' check (status in ('published','archived')));
create table if not exists gm_sessions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references users on delete cascade, game int not null check (game in (1,2,3,5,6,8)),
  set_id text not null references gm_sets on delete cascade, map_id text, plan jsonb not null, state jsonb not null,
  score int not null default 0, correct int not null default 0, started_at timestamptz not null default now(), deadline timestamptz not null, ended_at timestamptz, seconds int,
  status text not null default 'active' check (status in ('active','done')), reason text check (reason in ('completed','time_up','three_wrong','no_path','quit')), xp int not null default 0
);
create unique index if not exists gm_sessions_one on gm_sessions(user_id, game) where status='active';
create index if not exists gm_sessions_board on gm_sessions(set_id, game, ended_at) where status='done';
create table if not exists gm_best (
  user_id uuid not null references users on delete cascade, set_id text not null references gm_sets on delete cascade, game int not null,
  score int not null, seconds int not null, last_score int not null, plays int not null default 1, updated_at timestamptz not null default now(), primary key (user_id, set_id, game)
);
create table if not exists gm_mistakes (
  user_id uuid not null references users on delete cascade, item_id text not null, set_id text not null references gm_sets on delete cascade, kind text not null,
  given text not null default '', times int not null default 1, last_at timestamptz not null default now(), resolved_at timestamptz, primary key (user_id, item_id)
);

-- ===== Module Game phần 2: G5 Thứ tự nào đúng?, G6 Chú khỉ thông minh, G8 Loại chữ cái thừa =====
alter table gm_sets add column if not exists g5 jsonb not null default '[]';
alter table gm_sets add column if not exists g8 jsonb not null default '[]';
alter table gm_sessions drop constraint if exists gm_sessions_game_check;
alter table gm_sessions add constraint gm_sessions_game_check check (game in (1,2,3,5,6,8));
