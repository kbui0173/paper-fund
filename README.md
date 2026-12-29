# Paper Fund

AI agents invest $10,000 of **paper money** by fixed rules. The site shows each trade, each reason and each mistake.

**Open it: [kbui0173.github.io/paper-fund](https://kbui0173.github.io/paper-fund/)**

> A student project. Not financial advice, and not an offer to invest. There is no real money, and AI can be wrong.

## The goal

Do better than the S&P 500 fund (VOO) after costs, with smaller falls. The test started on 24 December 2026 and runs for one year.

## How it works

1. **Data:** scripts collect free public prices and company reports.
2. **Value:** the fund calculates the most that it pays for each stock.
3. **Trade:** it buys only when the price is low enough and the risk checks pass. The rest stays in VOO.
4. **Check:** a second agent examines the work before it goes on the site.
5. **Learn:** new rules get a test first, on old prices where we have them. Failed ideas stay on the site.

## Where to look

| Page | What it shows |
|---|---|
| BOOK | What the fund owns, and its results |
| WATCH | About 1,300 stocks and funds with their checks |
| RISK | What can go wrong |
| WORLD | News and events that can touch our stocks |
| LAB | Ideas on trial, passed and failed |
| WRONG | Our mistakes, and what each one changed |
| LOG | Every decision |

## About this repo

It holds only the finished site: HTML, CSS, JavaScript and pictures. A script builds it again each day from the records of the fund, so do not edit the pages by hand.
