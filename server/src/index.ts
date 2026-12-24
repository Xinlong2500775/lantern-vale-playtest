import "./db";
import express from 'express';
import { authRouter } from "./auth";

const app = express();
const PORT = 4000;
app.use(express.json());
app.use('/auth', authRouter);
app.get('/health', (req, res) => {
    res.json({status: 'ok', 'time': new Date().toISOString()});
});
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
