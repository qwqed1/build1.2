const { neon } = require('@neondatabase/serverless');

if (!process.env.DATABASE_URL) {
  console.error('Missing DATABASE_URL');
}

const sql = neon(process.env.DATABASE_URL || 'postgresql://invalid');

// Run a parameterized query, returns array of rows
async function query(text, params = []) {
  return sql.query(text, params);
}

// Return the first row or null
async function one(text, params = []) {
  const rows = await query(text, params);
  return rows[0] || null;
}

// Serialize a value for a JSONB column
const json = (v) => JSON.stringify(v ?? []);

// JSONB columns per table (sc_jobs.experience is plain TEXT, sc_resumes.experience is JSONB)
const JSON_COLS = {
  sc_student_profiles: ['skills'],
  sc_resumes: ['experience', 'education', 'skills', 'languages'],
  sc_jobs: ['requirements', 'benefits', 'skills'],
};

// UPDATE table SET <updates> WHERE <whereCol> = <whereVal> RETURNING *
// Column names come only from server-side whitelists in the routes.
async function updateRow(table, updates, whereCol, whereVal) {
  const keys = Object.keys(updates);
  if (keys.length === 0) return null;
  const jsonCols = JSON_COLS[table] || [];
  const sets = keys.map((k, i) => `${k} = $${i + 1}${jsonCols.includes(k) ? '::jsonb' : ''}`);
  const values = keys.map((k) => (jsonCols.includes(k) ? json(updates[k]) : updates[k]));
  values.push(whereVal);
  return one(
    `UPDATE ${table} SET ${sets.join(', ')} WHERE ${whereCol} = $${values.length} RETURNING *`,
    values
  );
}

async function getProfile(userId, role) {
  if (role === 'student') {
    return one('SELECT * FROM sc_student_profiles WHERE user_id = $1', [userId]);
  }
  return one('SELECT * FROM sc_companies WHERE user_id = $1', [userId]);
}

module.exports = { query, one, json, updateRow, getProfile };
