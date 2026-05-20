require('dotenv').config();

const express = require('express');
const https = require('https');
const fs = require('fs');
const cors = require('cors');
const { insertUser } = require('./services/database.service');

const options = {
	cert: fs.readFileSync('localhost.pem'),
	key: fs.readFileSync('localhost-key.pem'),
};

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.post('/register', async (req, res) => {
	const { username, password } = req.body;
	if (!username || !password)
		return res.status(400).json({ error: 'Brak danych.' });

	try {
		const id = await insertUser(username, password);
		res.status(201).json({
			message: `Zarejestrowano "${username}". ID: ${id}`,
		});
	} catch (err) {
		const duplicate = err.code === 'ER_DUP_ENTRY';
		res.status(duplicate ? 409 : 500).json({
			error: duplicate ? 'Użytkownik już istnieje.' : 'Błąd serwera.',
		});
	}
});

https.createServer(options, app).listen(3000, () => {
	console.log('https://localhost:3000');
});
