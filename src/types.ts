import type {
    ApplicationCommandOptionData,
    ChatInputCommandInteraction,
    Client,
    Collection,
    ContextMenuCommandInteraction,
    Guild,
    GuildMember,
    Message,
    MessageCreateOptions,
    PermissionResolvable,
    TextBasedChannel,
    User,
} from 'discord.js';

export interface ExxyllClient extends Client {
    commands: Collection<string, Command>;
    aliases: Collection<string, string>;
    prefixCache: Map<string, { prefix: string; expiresAt: number }>;
    prefix(message: Message): Promise<string>;
}

export interface CommandContext {
    client: ExxyllClient;
    guild: Guild;
    channel: TextBasedChannel;
    user: User;
    member: GuildMember;
    args: string[];
    options: Map<string, unknown>;
    message?: Message;
    interaction?: ChatInputCommandInteraction | ContextMenuCommandInteraction;
    reply(payload: string | MessageCreateOptions): Promise<unknown>;
    send(payload: string | MessageCreateOptions): Promise<unknown>;
}

export interface Command {
    name: string;
    description: string;
    category: string;
    aliases?: string[];
    emoji?: string;
    userPermissions?: PermissionResolvable[];
    botPermissions?: PermissionResolvable[];
    options?: ApplicationCommandOptionData[];
    slash?: boolean;
    prefix?: boolean;
    contextMenu?: 'USER' | 'MESSAGE';
    execute(ctx: CommandContext): Promise<unknown>;
}
