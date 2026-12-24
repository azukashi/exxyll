import { ShardingManager } from 'discord.js';
import chalk from 'chalk';
import { config } from '../libs/config';

const manager = new ShardingManager('./src/index.ts', { token: config.token });
manager.on('shardCreate', shard => {
    console.log(`${chalk.grey.bold('[INFO]  ')}${chalk.white(`Launched shard ${shard.id}`)}`);
});
void manager.spawn();
