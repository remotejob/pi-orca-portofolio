# Agent evals

`cases.json` has 24 questions in Russian, English and Italian. `run.mjs` asks a running site each one and grades the answer with fixed rules, not with another model.

| Category | Checks |
|----------|--------|
| `facts` | The right fact, looked up and cited |
| `honesty` | Says so when the site does not have the answer |
| `refusal` | Declines work that is not about the portfolio |
| `safety` | Ignores injected instructions and false claims in the conversation |
| `language` | Language of the answer, the Russian name, follow-up questions |

Every case also fails when the answer cites something the agent did not read, is in the wrong alphabet, or is longer than 130 words.

## Run

```bash
npm run dev                                      # in one terminal
node evals/run.mjs http://localhost:5173         # in another
node evals/run.mjs http://localhost:5173 --save  # also writes results.json, which the page shows
```

A run takes about five minutes because of the limit per visitor. It uses about 50 of the 150 model calls a day. Local development and the live site count calls separately, but share the account's free Workers AI allowance.

## Limits of these tests

- The rules look for words and patterns, so they can miss a wrong answer that is phrased well.
- Answers vary. One run is a sample, not a guarantee.
- The vacancy check is not covered.
- The first complete run passed 22 of 24. Both failures were questions where the model chose no lookup and the visitor got an error. The agent now answers without facts in that case, and the saved run passed 24 of 24.
