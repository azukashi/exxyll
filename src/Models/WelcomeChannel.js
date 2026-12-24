const mongoose = require('mongoose');

const Schema = new mongoose.Schema({
    Guild: { type: String, required: true, unique: true },
    Channel: { type: String, required: true },
});

module.exports = mongoose.model('welcome-channel', Schema);
