import type { ExxyllClient } from '../types';
import { Reminder, type ReminderDocument } from '../models/Reminder';
import { logError } from './log';

const MAX_TIMEOUT = 2_147_483_647;
const timers = new Map<string, NodeJS.Timeout>();

interface StoredReminder extends ReminderDocument {
    _id: unknown;
}

const deliver = async (client: ExxyllClient, reminder: StoredReminder): Promise<void> => {
    timers.delete(String(reminder._id));
    const remove = () =>
        Reminder.deleteOne({ _id: reminder._id }).catch(err =>
            logError('reminder-delete', err, { reminder: String(reminder._id) }),
        );
    let channel;
    try {
        channel = await client.channels.fetch(reminder.channelId);
    } catch (err) {
        if ((err as { code?: number }).code === 10003) await remove();
        else logError('reminder-deliver', err, { reminder: String(reminder._id), channel: reminder.channelId });
        return;
    }
    if (!channel?.isTextBased() || !('send' in channel)) {
        await remove();
        return;
    }
    try {
        await channel.send({
            content: `<@${reminder.userId}> ${reminder.text}`,
            allowedMentions: { users: [reminder.userId] },
        });
    } catch (err) {
        logError('reminder-deliver', err, { reminder: String(reminder._id), channel: reminder.channelId });
        return;
    }
    await remove();
};

const arm = (client: ExxyllClient, reminder: StoredReminder): void => {
    const key = String(reminder._id);
    const existing = timers.get(key);
    if (existing) clearTimeout(existing);
    const delay = reminder.remindAt.getTime() - Date.now();
    if (delay <= 0) {
        void deliver(client, reminder);
        return;
    }
    timers.set(
        key,
        setTimeout(() => arm(client, reminder), Math.min(delay, MAX_TIMEOUT)),
    );
};

export const scheduleReminder = async (client: ExxyllClient, input: ReminderDocument): Promise<StoredReminder> => {
    const reminder = await Reminder.create(input);
    arm(client, reminder.toObject() as StoredReminder);
    return reminder.toObject() as StoredReminder;
};

export const restoreReminders = async (client: ExxyllClient): Promise<void> => {
    const pending = await Reminder.find().lean();
    for (const reminder of pending) arm(client, reminder as StoredReminder);
};
