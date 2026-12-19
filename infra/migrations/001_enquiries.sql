CREATE TABLE IF NOT EXISTS enquiries (
  id UUID PRIMARY KEY,
  idempotency_key UUID NOT NULL UNIQUE,
  request_hash CHAR(64) NOT NULL,
  company VARCHAR(120) NOT NULL,
  industry VARCHAR(32) NOT NULL,
  name VARCHAR(100) NOT NULL,
  job_title VARCHAR(100) NOT NULL DEFAULT '',
  work_email VARCHAR(254) NOT NULL DEFAULT '',
  phone VARCHAR(40) NOT NULL DEFAULT '',
  preferred_contact VARCHAR(8) NOT NULL CHECK (preferred_contact IN ('email', 'phone')),
  service_interest VARCHAR(120) NOT NULL,
  requirement VARCHAR(1500) NOT NULL,
  source_page VARCHAR(240) NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enquiry_delivery_jobs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  enquiry_id UUID NOT NULL UNIQUE REFERENCES enquiries(id) ON DELETE CASCADE,
  status VARCHAR(16) NOT NULL CHECK (status IN ('pending', 'sent', 'retry', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
