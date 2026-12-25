const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: true,
        required: true,
    },
    fullname: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: [
            "مدیریت",
            "ادمین",
            "دارنده | صاحب"
        ],
        required: true
    },
    password: {
        type: String,
        required: true,
        trim: false
    }
})

module.exports = mongoose.model("Admin", adminSchema);