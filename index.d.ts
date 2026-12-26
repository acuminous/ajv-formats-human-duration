import type Ajv from 'ajv';

export type FormatName = 'human-duration' | 'positive-human-duration';

export declare const formats: Record<FormatName, (value: string) => boolean>;

export default function addFormats<T extends Ajv>(ajv: T, names?: FormatName[]): T;
