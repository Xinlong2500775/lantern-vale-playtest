import bcrypt from "bcryptjs";
import { db } from "./db";

//Start fresh everytime we seed (Children first, because of foreign key constraints)
db.exec(`
    DELETE FROM sessions;
    DELETE FROM playtest_members;
    DELETE FROM playtests;
    DELETE FROM users;
    DELETE FROM studios;
    DELETE FROM sqlite_sequence;
`);

// ALL demo accounts share one password, hashed once
const DEMO_PASSWORD = "demo1234";
const hash = bcrypt.hashSync(DEMO_PASSWORD, 10);

// Create a demo studio
const studio = db.prepare("INSERT INTO studios (name) VALUES (?)").run("Juniper Studio");
const studioId = Number(studio.lastInsertRowid);

//The preconfigured playtest, with its research question and join code
const playtest = db
    .prepare("INSERT INTO playtests (studio_id, title, research_question, join_code) VALUES (?, ?, ?, ?)")
    .run(studioId, "Lantern Vale","Where does a first-time player search for the switch that opens the north gate?", "GATE-2026");
const playtestId = Number(playtest.lastInsertRowid);

// The four demo accounts 
const addUser = db.prepare("INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)");
const ResearcherId = Number(addUser.run("researcher@juniper.test", "Riley (Researcher)", hash).lastInsertRowid);
const ObserverId = Number(addUser.run("observer@juniper.test", "Ollie (Observer)", hash).lastInsertRowid);
addUser.run("player@juniper.test", "Parker (Player)", hash);
addUser.run("outsider@juniper.test", "Oscar (Outsider)", hash);

// Memberships: Who can access Lantern Vale playtest
const addMember = db.prepare("INSERT INTO playtest_members (playtest_id, user_id, role) VALUES (?, ?, ?)");
addMember.run(playtestId, ResearcherId, "researcher");
addMember.run(playtestId, ObserverId, "observer");
// The player gets a membership only after entering the join code GATE-2026
// The outsider never gets one, so they cannot access the playtest. This is to test that the join code works correctly.

// The preconfigured session, waiting for a player to join
db.prepare("INSERT INTO sessions (playtest_id) VALUES (?)").run(playtestId);

console.log("Seeded Lantern Vale playtest with 1 session (join code GATE-2026)");
console.log(`Accounts: researcher / observer / player / outsider @juniper.test, password: ${DEMO_PASSWORD}`);