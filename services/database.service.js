const crypto = require('crypto');
const argon2 = require('argon2');
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
	host: process.env.DB_HOST,
	user: process.env.DB_USER,
	password: process.env.DB_PASS,
	database: process.env.DB_NAME,
});

async function insertUser(rawUsername, rawPassword) {
	const pepper = process.env.USERNAME_PEPPER || 'change-it';

	const usernameHash = crypto
		.createHmac('sha256', pepper)
		.update(rawUsername)
		.digest('hex');

	const passwordHash = await argon2.hash(rawPassword);

	const [result] = await pool.execute(
		'INSERT INTO users (username, password) VALUES (?, ?)',
		[usernameHash, passwordHash],
	);

	return result.insertId;
}

module.exports = { insertUser };
