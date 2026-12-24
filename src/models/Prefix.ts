import { Schema, model, models, type Model } from 'mongoose';

export interface PrefixDocument {
    Guild: string;
    Prefix: string;
}

const schema = new Schema<PrefixDocument>({
    Guild: { type: String, required: true, unique: true },
    Prefix: { type: String, required: true },
});

export const Prefix: Model<PrefixDocument> =
    (models.prefix as Model<PrefixDocument>) || model<PrefixDocument>('prefix', schema);

export default Prefix;
