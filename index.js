import parseDuration from 'parse-duration';

export const formats = {
  'human-duration': (value) => millisOf(value) >= 0,
  'positive-human-duration': (value) => millisOf(value) > 0,
};

export default function addFormats(ajv, names = Object.keys(formats)) {
  for (const name of names) {
    if (!Object.hasOwn(formats, name)) throw new Error(`Unknown format '${name}'. The formats are ${Object.keys(formats).join(', ')}`);
    ajv.addFormat(name, { type: 'string', validate: formats[name] });
  }
  return ajv;
}

function millisOf(value) {
  const millis = parseDuration(value);
  return Number.isFinite(millis) ? millis : Number.NaN;
}
