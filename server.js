'use strict';

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const db = new sqlite3.Database('./db/database.sqlite');

app.use(cors());
app.use(bodyParser.json());

// Crea tabella
db.run(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
)`);

// Rotte
app.post('/api/users', (req, res) => {
    const { name, email } = req.body;
    db.run(`INSERT INTO users (name, email) VALUES (?, ?)`, [name, email], function (err) {
        if (err) return res.status(500).send({ error: err.message });
        res.send({ id: this.lastID, name, email });
    });
});

app.get('/api/users', (req, res) => {
    setTimeout(() => {
        db.all(`SELECT * FROM users`, [], (err, rows) => {
            if (err) return res.status(500).send({ error: err.message });
            res.json(rows);
        });
    }, 2000); // 2 secondi di ritardo
});

app.put('/api/users/:id', (req, res) => {
    const { name, email } = req.body;
    const { id } = req.params;
    db.run(`UPDATE users SET name = ?, email = ? WHERE id = ?`, [name, email, id], function (err) {
        if (err) return res.status(500).send({ error: err.message });
        res.send({ updated: this.changes });
    });
});

app.delete('/api/users/:id', (req, res) => {
    const { id } = req.params;
    db.run(`DELETE FROM users WHERE id = ?`, [id], function (err) {
        if (err) return res.status(500).send({ error: err.message });
        res.send({ deleted: this.changes });
    });
});

//const PORT = 5000;
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => console.log(`Backend attivo su http://localhost:${PORT}`));