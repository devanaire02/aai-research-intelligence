/* The one list both views read. Add a tool here and the seal gets a petal and the landscape gets a hill.
   from/to: the part of a money life it covers (0 building savings, 1 owning a business or stock, 2 nearing retirement, 3 living on savings, 4 passing it on) */
(() => {
  const SITE = 'https://devanaire02.github.io/';
  const GROUPS = [['estate', 'Estate'], ['tax', 'Taxes and income'], ['owner', 'Stock and business'], ['market', 'Markets and portfolio']];
  const T = [
    { id: 'epc', group: 'estate', name: 'Estate Plan, Connected', path: 'estate-plan-connected/', ask: 'What do we want, and what gets built?', say: 'Pick your goals and see what each one builds, and what it changes in estate tax, income tax and investments.', from: 1.35, to: 5 },
    { id: 'box', group: 'estate', name: 'The Estate Planning Toolbox', path: 'estate-planning-toolbox/', ask: 'What does each document do?', say: 'Every estate planning tool, from a simple will to a trust that lasts for generations, in plain English.', from: 2.05, to: 5 },
    { id: 'ets', group: 'estate', name: 'Estate Tax Strategies', path: 'estate-tax-strategies/', ask: 'How does each strategy work?', say: 'Step by step: what ends up outside the taxable estate, and how much exemption it uses.', from: 2.75, to: 5 },
    { id: 'btb', group: 'tax', name: 'Bucket to Bracket', path: 'bucket-to-bracket/', ask: 'Which savings do we draw from first?', say: 'The order to draw savings, how far to fill each tax bracket, and how much pre-tax money is worth having.', from: .3, to: 4 },
    { id: 'lim', group: 'tax', name: 'Limits & Levers', path: 'limits-and-levers/', ask: 'What are this year’s numbers?', say: 'Every yearly tax and retirement limit on one sheet, and what each one does.', from: 0, to: 4 },
    { id: 'sts', group: 'tax', name: 'From Saving to Spending', path: 'saving-to-spending/', ask: 'How do savings become a paycheck?', say: 'How the same paycheck, from the same savings, can meet very different markets.', from: 2, to: 4 },
    { id: 'wsp', group: 'tax', name: 'What Stays Protected', path: 'what-stays-protected/', ask: 'What can creditors reach?', say: 'What protects a 401(k), what protects it after it moves to an IRA, and what each state’s law says.', from: 2, to: 5 },
    { id: 'cash', group: 'tax', name: 'What Cash Costs You', path: 'what-cash-costs-you/', ask: 'What is our cash costing us?', say: 'What goes to tax, what today’s money market funds would keep, how much is insured, and what protects it.', from: 2, to: 5 },
    { id: 'grow', group: 'tax', name: 'As They Grow', path: 'as-they-grow/', ask: 'How do we save for a child?', say: 'What a 529, a Trump account, a UTMA, a Roth IRA or a trust allows, and when the money becomes theirs.', from: 0, to: 5 },
    { id: 'time', group: 'tax', name: 'Money × Time', path: 'money-x-time/', ask: 'What is starting early worth?', say: 'What time does to money, in seven hands-on experiments for teens through 30-somethings.', from: 0, to: 2 },
    { id: 'gain', group: 'owner', name: 'Every Gain Has an Ending', path: 'every-gain/', ask: 'What are the ways out of a big gain?', say: 'The ways a gain can end, what each one costs, and when the tax comes due.', from: 1, to: 5 },
    { id: 'biz', group: 'owner', name: 'From Profit to Proceeds', path: 'profit-to-proceeds/', ask: 'What do we keep when we sell?', say: 'Where each year’s profit goes while you own it, and what a sale price leaves you.', from: 1, to: 3 },
    { id: 'mkt', group: 'market', name: 'Markets Dashboard', path: 'markets-dashboard/', ask: 'How are markets doing?', say: 'Stocks, bonds, gold and the dollar through the latest close, with risk and return side by side.', from: 0, to: 5 },
    { id: 'down', group: 'market', name: 'Market Drawdowns & Down Days', path: 'markets-dashboard/drawdowns.html', ask: 'How far can a year fall?', say: 'The drop along the way in every calendar year, and where the year finished.', from: 0, to: 5 },
    { id: 'eco', group: 'market', name: 'The Economic Rhythm', path: 'economic-rhythm/', ask: 'What is the economy telling us?', say: 'Ten economic indicators: why they’re watched, where each stands now, and what history says.', from: 0, to: 5 },
    { id: 'look', group: 'market', name: 'Every Dollar, Traced', path: 'portfolio-look-through/', ask: 'What do we really own?', say: 'Opens up each fund to the companies underneath, where funds overlap, and what they cost.', from: 0, to: 5 },
  ];
  /* what ties two tools together: [a, b, what b adds when you're on a, what a adds when you're on b] */
  const LINKS = [
    ['epc', 'box', 'the documents behind the plan', 'the goals behind each document'],
    ['epc', 'ets', 'ways to lower the estate tax', 'where a strategy fits in the plan'],
    ['epc', 'biz', 'a business in the estate', 'when the business passes to family'],
    ['epc', 'gain', 'what heirs would owe on a gain', 'a new cost basis for heirs'],
    ['box', 'ets', 'the trusts, one step at a time', 'what each trust is, in plain English'],
    ['btb', 'lim', 'the brackets and limits', 'how far to fill each bracket'],
    ['btb', 'sts', 'the paycheck the buckets pay', 'which savings pay the paycheck'],
    ['sts', 'wsp', 'what protects the savings behind it', 'the paycheck those savings pay'],
    ['btb', 'wsp', 'what protects each IRA', 'which savings to draw first'],
    ['epc', 'wsp', 'how an inherited IRA is treated', 'who inherits the IRA'],
    ['lim', 'grow', 'saving for a child', 'this year’s gift and IRA limits'],
    ['epc', 'grow', 'saving for children and grandchildren', 'where gifts fit in the plan'],
    ['grow', 'time', 'what the years can do with the money', 'the accounts for a child’s savings'],
    ['lim', 'time', 'the first paycheck', 'this year’s 401(k) and Roth IRA limits'],
    ['down', 'time', 'saving through a drop', 'how far a year can fall'],
    ['lim', 'cash', 'what tax takes from cash interest', 'the brackets behind the tax'],
    ['wsp', 'cash', 'how cash is insured', 'what creditors can reach'],
    ['lim', 'biz', 'the plans a business can sponsor', 'the plan limits'],
    ['gain', 'biz', 'a sale of the business', 'the tax on the gain'],
    ['gain', 'look', 'how much one stock really adds up to', 'ways out of one big stock'],
    ['sts', 'down', 'the drops a paycheck may meet', 'a paycheck during the drop'],
    ['mkt', 'down', 'the drops along the way', 'where this year stands'],
    ['mkt', 'eco', 'the economy behind the markets', 'how markets are taking it'],
  ];
  T.forEach(t => t.url = SITE + t.path);
  const related = id => LINKS.flatMap(([a, b, ab, ba]) => a === id ? [[b, ab]] : b === id ? [[a, ba]] : []);
  window.HUB = { T, GROUPS, LINKS, related, still: matchMedia('(prefers-reduced-motion: reduce)').matches };
})();
