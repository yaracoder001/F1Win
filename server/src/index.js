const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();
const bcrypt = require('bcryptjs');
const Admin = require('../models/admin');
const { tickRaces } = require('../utils/raceEngine');
const { ensureDailyAutoSchedule } = require('../utils/autoScheduler');

const adminRoutes = require('../routes/adminRoutes');
const authRoutes = require('../routes/authRoutes');
const newsRoutes = require('../routes/newsRoutes');
const productsRoutes = require('../routes/productsRoutes');
const teamRoutes = require('../routes/teamRoutes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const port = process.env.PORT || 3000;
const mongourl = process.env.MONGO_URL;

const connectDB = async () => {
    try {
        await mongoose.connect(mongourl);
        app.listen(port, () => console.log(`PORT : ${port}`));
        console.log("DB Connected");
        ensureDailyAutoSchedule();
        setInterval(tickRaces, 5000);
    }
    catch (err) {
        console.log(err.message);
    }
};

connectDB();

app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/products", productsRoutes);
app.use("/api/team", teamRoutes);

app.post('/newAdmin', async (req, res) => {
    try {
        const { username, password, fullname, type } = req.body;
        const hashPass = await bcrypt.hash(password, 10);

        const admin = new Admin({
            username,
            fullname: fullname || username,
            type: type || "ادمین",
            password: hashPass
        });

        await admin.save();

        res.json({
            message: "ادمین با موفقیت ساخته شد",
        });
    } catch (err) {
        res.status(500).json({
            message: `خطا در ساختن ادمین: ${err.message}`,
        });
    }
});