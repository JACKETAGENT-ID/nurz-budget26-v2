/* Paycheck Planner — the "will we make it to payday?" forecast.
   Cash on hand, minus the bills due before payday, minus what is left in the
   weekly envelopes, is what the household has to spare. Trimming envelopes
   (the trim plan in data.js) is the lever that closes a gap. */
'use strict';

var Forecast = (function () {
  function money(n) {
    return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function round2(n) { return Math.round(n * 100) / 100; }

  function billsDue(bills) {
    return bills.filter(function (b) { return !b.paid; });
  }
  function billsTotal(bills) {
    return round2(billsDue(bills).reduce(function (s, b) { return s + b.amount; }, 0));
  }
  function envelopesLeft(envelopes) {
    return round2(envelopes.reduce(function (s, e) {
      return s + Math.max(0, e.budget - e.spent);
    }, 0));
  }
  function envelopesSpent(envelopes) {
    return round2(envelopes.reduce(function (s, e) { return s + e.spent; }, 0));
  }

  // The core verdict. trimApplied: true once the household takes the trim plan.
  function verdict(data, trimApplied) {
    var cash = data.cashOnHand;
    var bills = billsTotal(data.bills);
    var envLeft = envelopesLeft(data.envelopes);
    if (trimApplied) {
      data.trimPlan.forEach(function (t) {
        var env = data.envelopes.find(function (e) { return e.id === t.envelope; });
        if (env) envLeft = round2(envLeft - Math.min(t.cut, Math.max(0, env.budget - env.spent)));
      });
    }
    var afterBills = round2(cash - bills);
    var spare = round2(afterBills - envLeft);
    var status = spare >= 20 ? 'ok' : (spare >= 0 ? 'tight' : 'short');
    return {
      cash: cash, bills: bills, envLeft: envLeft,
      afterBills: afterBills, spare: spare, status: status,
      trimTotal: round2(data.trimPlan.reduce(function (s, t) { return s + t.cut; }, 0))
    };
  }

  // Day-by-day projected balance from today to payday: bills land on their due
  // dates, the paycheck lands on payday morning. Envelope spending is spread
  // evenly over the remaining days so the dip reads honestly.
  function dailyProjection(data, payday) {
    var days = Paydays.daysUntil(data.today, payday);
    var perDayEnv = envelopesLeft(data.envelopes) / Math.max(1, days);
    var rows = [];
    var balance = data.cashOnHand;
    var cursor = Paydays.parse(data.today);
    for (var i = 0; i <= days; i++) {
      var dayBills = data.bills.filter(function (b) {
        return !b.paid && Paydays.sameDay(Paydays.parse(b.due), cursor);
      });
      var billSum = dayBills.reduce(function (s, b) { return s + b.amount; }, 0);
      var isPayday = Paydays.sameDay(cursor, payday);
      if (i > 0) balance = round2(balance - perDayEnv);
      balance = round2(balance - billSum);
      if (isPayday) balance = round2(balance + data.paycheck);
      rows.push({
        date: Paydays.iso(cursor), label: cursor.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }),
        balance: balance, isPayday: isPayday, bills: billSum
      });
      cursor = Paydays.addDays(cursor, 1);
    }
    return rows;
  }

  return {
    money: money, round2: round2, billsDue: billsDue, billsTotal: billsTotal,
    envelopesLeft: envelopesLeft, envelopesSpent: envelopesSpent,
    verdict: verdict, dailyProjection: dailyProjection
  };
})();
