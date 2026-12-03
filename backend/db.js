const path = require('node:path')
const Database = require('better-sqlite3')

const db = new Database(path.join(__dirname, 'portfolio.db'))

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS profile (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    location TEXT NOT NULL,
    age INTEGER NOT NULL,
    gender TEXT NOT NULL,
    github TEXT NOT NULL,
    research_direction TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS education (
    id INTEGER PRIMARY KEY,
    profile_id INTEGER NOT NULL REFERENCES profile(id),
    school TEXT NOT NULL,
    major TEXT NOT NULL,
    period TEXT NOT NULL,
    gpa TEXT NOT NULL,
    rank TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY,
    profile_id INTEGER NOT NULL REFERENCES profile(id),
    name TEXT NOT NULL,
    status TEXT
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY,
    profile_id INTEGER NOT NULL REFERENCES profile(id),
    name TEXT NOT NULL,
    role TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS awards (
    id INTEGER PRIMARY KEY,
    profile_id INTEGER NOT NULL REFERENCES profile(id),
    name TEXT NOT NULL
  );
`)

function seedDatabase() {
  const profileCount = db.prepare('SELECT COUNT(*) AS count FROM profile').get().count
  if (profileCount > 0) return

  const insert = db.transaction(() => {
    const profileId = db.prepare(`
      INSERT INTO profile
        (name, phone, email, location, age, gender, github, research_direction)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Chen Zhuo',
      '15160702850',
      'dragongodsama@qq.com',
      'Xiamen, Fujian',
      21,
      'Male',
      'https://github.com/DragonGodSAMA',
      'EEG (MNE)',
    ).lastInsertRowid

    db.prepare(`
      INSERT INTO education (profile_id, school, major, period, gpa, rank)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      profileId,
      'Beijing University of Posts and Telecommunications',
      'Digital Media & Technology',
      '2024-2028',
      '3.54/4.00',
      '27/101',
    )

    const insertSkill = db.prepare(`
      INSERT INTO skills (profile_id, name, status)
      VALUES (?, ?, ?)
    `)
    for (const skill of ['C', 'Python', 'Vue', 'MySQL', 'TS', 'Blender', 'UI Design']) {
      insertSkill.run(profileId, skill, null)
    }
    insertSkill.run(profileId, 'EEG research', 'learning')

    const insertProject = db.prepare(`
      INSERT INTO projects (profile_id, name, role)
      VALUES (?, ?, ?)
    `)
    insertProject.run(profileId, 'Huawei Software Development', 'Team Lead')
    insertProject.run(profileId, 'DragonGodPhone Web', 'Project Lead')
    insertProject.run(profileId, 'Lulu Rideshare', 'Full-stack Lead')
    insertProject.run(profileId, 'Math Modeling', 'Team Lead (QUBO + Annealing)')

    const insertAward = db.prepare(`
      INSERT INTO awards (profile_id, name)
      VALUES (?, ?)
    `)
    insertAward.run(profileId, 'Asia-Pacific Math Modeling 3rd Prize')
    insertAward.run(profileId, 'National College Math Competition 1st Prize')
  })

  insert()
}

function getProfile() {
  const profile = db.prepare('SELECT * FROM profile ORDER BY id LIMIT 1').get()
  if (!profile) return null

  return {
    name: profile.name,
    phone: profile.phone,
    email: profile.email,
    location: profile.location,
    age: profile.age,
    gender: profile.gender,
    github: profile.github,
    researchDirection: profile.research_direction,
    education: db.prepare(`
      SELECT school, major, period, gpa, rank
      FROM education
      WHERE profile_id = ?
    `).all(profile.id),
    skills: db.prepare(`
      SELECT name, status
      FROM skills
      WHERE profile_id = ?
      ORDER BY id
    `).all(profile.id),
    projects: db.prepare(`
      SELECT name, role
      FROM projects
      WHERE profile_id = ?
      ORDER BY id
    `).all(profile.id),
    awards: db.prepare(`
      SELECT name
      FROM awards
      WHERE profile_id = ?
      ORDER BY id
    `).all(profile.id).map((award) => award.name),
  }
}

seedDatabase()

module.exports = { db, getProfile }
