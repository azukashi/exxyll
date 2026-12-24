import { Schema, model, models, type Model } from 'mongoose';

export interface WelcomeChannelDocument {
    Guild: string;
    Channel: string;
}

const schema = new Schema<WelcomeChannelDocument>({
    Guild: { type: String, required: true, unique: true },
    Channel: { type: String, required: true },
});

export const WelcomeChannel: Model<WelcomeChannelDocument> =
    (models['welcome-channel'] as Model<WelcomeChannelDocument>) ||
    model<WelcomeChannelDocument>('welcome-channel', schema);

export default WelcomeChannel;
