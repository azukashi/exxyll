import { ShardingManager } from 'discord.js';
import chalk from 'chalk';

const manager = new ShardingManager('./src/index.ts', { token: process.env.TOKEN });
manager.on('shardCreate', shard => {
    console.log(`${chalk.grey.bold('[INFO]  ')}${chalk.white(`Launched shard ${shard.id}`)}`);
});
void manager.spawn();
