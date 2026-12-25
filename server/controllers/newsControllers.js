const News = require('../models/news');

const getNews = async (req, res) => {
    try {
        const news = await News.find();

        res.json({
            news
        })
    }
    catch (err) {
        res.json({
            message: `خطا در گرفتن خبر ها: ${err.message}`,
        })
    }
}

module.exports = {
    getNews,
}