export const schema = {
  type: 'object',
  properties: {
    language: {
      type: 'string',
      description: 'ISO 639-1 language code of the user message (e.g., "en", "ru", "es")',
    },
    queries: {
      type: 'array',
      items: {
        type: 'string',
      },
      description: 'Search queries in English. Return EMPTY array if message is greeting, statement, or comment without questions. ONE query for simple question, MULTIPLE queries only if message contains several distinct questions',
      minItems: 0,
      maxItems: 5,
    },
  },
  required: ['language', 'queries'],
  additionalProperties: false,
}
