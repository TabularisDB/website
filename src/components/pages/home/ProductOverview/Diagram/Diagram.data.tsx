import type {ReactNode} from 'react';
import {ClaudeIcon, CursorIcon, McpIcon} from './icons/AgentIcons';
import {PostgreSQLIcon, MySQLIcon, SQLiteIcon, MongoDBIcon, RedisIcon} from '@/components/ui/Icons/PluginIcons';

export interface DiagramItem {
    label: string;
    icon?: ReactNode;
    variant?: 'plugin';
}

export const AI_AGENTS: DiagramItem[] = [
    {label: 'Claude Code', icon: <ClaudeIcon />},
    {label: 'Cursor', icon: <CursorIcon />},
    {label: 'Other MCP clients', icon: <McpIcon />},
];

export const NATIVE_DATABASES: DiagramItem[] = [
    {label: 'MySQL/MariaDB', icon: <MySQLIcon />},
    {label: 'SQLite', icon: <SQLiteIcon />},
];

export const PLUGIN_DATABASES: DiagramItem[] = [
    {label: 'MongoDB', icon: <MongoDBIcon />, variant: 'plugin'},
    {label: 'Redis', icon: <RedisIcon />, variant: 'plugin'},
    {label: 'PostgreSQL', icon: <PostgreSQLIcon />, variant: 'plugin'},
];
