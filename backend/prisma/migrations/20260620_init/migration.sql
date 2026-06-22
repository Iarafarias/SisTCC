CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE role AS ENUM ('COORDINATION', 'ADVISOR', 'STUDENT');
CREATE TYPE student_status AS ENUM ('ACTIVE', 'ON_HOLD', 'COMPLETED');
CREATE TYPE meeting_status AS ENUM ('SCHEDULED', 'COMPLETED', 'CANCELED');
CREATE TYPE task_status AS ENUM ('PENDING', 'IN_PROGRESS', 'DONE');
CREATE TYPE notification_type AS ENUM (
  'MEETING_CREATED',
  'MEETING_UPDATED',
  'TASK_CREATED',
  'TASK_UPDATED',
  'GENERAL'
);

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(120) NOT NULL,
  email varchar(255) NOT NULL UNIQUE,
  password_hash varchar(255) NOT NULL,
  role role NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE advisors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  expertise_area varchar(120),
  max_advisees integer NOT NULL DEFAULT 20,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fk_advisors_user FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE TABLE students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  advisor_id uuid NOT NULL,
  registration_number varchar(40) NOT NULL UNIQUE,
  tcc_title varchar(255),
  status student_status NOT NULL DEFAULT 'ACTIVE',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fk_students_user FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_students_advisor FOREIGN KEY (advisor_id)
    REFERENCES advisors(id)
    ON DELETE RESTRICT
);

CREATE TABLE meetings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  advisor_id uuid NOT NULL,
  student_id uuid NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  location varchar(180),
  meeting_link varchar(500),
  minutes text,
  status meeting_status NOT NULL DEFAULT 'SCHEDULED',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ck_meetings_ends_after_start
    CHECK (ends_at IS NULL OR ends_at >= starts_at),
  CONSTRAINT fk_meetings_advisor FOREIGN KEY (advisor_id)
    REFERENCES advisors(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_meetings_student FOREIGN KEY (student_id)
    REFERENCES students(id)
    ON DELETE RESTRICT
);

CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  advisor_id uuid NOT NULL,
  student_id uuid NOT NULL,
  title varchar(160) NOT NULL,
  description text,
  due_date date NOT NULL,
  status task_status NOT NULL DEFAULT 'PENDING',
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fk_tasks_advisor FOREIGN KEY (advisor_id)
    REFERENCES advisors(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_tasks_student FOREIGN KEY (student_id)
    REFERENCES students(id)
    ON DELETE RESTRICT
);

CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  meeting_id uuid,
  task_id uuid,
  title varchar(160) NOT NULL,
  message text NOT NULL,
  type notification_type NOT NULL DEFAULT 'GENERAL',
  is_read boolean NOT NULL DEFAULT false,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_notifications_meeting FOREIGN KEY (meeting_id)
    REFERENCES meetings(id)
    ON DELETE SET NULL,
  CONSTRAINT fk_notifications_task FOREIGN KEY (task_id)
    REFERENCES tasks(id)
    ON DELETE SET NULL,
  CONSTRAINT ck_notifications_ref
    CHECK (meeting_id IS NOT NULL OR task_id IS NOT NULL OR type = 'GENERAL')
);

CREATE INDEX idx_students_advisor_id ON students(advisor_id);
CREATE UNIQUE INDEX ux_students_id_advisor ON students(id, advisor_id);

CREATE INDEX idx_meetings_advisor_id ON meetings(advisor_id);
CREATE INDEX idx_meetings_student_id ON meetings(student_id);
CREATE INDEX idx_meetings_starts_at ON meetings(starts_at);

CREATE INDEX idx_tasks_advisor_id ON tasks(advisor_id);
CREATE INDEX idx_tasks_student_id ON tasks(student_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);

CREATE INDEX idx_notifications_user_is_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_meeting_id ON notifications(meeting_id);
CREATE INDEX idx_notifications_task_id ON notifications(task_id);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_set_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_advisors_set_updated_at
BEFORE UPDATE ON advisors
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_students_set_updated_at
BEFORE UPDATE ON students
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_meetings_set_updated_at
BEFORE UPDATE ON meetings
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_tasks_set_updated_at
BEFORE UPDATE ON tasks
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- Enforce advisor ownership consistency for meetings/tasks.
CREATE OR REPLACE FUNCTION validate_advisor_student_link()
RETURNS trigger AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM students s
    WHERE s.id = NEW.student_id
      AND s.advisor_id = NEW.advisor_id
  ) THEN
    RAISE EXCEPTION 'student_id % is not linked to advisor_id %', NEW.student_id, NEW.advisor_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_meetings_validate_advisor_student
BEFORE INSERT OR UPDATE ON meetings
FOR EACH ROW
EXECUTE FUNCTION validate_advisor_student_link();

CREATE TRIGGER trg_tasks_validate_advisor_student
BEFORE INSERT OR UPDATE ON tasks
FOR EACH ROW
EXECUTE FUNCTION validate_advisor_student_link();
