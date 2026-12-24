import { ShardingManager } from 'discord.js';
import chalk from 'chalk';
import 'dotenv/config';

const manager = new ShardingManager('./dist/src/index.js', { token: process.env.TOKEN });
manager.on('shardCreate', shard => {
    console.log(`${chalk.grey.bold('[INFO]  ')}${chalk.white(`Launched shard ${shard.id}`)}`);
});
void manager.spawn();
