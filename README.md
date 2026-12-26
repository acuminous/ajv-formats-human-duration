# @acuminous/ajv-formats-human-duration

Formats for [Ajv](https://ajv.js.org) that check a duration written the way people write them in configuration, such as `10s`, `5m` or `1h 30m`.

JSON Schema's own `duration` format, which [ajv-formats](https://www.npmjs.com/package/ajv-formats) provides, accepts ISO 8601 durations such as `PT10S`. It refuses `10s`. These formats accept the strings that [parse-duration](https://www.npmjs.com/package/parse-duration) reads, so a schema and the code that converts the value to milliseconds agree on what is valid.

## Contents

- [Installation](#installation)
- [Usage](#usage)
- [Formats](#formats)
- [API](#api)

## Installation

The package needs Node.js 20 or later. Ajv and parse-duration are peer dependencies, so that your application checks its durations with the same version of parse-duration that it reads them with.

```sh
npm install @acuminous/ajv-formats-human-duration ajv parse-duration
```

## Usage

Add the formats to an Ajv instance, then name one in a schema. The example checks a configuration with two durations. `timeout` must be greater than zero, and `delay` may be zero.

```js
import Ajv from 'ajv';
import addFormats from '@acuminous/ajv-formats-human-duration';
import parseDuration from 'parse-duration';

const ajv = addFormats(new Ajv());

const validate = ajv.compile({
  type: 'object',
  properties: {
    timeout: { type: 'string', format: 'positive-human-duration' },
    delay: { type: 'string', format: 'human-duration' },
  },
});

validate({ timeout: '30s', delay: '0s' }); // true
validate({ timeout: '0s' }); // false
validate({ delay: 'soon' }); // false

const timeout = parseDuration('30s'); // 30000
```

The formats check the string and leave it as it is. Convert it to milliseconds with parse-duration when you use it.

## Formats

| Format | Accepts | Refuses |
|--------|---------|---------|
| human-duration | A duration of zero or more, such as 0s, 250ms, 10s, 1.5m and 1h 30m | A negative duration such as -5s, and a string that parse-duration cannot read, such as soon |
| positive-human-duration | A duration greater than zero | Everything human-duration refuses, and a duration that comes to zero, such as 0s |

parse-duration reads a number with no unit as milliseconds, so both formats accept `10`. The units and spellings that are valid are those of the version of parse-duration you have installed.

A format applies to strings. Ajv does not apply it to a value of another type, so give the property `type: 'string'` as well if a number should be refused.

## API

### addFormats

```js
addFormats(ajv, names);
```

Adds the formats to `ajv` and returns it. `names` is optional, and is an array naming the formats to add. Without it, both are added. A name that is not one of the formats throws an error.

### formats

```js
import { formats } from '@acuminous/ajv-formats-human-duration';

formats['human-duration']('10s'); // true
```

The validation functions, by format name, for use without Ajv. Each takes a string and returns a boolean.
