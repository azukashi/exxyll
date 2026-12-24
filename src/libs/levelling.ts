import { Level, type LevelDocument } from '../models/Level';

export const xpFor = (level: number): number => 100 * level * level;

export const levelFor = (xp: number): number => Math.floor(Math.sqrt(Math.max(xp, 0) / 100));

export interface LevelResult extends LevelDocument {
    leveledUp: boolean;
}

export const appendXp = async (userId: string, guildId: string, amount: number): Promise<LevelResult> => {
    const doc = await Level.findOneAndUpdate(
        { userId, guildId },
        { $inc: { xp: amount }, $setOnInsert: { level: 0 } },
        { upsert: true, new: true },
    ).lean();
    const level = levelFor(doc.xp);
    const leveledUp = level > doc.level;
    if (level !== doc.level) await Level.updateOne({ userId, guildId }, { level });
    return { userId, guildId, xp: doc.xp, level, leveledUp };
};

export const fetchLevel = async (userId: string, guildId: string): Promise<LevelDocument | null> =>
    Level.findOne({ userId, guildId }).lean();

export const leaderboard = async (guildId: string, limit = 10): Promise<LevelDocument[]> =>
    Level.find({ guildId }).sort({ xp: -1 }).limit(limit).lean();
