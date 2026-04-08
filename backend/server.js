const express = require('express');
const cors = require('cors');
const db = require('./db'); 
const path = require('path');

const app = express();

// -- Middle --
app.use(cors()); 
app.use(express.json()); 
app.use(express.static(path.join(__dirname, '../frontend')));

// -- Route 1: Add --
app.post('/api/add-transaction', async (req, res) => {
    console.log(">>> Backend: Handling ADD (INSERT)"); 
    const { amount, category, note, date, type, title } = req.body;
    
    try {
        const sql = 'INSERT INTO transactions (date, category, type, amount, note, title) VALUES (?, ?, ?, ?, ?, ?)';
        const [result] = await db.query(sql, [
            date || new Date().toISOString().slice(0, 10), 
            title,
            category, 
            type || 'EXPENSE', 
            amount, 
            note
        ]);
        res.status(200).json({ success: true, message: 'Saved successfully!' });
    } catch (err) {
        console.error('新增失败:', err.message);
        res.status(500).json({ success: false, message: 'Database error' });
    }
});

// -- Route 2: Update --
app.put('/api/update-transaction/:id', async (req, res) => {
    const { id } = req.params;
    console.log(`>>> Backend: Handling UPDATE for ID: ${id}`);
    const { amount, category, note, date, type, title } = req.body;

    try {
        const sql = 'UPDATE transactions SET date=?, title=?, category=?, type=?, amount=?, note=? WHERE id=?';
        const [result] = await db.query(sql, [date, title, category, type, amount, note, id]);
        
        if (result.affectedRows === 0) {
            return res.json({ success: false, message: '未找到该 ID 的数据，更新失败' });
        }
        res.json({ success: true, message: 'Updated successfully!' });
    } catch (err) {
        console.error('SQL 更新报错:', err.message);
        res.status(500).json({ success: false, message: '数据库更新出错' });
    }
});

// -- Route 3: Get All Transactions --
app.get('/api/transactions', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM transactions ORDER BY id DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Database error' });
    }
});

// -- Route 4: Obtain Individual details --
app.get('/api/transaction/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.query('SELECT * FROM transactions WHERE id = ?', [id]);
        if (rows.length > 0) {
            res.json(rows[0]);
        } else {
            res.status(404).json({ error: 'Not found' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Database error' });
    }
});

// -- Route 5: Delete --
app.delete('/api/delete-transaction/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM transactions WHERE id = ?', [id]);
        res.json({ success: true, message: 'Deleted successfully!' });
    } catch (err) {
        res.status(500).json({ error: 'Database error' });
    }
});

// -- Home --
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend', 'home.html'));
});

// -- Start --
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running at: http://localhost:${PORT}`);
});