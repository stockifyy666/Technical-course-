-- Adds written (descriptive) questions graded by the instructor.
-- Run once in Supabase Dashboard -> SQL Editor. Safe to re-run.

-- Questions: a type, and MCQ-only columns become optional
alter table public.questions add column if not exists type text not null default 'mcq';
alter table public.questions add column if not exists marks int not null default 1;
alter table public.questions add column if not exists model_answer text;
alter table public.questions alter column options drop not null;
alter table public.questions alter column correct_index drop not null;
alter table public.questions drop constraint if exists questions_options_check;
alter table public.questions drop constraint if exists questions_correct_index_check;
alter table public.questions drop constraint if exists questions_type_check;
alter table public.questions drop constraint if exists questions_shape_check;
alter table public.questions add constraint questions_type_check check (type in ('mcq', 'written'));
alter table public.questions add constraint questions_shape_check check (
  (type = 'mcq' and array_length(options, 1) = 4 and correct_index between 0 and 3)
  or (type = 'written' and marks between 1 and 100)
);

-- Attempts: written questions, answers and the instructor's grades
alter table public.attempts add column if not exists written_ids uuid[] not null default '{}';
alter table public.attempts add column if not exists written_answers jsonb not null default '{}'::jsonb;
alter table public.attempts add column if not exists written_grades jsonb not null default '{}'::jsonb;
alter table public.attempts add column if not exists written_score numeric;
alter table public.attempts add column if not exists written_total int not null default 0;
alter table public.attempts add column if not exists written_status text not null default 'none';
alter table public.attempts drop constraint if exists attempts_written_status_check;
alter table public.attempts add constraint attempts_written_status_check
  check (written_status in ('none', 'pending', 'graded'));
