import { Schema, model, models, type Model } from 'mongoose';

export interface LevelDocument {
    userId: string;
    guildId: string;
    xp: number;
    level: number;
}

const schema = new Schema<LevelDocument>({
    userId: { type: String, required: true },
    guildId: { type: String, required: true },
    xp: { type: Number, required: true, default: 0 },
    level: { type: Number, required: true, default: 0 },
});

schema.index({ userId: 1, guildId: 1 }, { unique: true });
schema.index({ guildId: 1, xp: -1 });

export const Level: Model<LevelDocument> =
    (models.level as Model<LevelDocument>) || model<LevelDocument>('level', schema);

export default Level;
