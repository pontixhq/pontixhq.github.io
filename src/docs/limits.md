# Limits and accuracy

Pontix is young. This page says what it misses, how it was measured, and what will change.

## How accurate it is

The figures to quote come from four blind rounds on 25 modules drawn at random, 18.0 to 19.0: 15 OCA modules, then 10 modules of 10 companies.

| | OCA modules | Company modules | Together |
| --- | --- | --- | --- |
| Required changes it reported | 37 of 47 | 36 of 48 | 73 of 95 (76.8%) |
| Errors and warnings that were right | 40 of 42 | 47 of 51 | 87 of 93 (93.5%) |

Read them with care. This is an internal evaluation: Pontix Labs, the maker of Pontix, wrote the answer keys and judged the results, and no outside party has checked them. The sample is small, has no modules written for a single client, and covers 18.0 to 19.0 only. The [validation report](https://github.com/pontixhq/pontix/blob/main/docs/validation.md) has the method, every miss and every caveat, and the [files behind the numbers](https://github.com/pontixhq/pontix/tree/main/docs/validation) are public.

When Pontix cannot tell, it stays silent rather than guess. So a finding is worth your time, but **a report without findings does not mean the upgrade is safe**.

{{usage: Known limitations}}

{{usage-closed: What Pontix checks and how}}

{{usage: Stability}}

{{usage: Security}}
