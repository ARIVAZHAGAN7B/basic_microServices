CREATE DATABASE IF NOT EXISTS group_portal;
USE group_portal;

CREATE TABLE IF NOT EXISTS groups (
  group_id CHAR(36) PRIMARY KEY,
  group_code VARCHAR(20) UNIQUE NOT NULL,
  group_name VARCHAR(100) NOT NULL,
  tier ENUM('D', 'C', 'B', 'A') DEFAULT 'D',
  status ENUM('Active', 'Empty', 'Frozen') DEFAULT 'Empty',
  max_size INT NOT NULL DEFAULT 11,
  accepting_applications TINYINT(1) DEFAULT 1,
  created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  current_phase_id CHAR(36) NULL
);

CREATE TABLE IF NOT EXISTS memberships (
  membership_id CHAR(36) PRIMARY KEY,
  student_id VARCHAR(30) NOT NULL,
  group_id CHAR(36) NOT NULL,
  role ENUM('Captain', 'Vice', 'Strategist', 'Manager', 'Member') DEFAULT 'Member',
  join_date DATE NOT NULL,
  leave_date DATE NULL,
  eligibility_status ENUM('Eligible', 'Ineligible', 'Incubation') DEFAULT 'Eligible',
  incubation_end_date DATE NULL,
  CONSTRAINT fk_memberships_group FOREIGN KEY (group_id) REFERENCES groups(group_id)
);

CREATE TABLE IF NOT EXISTS join_requests (
  request_id CHAR(36) PRIMARY KEY,
  student_id VARCHAR(30) NOT NULL,
  group_id CHAR(36) NOT NULL,
  request_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
  decision_by VARCHAR(60) NULL,
  decision_reason VARCHAR(255) NULL,
  decision_date DATETIME NULL,
  CONSTRAINT fk_join_requests_group FOREIGN KEY (group_id) REFERENCES groups(group_id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  audit_id CHAR(36) PRIMARY KEY,
  actor_id VARCHAR(60) NOT NULL,
  action_type VARCHAR(80) NOT NULL,
  target_type VARCHAR(80) NOT NULL,
  target_id VARCHAR(80) NOT NULL,
  reason_code VARCHAR(255) NOT NULL,
  action_time DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO groups (group_id, group_code, group_name, tier, status, max_size, accepting_applications)
VALUES
('11111111-1111-1111-1111-111111111111', 'GRP-D-01', 'Delta Innovators', 'D', 'Active', 11, 1),
('22222222-2222-2222-2222-222222222222', 'GRP-C-04', 'Circuit Breakers', 'C', 'Active', 11, 1),
('33333333-3333-3333-3333-333333333333', 'GRP-B-02', 'Byte Builders', 'B', 'Frozen', 11, 0);

INSERT IGNORE INTO memberships (membership_id, student_id, group_id, role, join_date, eligibility_status)
VALUES
('aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'STU1001', '11111111-1111-1111-1111-111111111111', 'Captain', '2026-01-01', 'Eligible'),
('aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'STU1002', '11111111-1111-1111-1111-111111111111', 'Member', '2026-01-01', 'Eligible'),
('bbbbbbb1-bbbb-bbbb-bbbb-bbbbbbbbbbb1', 'STU2001', '22222222-2222-2222-2222-222222222222', 'Captain', '2026-01-01', 'Eligible');
