import { Schema, model, models, type Model } from 'mongoose';

export interface ReminderDocument {
    userId: string;
    guildId: string;
    channelId: string;
    text: string;
    remindAt: Date;
}

const schema = new Schema<ReminderDocument>({
    userId: { type: String, required: true },
    guildId: { type: String, required: true },
    channelId: { type: String, required: true },
    text: { type: String, required: true },
    remindAt: { type: Date, required: true, index: true },
});

export const Reminder: Model<ReminderDocument> =
    (models.reminder as Model<ReminderDocument>) || model<ReminderDocument>('reminder', schema);

export default Reminder;
