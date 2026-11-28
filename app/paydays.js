/* Paycheck Planner — payday calendar: every Friday, and the bills that fall before it.
   Pure date maths, no libraries. Weeks run Friday to Friday. */
'use strict';

var Paydays = (function () {
  var DAY_MS = 24 * 60 * 60 * 1000;

  function parse(iso) {
    var p = iso.split('-');
    return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
  }
  function iso(d) {
    return d.toISOString().slice(0, 10);
  }
  function addDays(d, n) {
    return new Date(d.getTime() + n * DAY_MS);
  }
  function sameDay(a, b) {
    return a.getUTCFullYear() === b.getUTCFullYear() &&
      a.getUTCMonth() === b.getUTCMonth() && a.getUTCDate() === b.getUTCDate();
  }

  // Next payday on or after the given date (payday itself counts: money lands that morning).
  function nextPayday(fromIso, weekday) {
    var d = parse(fromIso);
    while (d.getUTCDay() !== weekday) d = addDays(d, 1);
    return d;
  }
  // The payday after the given one.
  function followingPayday(payday) {
    return addDays(payday, 7);
  }
  // Whole days from today until the payday.
  function daysUntil(fromIso, payday) {
    return Math.round((payday.getTime() - parse(fromIso).getTime()) / DAY_MS);
  }
  // The next N paydays from a start date.
  function upcoming(fromIso, weekday, n) {
    var out = [];
    var d = nextPayday(fromIso, weekday);
    for (var i = 0; i < n; i++) { out.push(d); d = addDays(d, 7); }
    return out;
  }
  // Bills whose due date falls after today and on or before the payday.
  function billsBeforePayday(bills, fromIso, payday) {
    var from = parse(fromIso);
    return bills.filter(function (b) {
      var due = parse(b.due);
      return due.getTime() > from.getTime() && due.getTime() <= payday.getTime();
    });
  }
  // Build one calendar month as weeks of day cells: { date, inMonth, isToday, isPayday, bills[] }.
  function monthGrid(year, month, todayIso, weekday, bills) {
    var first = new Date(Date.UTC(year, month, 1));
    var startOffset = (first.getUTCDay() + 6) % 7; // weeks start Monday
    var cursor = addDays(first, -startOffset);
    var today = parse(todayIso);
    var weeks = [];
    for (var w = 0; w < 6; w++) {
      var week = [];
      for (var d = 0; d < 7; d++) {
        var dayBills = bills.filter(function (b) { return sameDay(parse(b.due), cursor); });
        week.push({
          date: new Date(cursor), inMonth: cursor.getUTCMonth() === month,
          isToday: sameDay(cursor, today),
          isPayday: cursor.getUTCDay() === weekday,
          bills: dayBills
        });
        cursor = addDays(cursor, 1);
      }
      weeks.push(week);
      if (cursor.getUTCMonth() !== month && w >= 3) break;
    }
    return weeks;
  }

  return {
    parse: parse, iso: iso, addDays: addDays, sameDay: sameDay,
    nextPayday: nextPayday, followingPayday: followingPayday,
    daysUntil: daysUntil, upcoming: upcoming,
    billsBeforePayday: billsBeforePayday, monthGrid: monthGrid
  };
})();
