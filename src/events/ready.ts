import { ActivityType, Events } from 'discord.js';
import chalk from 'chalk';
import type { ExxyllClient } from '../types';

export const register = (client: ExxyllClient): void => {
    client.once(Events.ClientReady, readyClient => {
        const prefix = process.env.PREFIX;
        readyClient.user.setActivity(`${prefix}help | Live at ${readyClient.guilds.cache.size} servers`, {
            type: ActivityType.Listening,
        });
        console.log(
            `${chalk.grey.bold('[INFO]  ')}${chalk.blueBright.bold(readyClient.user.tag)} ${chalk.white('is')} ${chalk.green.bold('Online')}`,
        );
    });
};

export default register;
