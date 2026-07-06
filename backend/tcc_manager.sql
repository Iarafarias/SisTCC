--
-- PostgreSQL database dump
--

\restrict jVUPZkhjZPfxskVwEVPYoIEWP9ciZ85uBKxlqNE3cwb7zpzRFqX0zre9clZNIRd

-- Dumped from database version 16.14
-- Dumped by pg_dump version 16.14

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: MeetingStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."MeetingStatus" AS ENUM (
    'SCHEDULED',
    'COMPLETED',
    'CANCELED'
);


ALTER TYPE public."MeetingStatus" OWNER TO postgres;

--
-- Name: NotificationType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."NotificationType" AS ENUM (
    'MEETING_CREATED',
    'MEETING_UPDATED',
    'TASK_CREATED',
    'TASK_UPDATED',
    'GENERAL'
);


ALTER TYPE public."NotificationType" OWNER TO postgres;

--
-- Name: Role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."Role" AS ENUM (
    'COORDINATION',
    'ADVISOR',
    'STUDENT'
);


ALTER TYPE public."Role" OWNER TO postgres;

--
-- Name: StudentStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."StudentStatus" AS ENUM (
    'ACTIVE',
    'ON_HOLD',
    'COMPLETED'
);


ALTER TYPE public."StudentStatus" OWNER TO postgres;

--
-- Name: TaskStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."TaskStatus" AS ENUM (
    'PENDING',
    'IN_PROGRESS',
    'DONE'
);


ALTER TYPE public."TaskStatus" OWNER TO postgres;

