const mongoose = require('mongoose');
const chalk = require('chalk').default;

module.exports = async () => {
    if (!process.env.MONGO) throw new Error('Missing required environment variable: MONGO');

    mongoose.set('strictQuery', true);
    mongoose.set('strict', true);
    await mongoose.connect(process.env.MONGO);
    console.log(`${chalk.grey.bold('[INFO]  ')}${chalk.green.bold('Connected to the database!')}`);
};
