const required = (name: string): string => {
    const value = process.env[name];
    if (!value) throw new Error(`Missing required environment variable: ${name}`);
    return value;
};

const optional = (name: string): string | undefined => process.env[name] || undefined;

const withDefault = (name: string, fallback: string): string => process.env[name] || fallback;

export const config = {
    get token(): string {
        return required('TOKEN');
    },
    get mongo(): string {
        return required('MONGO');
    },
    get ownerId(): string {
        return required('OWNERID');
    },
    get prefix(): string {
        return required('PREFIX');
    },
    suggestWebhookUrl: optional('SUGGEST_WEBHOOK_URL'),
    restartLogChannelId: optional('RESTART_LOG_CHANNEL_ID'),
    logChannelId: withDefault('LOG_CHANNEL_ID', '1337959995542863903'),
    qotd: {
        channelId: withDefault('QOTD_CHANNEL_ID', '1341024533728989285'),
        generalChannelId: withDefault('GENERAL_CHANNEL_ID', '1335333906165137510'),
        answerChannelId: withDefault('QOTD_ANSWER_CHANNEL_ID', '1341033772228935681'),
        roleId: withDefault('QOTD_ROLE_ID', '1341021920715341885'),
    },
    reactions: {
        contentChannelId: withDefault('CONTENT_CHANNEL_ID', '1335336518981521459'),
        liveChannelId: withDefault('LIVE_CHANNEL_ID', '1335336608592822302'),
        introductionChannelId: withDefault('INTRODUCTION_CHANNEL_ID', '1335474976391827460'),
        joinChannelId: withDefault('JOIN_CHANNEL_ID', '1335332947514888299'),
        leaveChannelId: withDefault('LEAVE_CHANNEL_ID', '1337408113359458405'),
    },
};

export const validateConfig = (): void => {
    const missing = ['TOKEN', 'MONGO', 'OWNERID', 'PREFIX'].filter(name => !process.env[name]);
    if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
};
