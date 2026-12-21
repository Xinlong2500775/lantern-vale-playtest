import "./db";
import express from 'express';

const app = express();
const PORT = 4000;
app.use(express.json());
app.get('/health', (req, res) => {
    res.json({status: 'ok', 'time': new Date().toISOString()});
});
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
