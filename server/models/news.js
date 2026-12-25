const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema({
    image: {
        type: String,
        required: true,
        default: ""
    },
    title: {
        type: String,
        required: true
    },
    details: {
        type: String,
        required: true
    },
    event: {
        type: String,
        enum: ["رسمی", "گیم پلی", "تغییرات فروشگاه", "سیستمی", "داستانی"],
        required: true
    }
})

module.exports = mongoose.model("New", newsSchema);