--
-- Name: set_updated_at(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


ALTER FUNCTION public.set_updated_at() OWNER TO postgres;

--
-- Name: validate_advisor_student_link(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.validate_advisor_student_link() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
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
$$;


ALTER FUNCTION public.validate_advisor_student_link() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO postgres;

--
-- Name: advisors; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.advisors (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    expertise_area character varying(120),
    max_advisees integer DEFAULT 20 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.advisors OWNER TO postgres;

--
-- Name: meetings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.meetings (
    id uuid NOT NULL,
    advisor_id uuid NOT NULL,
    student_id uuid NOT NULL,
    starts_at timestamp(3) without time zone NOT NULL,
    ends_at timestamp(3) without time zone,
    location character varying(180),
    meeting_link character varying(500),
    minutes text,
    created_at timestamp(3) without time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    status public."MeetingStatus" DEFAULT 'SCHEDULED'::public."MeetingStatus" NOT NULL,
    CONSTRAINT ck_meetings_ends_after_start CHECK (((ends_at IS NULL) OR (ends_at >= starts_at)))
);


ALTER TABLE public.meetings OWNER TO postgres;

--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    meeting_id uuid,
    task_id uuid,
    title character varying(160) NOT NULL,
    message text NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    read_at timestamp(3) without time zone,
    created_at timestamp(3) without time zone DEFAULT now() NOT NULL,
    type public."NotificationType" DEFAULT 'GENERAL'::public."NotificationType" NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: students; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.students (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    advisor_id uuid NOT NULL,
    registration_number character varying(40) NOT NULL,
    tcc_title character varying(255),
    created_at timestamp(3) without time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    status public."StudentStatus" DEFAULT 'ACTIVE'::public."StudentStatus" NOT NULL
);


ALTER TABLE public.students OWNER TO postgres;

--
-- Name: tasks; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tasks (
    id uuid NOT NULL,
    advisor_id uuid NOT NULL,
    student_id uuid NOT NULL,
    title character varying(160) NOT NULL,
    description text,
    due_date date NOT NULL,
    completed_at timestamp(3) without time zone,
    created_at timestamp(3) without time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    status public."TaskStatus" DEFAULT 'PENDING'::public."TaskStatus" NOT NULL
);


ALTER TABLE public.tasks OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id uuid NOT NULL,
    name character varying(120) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(3) without time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    role public."Role" NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
77a378e9-45f6-4fac-9151-a797253d0317	6083ad038ec2a3a5cec4c1fbc3b0e573a3defef5c06e2cc414035c83a9f16d5c	2026-06-20 15:09:38.117274+00	20260620_init	\N	\N	2026-06-20 15:09:38.031666+00	1
e4230f29-0816-47bc-98de-8df47932a14f	e9d76e949c28a04228da750e0d6c179d75450c369add18f71e1fbae22ea19fb0	2026-06-20 15:09:44.891275+00	20260620150944_	\N	\N	2026-06-20 15:09:44.768445+00	1
\.


--
-- Data for Name: advisors; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.advisors (id, user_id, expertise_area, max_advisees, created_at, updated_at) FROM stdin;
3c7c7d01-31a7-4239-9f90-a6894338eaf7	4b0f3fa1-a562-4385-bf9a-9768678522c4	Engenharia de Software	5	2026-06-20 15:45:49.355	2026-06-20 15:45:49.355
4e875963-0c56-4dd1-99d1-bc880e28e60d	a73590c1-800b-40c3-a148-aa1a14d52d20	Análise de Dados	4	2026-07-04 17:18:52.627	2026-07-04 17:18:52.627
193019e7-e324-44ab-9589-7a07ab34623c	abb1e537-7ee3-45c4-a780-5a41c4c67b32	Algoritmos e Complexidade Computacional	3	2026-07-06 02:47:42.179	2026-07-06 02:47:42.179
\.


--
-- Data for Name: meetings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.meetings (id, advisor_id, student_id, starts_at, ends_at, location, meeting_link, minutes, created_at, updated_at, status) FROM stdin;
39a5f585-3bd7-490b-932e-b3e15e7ab50a	3c7c7d01-31a7-4239-9f90-a6894338eaf7	b8402d86-bbb7-48a0-a871-9e23c659471d	2026-06-27 17:00:00	2026-06-27 18:00:00	Virtual - Teams	https://teams.microsoft.com/...	\N	2026-06-20 15:45:49.377	2026-06-20 15:45:49.377	SCHEDULED
ea1214cb-de28-4168-9074-8f02c24064f7	3c7c7d01-31a7-4239-9f90-a6894338eaf7	b8402d86-bbb7-48a0-a871-9e23c659471d	2026-07-07 19:00:00	2026-07-07 20:00:00	Sala de vídeo conferência	\N	Trazer resultados documentados das Análises	2026-07-04 19:07:48.04	2026-07-04 19:18:28.509	COMPLETED
5926364b-1e84-468f-a957-fb795f758b03	3c7c7d01-31a7-4239-9f90-a6894338eaf7	f2d86f47-1d89-491e-b71c-264c7e1f1d3b	2026-06-25 13:00:00	2026-06-25 14:00:00	Sala 101	\N	\N	2026-06-20 15:45:49.368	2026-07-04 19:18:36.765	CANCELED
5f136500-576b-4260-a456-1c22f3ec0733	193019e7-e324-44ab-9589-7a07ab34623c	bfef2ac9-6a3e-45bf-b5d7-016de08daf9f	2026-07-10 07:30:00	2026-07-10 08:00:00	Sala de Reuniões ( Bloco ADM )	\N	Mostrar algoritmo inicial para as pesquisas de alunos retidos	2026-07-06 02:52:01.388	2026-07-06 02:56:17.948	COMPLETED
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, user_id, meeting_id, task_id, title, message, is_read, read_at, created_at, type) FROM stdin;
5a56a432-0278-4eb1-8ebf-9d5ee196ccd5	a29882c7-5702-4514-9868-45f94da234d6	5926364b-1e84-468f-a957-fb795f758b03	\N	Reunião Agendada	Você tem uma reunião com seu orientador em 25/06 às 10:00	f	\N	2026-06-20 15:45:49.386	MEETING_CREATED
8adc9ed7-a3bd-4eee-9700-fab0a4cf922c	a29882c7-5702-4514-9868-45f94da234d6	\N	f40c3c3d-370d-41de-83f8-090577ef7d51	Nova Tarefa Atribuída	Uma nova tarefa foi atribuída a você.	f	\N	2026-06-20 15:45:49.39	TASK_CREATED
\.


--
-- Data for Name: students; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.students (id, user_id, advisor_id, registration_number, tcc_title, created_at, updated_at, status) FROM stdin;
f2d86f47-1d89-491e-b71c-264c7e1f1d3b	a29882c7-5702-4514-9868-45f94da234d6	3c7c7d01-31a7-4239-9f90-a6894338eaf7	20230001	Sistema de Gestão de TCCs	2026-06-20 15:45:49.361	2026-06-20 15:45:49.361	ACTIVE
b8402d86-bbb7-48a0-a871-9e23c659471d	a303b2a2-c48d-49d1-afc6-b43a4cfca8d9	3c7c7d01-31a7-4239-9f90-a6894338eaf7	20230002	Análise de Performance em APIs REST	2026-06-20 15:45:49.365	2026-06-20 15:45:49.365	ACTIVE
53d67f12-d766-4e5a-9afd-5090b6eff5bf	21fe530d-28bf-4cad-962a-45b70b3d1efd	4e875963-0c56-4dd1-99d1-bc880e28e60d	324412	\N	2026-07-04 17:24:51.095	2026-07-04 17:24:51.095	ACTIVE
bfef2ac9-6a3e-45bf-b5d7-016de08daf9f	c9b04cae-01d9-47c7-8a62-4661383d8ad5	193019e7-e324-44ab-9589-7a07ab34623c	342233	\N	2026-07-06 02:49:18.797	2026-07-06 02:49:18.797	ACTIVE
\.


--
-- Data for Name: tasks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tasks (id, advisor_id, student_id, title, description, due_date, completed_at, created_at, updated_at, status) FROM stdin;
4e96ebc5-da00-471f-b7a6-1449beb4063c	3c7c7d01-31a7-4239-9f90-a6894338eaf7	f2d86f47-1d89-491e-b71c-264c7e1f1d3b	Criar Gráficos das Análises	Gráficos das Análises Estudantis do Campus de Fortaleza	2026-07-05	\N	2026-07-04 19:19:53.365	2026-07-04 19:19:53.365	PENDING
f40c3c3d-370d-41de-83f8-090577ef7d51	3c7c7d01-31a7-4239-9f90-a6894338eaf7	f2d86f47-1d89-491e-b71c-264c7e1f1d3b	Finalizar capítulo de fundamentação teórica	Revisar e completar o capítulo 2 até sexta-feira.	2026-06-26	\N	2026-06-20 15:45:49.38	2026-07-04 19:20:18.815	DONE
dd853a32-d647-4d2f-8e1a-644ed338d10d	3c7c7d01-31a7-4239-9f90-a6894338eaf7	b8402d86-bbb7-48a0-a871-9e23c659471d	Executar testes de carga	Rodar suite de testes e gerar relatório de performance.	2026-06-29	\N	2026-06-20 15:45:49.385	2026-07-04 19:20:39.078	DONE
64139200-7657-41cf-b7e1-a19314101c58	193019e7-e324-44ab-9589-7a07ab34623c	bfef2ac9-6a3e-45bf-b5d7-016de08daf9f	Cria algoritmos para os script de leitura de PDF's	Cria o script utilizando o google collab e compartilhar em uma pasta no google drive	2026-07-06	\N	2026-07-06 02:53:39.948	2026-07-06 02:56:37.355	IN_PROGRESS
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, name, email, password_hash, is_active, created_at, updated_at, role) FROM stdin;
e653b391-b9d7-4b09-9164-dd76270415f4	Coordenador TCC	coordenacao@tcc.edu	$2a$10$c.BFskdpPkrN4ffMOqUZju/2n4./7XAYXIOvqA1qWNWB2Gljzk0Jq	t	2026-06-20 15:45:49.151	2026-06-20 15:45:49.151	COORDINATION
4b0f3fa1-a562-4385-bf9a-9768678522c4	Dr. João Silva	joao.silva@tcc.edu	$2a$10$nVHOgUjxKFjOqh0czAk88OV1Mz3EL5pKc4ri1GydyeNSFpZNcNgZS	t	2026-06-20 15:45:49.23	2026-06-20 15:45:49.23	ADVISOR
a29882c7-5702-4514-9868-45f94da234d6	Maria Santos	maria.santos@tcc.edu	$2a$10$03NmZCwCiSuG20GQQvrYAu9o3o5S/iP4/GLwXT6YVnHU3yhvMfMlm	t	2026-06-20 15:45:49.291	2026-06-20 15:45:49.291	STUDENT
a303b2a2-c48d-49d1-afc6-b43a4cfca8d9	Pedro Costa	pedro.costa@tcc.edu	$2a$10$rW.Q.5FF5X1Sn7XJkMvMBenxPqmHunXL5wFcUv9R35OIzVyj/dD0i	t	2026-06-20 15:45:49.352	2026-06-20 15:45:49.352	STUDENT
c3eee490-b325-4a41-aa48-75751775fa6f	Maria Souza	maria@tcc.edu	$2a$10$4c9miyDENS1J66Ukv9Hlru/40Fi4b6/HwYJJODVOZXTwPMKDFNmRi	t	2026-06-21 18:33:49.814	2026-06-21 18:33:49.814	STUDENT
647bab22-44e4-464d-9a29-1268809f2e53	Iara Rodrigues de Farias	iararfarias013@gmail.com	$2a$10$Ql6qT2h8z7qPkOU1Dq7j6.08piieCh909ahLfuSKilQ0hXK.52R1u	t	2026-07-04 00:03:11.078	2026-07-04 00:03:11.078	COORDINATION
a73590c1-800b-40c3-a148-aa1a14d52d20	Silvia Braga	silvia@email.com	$2a$10$pxYoUqGIo9Id7/CK4Kv5quSdgVDUvwjFK9Zb4yGOiA.9McIlKnwY.	t	2026-07-04 17:18:23.834	2026-07-04 17:18:23.834	ADVISOR
53b3ecd1-f90c-47d7-9abc-1a83fe9d8dbf	Júlia de Sousa	julia@gmail.com	$2a$10$yEk50KiA4KoHxzg9SqujM.QdjV8l5tGcv1s0FNkwEzAy6VDKfiTTS	t	2026-07-04 17:20:03.048	2026-07-04 17:20:03.048	STUDENT
21fe530d-28bf-4cad-962a-45b70b3d1efd	Mariana Martins	marianam@gmail.com	$2a$10$AW8Rz5cpWAPjXCyhIAb3Gu9Ict2lgfbhyQUqSFLKvycYEYIvrjDEW	t	2026-07-04 17:24:51.086	2026-07-04 17:24:51.086	STUDENT
abb1e537-7ee3-45c4-a780-5a41c4c67b32	Rafael Barros	rafael@ufc.br	$2a$10$f5a1zKf8EhH0tfBVPt27IOE49TpJcF0/mHpeCtjTKaN2N4gVz/Bu2	t	2026-07-06 02:46:50.721	2026-07-06 02:46:50.721	ADVISOR
c9b04cae-01d9-47c7-8a62-4661383d8ad5	Carla Maria	carla@gmail.com	$2a$10$x8Np7.tfEJiFlCLdbetDOO8uaqDq4rwISPJgVaCmXP/I7WSo7l/cm	t	2026-07-06 02:49:18.788	2026-07-06 02:49:18.788	STUDENT
\.


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: advisors advisors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.advisors
    ADD CONSTRAINT advisors_pkey PRIMARY KEY (id);


--
-- Name: advisors advisors_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.advisors
    ADD CONSTRAINT advisors_user_id_key UNIQUE (user_id);


--
-- Name: meetings meetings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meetings
    ADD CONSTRAINT meetings_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: students students_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_pkey PRIMARY KEY (id);


--
-- Name: students students_registration_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_registration_number_key UNIQUE (registration_number);


--
-- Name: students students_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_user_id_key UNIQUE (user_id);


--
-- Name: tasks tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: meetings_advisor_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX meetings_advisor_id_idx ON public.meetings USING btree (advisor_id);


--
-- Name: meetings_starts_at_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX meetings_starts_at_idx ON public.meetings USING btree (starts_at);


--
-- Name: meetings_student_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX meetings_student_id_idx ON public.meetings USING btree (student_id);


--
-- Name: notifications_meeting_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_meeting_id_idx ON public.notifications USING btree (meeting_id);


--
-- Name: notifications_task_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_task_id_idx ON public.notifications USING btree (task_id);


--
-- Name: notifications_user_id_is_read_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX notifications_user_id_is_read_idx ON public.notifications USING btree (user_id, is_read);


--
-- Name: students_advisor_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX students_advisor_id_idx ON public.students USING btree (advisor_id);


--
-- Name: tasks_advisor_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tasks_advisor_id_idx ON public.tasks USING btree (advisor_id);


--
-- Name: tasks_due_date_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tasks_due_date_idx ON public.tasks USING btree (due_date);


--
-- Name: tasks_student_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX tasks_student_id_idx ON public.tasks USING btree (student_id);


--
-- Name: advisors trg_advisors_set_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_advisors_set_updated_at BEFORE UPDATE ON public.advisors FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: meetings trg_meetings_set_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_meetings_set_updated_at BEFORE UPDATE ON public.meetings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: meetings trg_meetings_validate_advisor_student; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_meetings_validate_advisor_student BEFORE INSERT OR UPDATE ON public.meetings FOR EACH ROW EXECUTE FUNCTION public.validate_advisor_student_link();


--
-- Name: students trg_students_set_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_students_set_updated_at BEFORE UPDATE ON public.students FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: tasks trg_tasks_set_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_tasks_set_updated_at BEFORE UPDATE ON public.tasks FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: tasks trg_tasks_validate_advisor_student; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_tasks_validate_advisor_student BEFORE INSERT OR UPDATE ON public.tasks FOR EACH ROW EXECUTE FUNCTION public.validate_advisor_student_link();


--
-- Name: users trg_users_set_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER trg_users_set_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: advisors advisors_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.advisors
    ADD CONSTRAINT advisors_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: meetings meetings_advisor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meetings
    ADD CONSTRAINT meetings_advisor_id_fkey FOREIGN KEY (advisor_id) REFERENCES public.advisors(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: meetings meetings_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meetings
    ADD CONSTRAINT meetings_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: notifications notifications_meeting_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_meeting_id_fkey FOREIGN KEY (meeting_id) REFERENCES public.meetings(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: notifications notifications_task_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_task_id_fkey FOREIGN KEY (task_id) REFERENCES public.tasks(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: students students_advisor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_advisor_id_fkey FOREIGN KEY (advisor_id) REFERENCES public.advisors(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: students students_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: tasks tasks_advisor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_advisor_id_fkey FOREIGN KEY (advisor_id) REFERENCES public.advisors(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: tasks tasks_student_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict jVUPZkhjZPfxskVwEVPYoIEWP9ciZ85uBKxlqNE3cwb7zpzRFqX0zre9clZNIRd

