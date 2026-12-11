import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool, testConnection } from './db.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    await testConnection();
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', database: 'disconnected', message: error.message });
  }
});

app.get('/api/groups', async (req, res) => {
  try {
    const { tier, accepting } = req.query;
    const filters = [];
    const values = [];

    if (tier) {
      filters.push('g.tier = ?');
      values.push(tier);
    }

    if (accepting === 'true') {
      filters.push('g.accepting_applications = 1');
    }

    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT g.group_id, g.group_code, g.group_name, g.tier, g.status,
              g.max_size, g.accepting_applications,
              COUNT(m.membership_id) AS current_size,
              (g.max_size - COUNT(m.membership_id)) AS vacancies
       FROM groups g
       LEFT JOIN memberships m ON g.group_id = m.group_id AND m.leave_date IS NULL
       ${where}
       GROUP BY g.group_id
       ORDER BY g.tier DESC, g.group_name ASC`,
      values
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch groups', error: error.message });
  }
});

app.get('/api/groups/:groupId/requests', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT request_id, student_id, status, decision_reason, request_date
       FROM join_requests
       WHERE group_id = ?
       ORDER BY request_date DESC`,
      [req.params.groupId]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch join requests', error: error.message });
  }
});

app.post('/api/join-requests', async (req, res) => {
  try {
    const { student_id, group_id } = req.body;

    if (!student_id || !group_id) {
      return res.status(400).json({ message: 'student_id and group_id are required' });
    }

    const [result] = await pool.query(
      `INSERT INTO join_requests (request_id, student_id, group_id, status)
       VALUES (UUID(), ?, ?, 'Pending')`,
      [student_id, group_id]
    );

    res.status(201).json({ message: 'Join request submitted', result });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit join request', error: error.message });
  }
});

app.patch('/api/join-requests/:requestId', async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { status, decision_by, decision_reason } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      connection.release();
      return res.status(400).json({ message: 'status must be Approved or Rejected' });
    }

    await connection.beginTransaction();

    const [reqRows] = await connection.query(
      'SELECT request_id, student_id, group_id FROM join_requests WHERE request_id = ? FOR UPDATE',
      [req.params.requestId]
    );

    if (!reqRows.length) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({ message: 'Request not found' });
    }

    const request = reqRows[0];

    await connection.query(
      `UPDATE join_requests
       SET status = ?, decision_by = ?, decision_reason = ?, decision_date = NOW()
       WHERE request_id = ?`,
      [status, decision_by || 'Admin', decision_reason || null, req.params.requestId]
    );

    if (status === 'Approved') {
      await connection.query(
        `INSERT INTO memberships (membership_id, student_id, group_id, role, join_date, eligibility_status)
         VALUES (UUID(), ?, ?, 'Member', CURDATE(), 'Eligible')`,
        [request.student_id, request.group_id]
      );
    }

    await connection.query(
      `INSERT INTO audit_logs (audit_id, actor_id, action_type, target_type, target_id, reason_code)
       VALUES (UUID(), ?, ?, 'JoinRequest', ?, ?)`,
      [decision_by || 'Admin', status === 'Approved' ? 'APPROVE_REQUEST' : 'REJECT_REQUEST', req.params.requestId, decision_reason || 'N/A']
    );

    await connection.commit();
    connection.release();

    res.json({ message: `Join request ${status.toLowerCase()}` });
  } catch (error) {
    await connection.rollback();
    connection.release();
    res.status(500).json({ message: 'Failed to process join request', error: error.message });
  }
});

app.get('/api/admin/dashboard', async (_req, res) => {
  try {
    const [[groupStats]] = await pool.query(
      `SELECT COUNT(*) AS total_groups,
              SUM(CASE WHEN status = 'Active' THEN 1 ELSE 0 END) AS active_groups,
              SUM(CASE WHEN status = 'Frozen' THEN 1 ELSE 0 END) AS frozen_groups
       FROM groups`
    );

    const [[requestStats]] = await pool.query(
      `SELECT COUNT(*) AS pending_requests
       FROM join_requests
       WHERE status = 'Pending'`
    );

    const [auditRows] = await pool.query(
      `SELECT actor_id, action_type, target_type, reason_code, action_time
       FROM audit_logs
       ORDER BY action_time DESC
       LIMIT 10`
    );

    res.json({
      groupStats,
      requestStats,
      recentAuditLogs: auditRows
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch admin dashboard', error: error.message });
  }
});

app.patch('/api/admin/groups/:groupId/status', async (req, res) => {
  try {
    const { status, actor_id, reason_code } = req.body;

    if (!['Active', 'Empty', 'Frozen'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    await pool.query('UPDATE groups SET status = ? WHERE group_id = ?', [status, req.params.groupId]);

    await pool.query(
      `INSERT INTO audit_logs (audit_id, actor_id, action_type, target_type, target_id, reason_code)
       VALUES (UUID(), ?, 'CHANGE_GROUP_STATUS', 'Group', ?, ?)`,
      [actor_id || 'Admin', req.params.groupId, reason_code || 'manual_override']
    );

    res.json({ message: 'Group status updated' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update group status', error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Group portal backend running on port ${PORT}`);
});
