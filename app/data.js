/* Paycheck Planner — the Rivera household's own figures for the week of 28 Nov – 4 Dec 2026.
   Every number on the site is computed from this file, so the totals always agree. */
'use strict';

var PP_DATA = {
  household: 'The Rivera household',
  members: 'Mara & Dev, two kids',
  today: '2026-11-28',            // Saturday — the week starts here
  paydayWeekday: 5,               // 5 = Friday
  paycheck: 1180.00,             // take-home pay, every Friday
  cashOnHand: 925.00,            // in the checking account this morning

  bills: [
    { id: 'rent',     name: 'Rent — 14 Oak Lane',      amount: 650.00, due: '2026-12-01', kind: 'Housing',    paid: false },
    { id: 'electric', name: 'Electric — City Power',   amount: 86.20,  due: '2026-12-02', kind: 'Utilities',  paid: false },
    { id: 'phone',    name: 'Phones — two lines',      amount: 42.00,  due: '2026-12-02', kind: 'Utilities',  paid: false },
    { id: 'internet', name: 'Internet — fibre 100',   amount: 55.00,  due: '2026-12-03', kind: 'Utilities',  paid: false },
    { id: 'water',    name: 'Water & sewer',          amount: 31.50,  due: '2026-12-04', kind: 'Utilities',  paid: false }
  ],

  envelopes: [
    { id: 'groceries', name: 'Groceries',   budget: 120.00, spent: 74.30, note: 'Weekly shop done Tue; top-ups only now.' },
    { id: 'transport', name: 'Transport',   budget: 40.00,  spent: 22.00, note: 'Bus fares + one tank top-up.' },
    { id: 'eating',    name: 'Eating out',  budget: 35.00,  spent: 12.00, note: 'One takeaway so far this week.' },
    { id: 'fun',       name: 'Fun money',   budget: 25.00,  spent: 8.00,  note: 'Kids’ movie rental + comics.' },
    { id: 'household', name: 'Household',   budget: 30.00,  spent: 0.00,  note: 'Cleaning + bits, untouched so far.' }
  ],

  // What the household can trim this week if the forecast is tight.
  trimPlan: [
    { envelope: 'eating',    cut: 23.00, label: 'Skip takeaway — cook at home' },
    { envelope: 'fun',       cut: 17.00, label: 'Pause fun money until payday' },
    { envelope: 'household', cut: 20.00, label: 'Hold household bits until Friday' },
    { envelope: 'groceries', cut: 19.00, label: 'No extra grocery runs this week' }
  ],

  goals: [
    { id: 'holiday',  name: 'Holiday fund — beach week', saved: 480.00, target: 800.00, note: '$20 a week, every payday.' },
    { id: 'washer',   name: 'New washing machine',      saved: 210.00, target: 450.00, note: 'Old one leaks; replace by spring.' },
    { id: 'cushion',  name: 'Emergency cushion',        saved: 150.00, target: 500.00, note: 'One month of bills, built slowly.' }
  ],

  tips: [
    'Pay rent the morning it is due — never the night before, so a slow bank day cannot bounce it.',
    'Groceries eat the most cash between paydays. Shop once, with a list, and the envelope holds.',
    'A $5-a-day leak is $35 a week — exactly one takeaway. Small leaks sink tight weeks.',
    'When a week is tight, trim fun first: it is the only envelope nobody misses on Monday.'
  ]
};
