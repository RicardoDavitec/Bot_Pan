--
-- PostgreSQL database dump
--

\restrict IsP2NRRbne9xLZLifW2b1NTrdv5le7PjGHi57yYjIoMDItQcFaz76oITZ1EUGZh

-- Dumped from database version 15.17 (Debian 15.17-1.pgdg13+1)
-- Dumped by pg_dump version 18.3 (Ubuntu 18.3-1.pgdg24.04+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: RegistrationSource; Type: TYPE; Schema: public; Owner: botpan
--

CREATE TYPE public."RegistrationSource" AS ENUM (
    'ASSISTED_PANEL',
    'INVITED',
    'OPEN_APP',
    'SELF_REGISTERED'
);


ALTER TYPE public."RegistrationSource" OWNER TO botpan;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: AuditLog; Type: TABLE; Schema: public; Owner: botpan
--

CREATE TABLE public."AuditLog" (
    id text NOT NULL,
    user_id text NOT NULL,
    action text NOT NULL,
    entity_type text NOT NULL,
    entity_id text,
    metadata jsonb,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."AuditLog" OWNER TO botpan;

--
-- Name: Device; Type: TABLE; Schema: public; Owner: botpan
--

CREATE TABLE public."Device" (
    id text NOT NULL,
    user_id text NOT NULL,
    device_identifier text NOT NULL,
    platform text NOT NULL,
    app_version text,
    device_name text,
    active boolean DEFAULT true NOT NULL,
    audio_permission_status text,
    location_permission_status text,
    camouflage_enabled boolean DEFAULT false NOT NULL,
    panic_mode_enabled boolean DEFAULT true NOT NULL,
    health_mode_enabled boolean DEFAULT false NOT NULL,
    health_risk_profile text,
    last_seen_at timestamp(3) without time zone,
    last_config_sync_at timestamp(3) without time zone,
    signin_token_hash text,
    signin_token_expires_at timestamp(3) without time zone,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Device" OWNER TO botpan;

--
-- Name: DeviceToken; Type: TABLE; Schema: public; Owner: botpan
--

CREATE TABLE public."DeviceToken" (
    id text NOT NULL,
    owner_type text NOT NULL,
    owner_id text NOT NULL,
    platform text NOT NULL,
    token text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    device_id text,
    updated_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."DeviceToken" OWNER TO botpan;

--
-- Name: EmergencyContact; Type: TABLE; Schema: public; Owner: botpan
--

CREATE TABLE public."EmergencyContact" (
    id text NOT NULL,
    user_id text NOT NULL,
    cpf text NOT NULL,
    name text NOT NULL,
    phone text NOT NULL,
    email text NOT NULL,
    contact_user_id text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."EmergencyContact" OWNER TO botpan;

--
-- Name: PanicEvent; Type: TABLE; Schema: public; Owner: botpan
--

CREATE TABLE public."PanicEvent" (
    id text NOT NULL,
    user_id text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status text DEFAULT 'OPEN'::text NOT NULL,
    latitude double precision NOT NULL,
    longitude double precision NOT NULL,
    accuracy_m double precision NOT NULL,
    captured_at timestamp(3) without time zone NOT NULL,
    audio_url text,
    audio_duration_s integer DEFAULT 30 NOT NULL,
    address_street text,
    address_neighborhood text,
    address_city text,
    address_state text,
    device_id text,
    event_type text DEFAULT 'PANIC'::text NOT NULL,
    trigger_mode text
);


ALTER TABLE public."PanicEvent" OWNER TO botpan;

--
-- Name: PanicEventReadReceipt; Type: TABLE; Schema: public; Owner: botpan
--

CREATE TABLE public."PanicEventReadReceipt" (
    id text NOT NULL,
    panic_event_id text NOT NULL,
    contact_user_id text NOT NULL,
    read_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."PanicEventReadReceipt" OWNER TO botpan;

--
-- Name: PanicNotificationLog; Type: TABLE; Schema: public; Owner: botpan
--

CREATE TABLE public."PanicNotificationLog" (
    id text NOT NULL,
    panic_event_id text NOT NULL,
    target_token text NOT NULL,
    success boolean NOT NULL,
    error text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    attempt_type text,
    platform text,
    target_contact_id text,
    target_user_id text
);


ALTER TABLE public."PanicNotificationLog" OWNER TO botpan;

--
-- Name: RefreshToken; Type: TABLE; Schema: public; Owner: botpan
--

CREATE TABLE public."RefreshToken" (
    id text NOT NULL,
    user_id text NOT NULL,
    token_hash text NOT NULL,
    expires_at timestamp(3) without time zone NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."RefreshToken" OWNER TO botpan;

--
-- Name: User; Type: TABLE; Schema: public; Owner: botpan
--

CREATE TABLE public."User" (
    id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    cpf text NOT NULL,
    password_hash text NOT NULL,
    role text DEFAULT 'USER'::text NOT NULL,
    active boolean DEFAULT true NOT NULL,
    support_only boolean DEFAULT false NOT NULL,
    cep text,
    street text,
    number text,
    complement text,
    neighborhood text,
    city text,
    state text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    registration_source public."RegistrationSource" DEFAULT 'OPEN_APP'::public."RegistrationSource" NOT NULL,
    must_change_password boolean DEFAULT false NOT NULL
);


ALTER TABLE public."User" OWNER TO botpan;

--
-- Name: AuditLog AuditLog_pkey; Type: CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."AuditLog"
    ADD CONSTRAINT "AuditLog_pkey" PRIMARY KEY (id);


--
-- Name: DeviceToken DeviceToken_pkey; Type: CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."DeviceToken"
    ADD CONSTRAINT "DeviceToken_pkey" PRIMARY KEY (id);


--
-- Name: Device Device_pkey; Type: CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."Device"
    ADD CONSTRAINT "Device_pkey" PRIMARY KEY (id);


--
-- Name: EmergencyContact EmergencyContact_pkey; Type: CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."EmergencyContact"
    ADD CONSTRAINT "EmergencyContact_pkey" PRIMARY KEY (id);


--
-- Name: PanicEventReadReceipt PanicEventReadReceipt_pkey; Type: CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."PanicEventReadReceipt"
    ADD CONSTRAINT "PanicEventReadReceipt_pkey" PRIMARY KEY (id);


--
-- Name: PanicEvent PanicEvent_pkey; Type: CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."PanicEvent"
    ADD CONSTRAINT "PanicEvent_pkey" PRIMARY KEY (id);


--
-- Name: PanicNotificationLog PanicNotificationLog_pkey; Type: CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."PanicNotificationLog"
    ADD CONSTRAINT "PanicNotificationLog_pkey" PRIMARY KEY (id);


--
-- Name: RefreshToken RefreshToken_pkey; Type: CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."RefreshToken"
    ADD CONSTRAINT "RefreshToken_pkey" PRIMARY KEY (id);


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: DeviceToken_device_id_idx; Type: INDEX; Schema: public; Owner: botpan
--

CREATE INDEX "DeviceToken_device_id_idx" ON public."DeviceToken" USING btree (device_id);


--
-- Name: DeviceToken_owner_type_owner_id_idx; Type: INDEX; Schema: public; Owner: botpan
--

CREATE INDEX "DeviceToken_owner_type_owner_id_idx" ON public."DeviceToken" USING btree (owner_type, owner_id);


--
-- Name: DeviceToken_owner_type_owner_id_token_key; Type: INDEX; Schema: public; Owner: botpan
--

CREATE UNIQUE INDEX "DeviceToken_owner_type_owner_id_token_key" ON public."DeviceToken" USING btree (owner_type, owner_id, token);


--
-- Name: Device_device_identifier_idx; Type: INDEX; Schema: public; Owner: botpan
--

CREATE INDEX "Device_device_identifier_idx" ON public."Device" USING btree (device_identifier);


--
-- Name: Device_signin_token_hash_key; Type: INDEX; Schema: public; Owner: botpan
--

CREATE UNIQUE INDEX "Device_signin_token_hash_key" ON public."Device" USING btree (signin_token_hash);


--
-- Name: Device_user_id_device_identifier_key; Type: INDEX; Schema: public; Owner: botpan
--

CREATE UNIQUE INDEX "Device_user_id_device_identifier_key" ON public."Device" USING btree (user_id, device_identifier);


--
-- Name: Device_user_id_idx; Type: INDEX; Schema: public; Owner: botpan
--

CREATE INDEX "Device_user_id_idx" ON public."Device" USING btree (user_id);


--
-- Name: PanicEventReadReceipt_panic_event_id_contact_user_id_key; Type: INDEX; Schema: public; Owner: botpan
--

CREATE UNIQUE INDEX "PanicEventReadReceipt_panic_event_id_contact_user_id_key" ON public."PanicEventReadReceipt" USING btree (panic_event_id, contact_user_id);


--
-- Name: PanicEvent_device_id_idx; Type: INDEX; Schema: public; Owner: botpan
--

CREATE INDEX "PanicEvent_device_id_idx" ON public."PanicEvent" USING btree (device_id);


--
-- Name: PanicEvent_user_id_event_type_idx; Type: INDEX; Schema: public; Owner: botpan
--

CREATE INDEX "PanicEvent_user_id_event_type_idx" ON public."PanicEvent" USING btree (user_id, event_type);


--
-- Name: PanicNotificationLog_panic_event_id_idx; Type: INDEX; Schema: public; Owner: botpan
--

CREATE INDEX "PanicNotificationLog_panic_event_id_idx" ON public."PanicNotificationLog" USING btree (panic_event_id);


--
-- Name: PanicNotificationLog_target_user_id_idx; Type: INDEX; Schema: public; Owner: botpan
--

CREATE INDEX "PanicNotificationLog_target_user_id_idx" ON public."PanicNotificationLog" USING btree (target_user_id);


--
-- Name: RefreshToken_token_hash_key; Type: INDEX; Schema: public; Owner: botpan
--

CREATE UNIQUE INDEX "RefreshToken_token_hash_key" ON public."RefreshToken" USING btree (token_hash);


--
-- Name: User_cpf_key; Type: INDEX; Schema: public; Owner: botpan
--

CREATE UNIQUE INDEX "User_cpf_key" ON public."User" USING btree (cpf);


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: botpan
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: AuditLog AuditLog_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."AuditLog"
    ADD CONSTRAINT "AuditLog_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: DeviceToken DeviceToken_device_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."DeviceToken"
    ADD CONSTRAINT "DeviceToken_device_id_fkey" FOREIGN KEY (device_id) REFERENCES public."Device"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Device Device_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."Device"
    ADD CONSTRAINT "Device_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: EmergencyContact EmergencyContact_contact_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."EmergencyContact"
    ADD CONSTRAINT "EmergencyContact_contact_user_id_fkey" FOREIGN KEY (contact_user_id) REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: EmergencyContact EmergencyContact_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."EmergencyContact"
    ADD CONSTRAINT "EmergencyContact_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: PanicEventReadReceipt PanicEventReadReceipt_panic_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."PanicEventReadReceipt"
    ADD CONSTRAINT "PanicEventReadReceipt_panic_event_id_fkey" FOREIGN KEY (panic_event_id) REFERENCES public."PanicEvent"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: PanicEvent PanicEvent_device_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."PanicEvent"
    ADD CONSTRAINT "PanicEvent_device_id_fkey" FOREIGN KEY (device_id) REFERENCES public."Device"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: PanicEvent PanicEvent_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."PanicEvent"
    ADD CONSTRAINT "PanicEvent_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: PanicNotificationLog PanicNotificationLog_panic_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."PanicNotificationLog"
    ADD CONSTRAINT "PanicNotificationLog_panic_event_id_fkey" FOREIGN KEY (panic_event_id) REFERENCES public."PanicEvent"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: RefreshToken RefreshToken_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: botpan
--

ALTER TABLE ONLY public."RefreshToken"
    ADD CONSTRAINT "RefreshToken_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict IsP2NRRbne9xLZLifW2b1NTrdv5le7PjGHi57yYjIoMDItQcFaz76oITZ1EUGZh

