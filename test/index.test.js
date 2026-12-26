import assert from 'node:assert';
import { describe, it } from 'node:test';

import Ajv from 'ajv';

import addFormats, { formats } from '../index.js';

function validator(format, names) {
  return addFormats(new Ajv(), names).compile({ format });
}

describe('human-duration', () => {
  for (const value of ['10s', '1m', '1h 30m', '1.5m', '250ms', '0s', '10']) {
    it(`accepts ${JSON.stringify(value)}`, () => {
      assert.strictEqual(validator('human-duration')(value), true);
    });
  }

  for (const value of ['-5s', 'abc', '', 'ten seconds', '10x']) {
    it(`refuses ${JSON.stringify(value)}`, () => {
      assert.strictEqual(validator('human-duration')(value), false);
    });
  }

  it('refuses a number when the schema asks for a string', () => {
    const validate = addFormats(new Ajv()).compile({ type: 'string', format: 'human-duration' });
    assert.strictEqual(validate(10000), false);
  });
});

describe('positive-human-duration', () => {
  for (const value of ['10s', '1m', '1h 30m', '1ms', '0.5ms']) {
    it(`accepts ${JSON.stringify(value)}`, () => {
      assert.strictEqual(validator('positive-human-duration')(value), true);
    });
  }

  for (const value of ['0s', '0', '-5s', 'abc', '']) {
    it(`refuses ${JSON.stringify(value)}`, () => {
      assert.strictEqual(validator('positive-human-duration')(value), false);
    });
  }
});

describe('addFormats', () => {
  it('returns the Ajv instance it was given', () => {
    const ajv = new Ajv();
    assert.strictEqual(addFormats(ajv), ajv);
  });

  it('adds only the formats that are named', () => {
    assert.strictEqual(validator('human-duration', ['human-duration'])('10s'), true);
    assert.throws(() => validator('positive-human-duration', ['human-duration']), /unknown format "positive-human-duration"/);
  });

  it('refuses a name that is not one of its formats', () => {
    assert.throws(() => addFormats(new Ajv(), ['duration']), /Unknown format 'duration'. The formats are human-duration, positive-human-duration/);
  });

  it('exports the validation functions for use without Ajv', () => {
    assert.strictEqual(formats['human-duration']('0s'), true);
    assert.strictEqual(formats['positive-human-duration']('0s'), false);
  });

  it('reports the format that failed', () => {
    const validate = validator('positive-human-duration');
    validate('0s');
    assert.deepStrictEqual(validate.errors?.map(({ keyword, params }) => [keyword, params]), [['format', { format: 'positive-human-duration' }]]);
  });
});
