/* Paycheck Planner — router, views and controls. One hash route per section,
   every control updates the figures live and saves them on this device. */
'use strict';

var App = (function () {
  var STORE_KEY = 'paycheck-planner-v1';
  var data = JSON.parse(JSON.stringify(PP_DATA));
  var trimApplied = false;

  /* ---- persistence: ticks and notes live only in this browser ---- */
  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      (s.bills || []).forEach(function (sb) {
        var b = data.bills.find(function (x) { return x.id === sb.id; });
        if (b) b.paid = !!sb.paid;
      });
      (s.envelopes || []).forEach(function (se) {
        var e = data.envelopes.find(function (x) { return x.id === se.id; });
        if (e) e.spent = se.spent;
      });
      (s.goals || []).forEach(function (sg) {
        var g = data.goals.find(function (x) { return x.id === sg.id; });
        if (g) g.saved = sg.saved;
      });
      if (typeof s.cashOnHand === 'number') data.cashOnHand = s.cashOnHand;
      trimApplied = !!s.trimApplied;
    } catch (e) { /* a damaged save is ignored; the example week stands */ }
  }
  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        bills: data.bills.map(function (b) { return { id: b.id, paid: b.paid }; }),
        envelopes: data.envelopes.map(function (e) { return { id: e.id, spent: e.spent }; }),
        goals: data.goals.map(function (g) { return { id: g.id, saved: g.saved }; }),
        cashOnHand: data.cashOnHand, trimApplied: trimApplied
      }));
    } catch (e) { /* private mode: the page still works, it just forgets */ }
  }

  /* ---- small helpers ---- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(iso) {
    var d = Paydays.parse(iso);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  }
  function bar(pct, cls) {
    var p = Math.max(0, Math.min(100, pct));
    return '<div class="bar"><i class="' + (cls || '') + '" style="width:' + p.toFixed(1) + '%"></i></div>';
  }
  function payday() { return Paydays.nextPayday(data.today, data.paydayWeekday); }
  function verdictBox(v) {
    var label = v.status === 'ok' ? 'Yes — comfortably' : (v.status === 'tight' ? 'Yes — but tight' : 'Not yet — trim needed');
    var cls = v.status === 'ok' ? 'ok' : (v.status === 'tight' ? 'tight' : 'short');
    var line = v.status === 'short'
      ? 'If every envelope is spent in full, the week ends <b>' + Forecast.money(-v.spare) + ' short</b>. Apply the trim plan below and the week closes.'
      : 'After the bills and the envelopes, <b>' + Forecast.money(v.spare) + '</b> is left over when payday lands.';
    return '<span class="verdict ' + cls + '">' + label + '</span><p style="margin-top:10px">' + line + '</p>';
  }

  /* ---- dashboard ---- */
  function viewDashboard() {
    var pd = payday();
    var days = Paydays.daysUntil(data.today, pd);
    var v = Forecast.verdict(data, trimApplied);
    var due = Forecast.billsDue(Paydays.billsBeforePayday(data.bills, data.today, pd));
    var envLeft = Forecast.envelopesLeft(data.envelopes);
    var goalsSaved = data.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var goalsTarget = data.goals.reduce(function (s, g) { return s + g.target; }, 0);
    var rows = due.map(function (b) {
      return '<li><div class="flex spread"><span><b>' + esc(b.name) + '</b><br><span class="muted">' +
        fmtDate(b.due) + ' &middot; ' + esc(b.kind) + '</span></span><span class="money">' +
        Forecast.money(b.amount) + '</span></div></li>';
    }).join('');
    return '' +
      '<h1>Will we make it to payday?</h1>' +
      '<p class="lede">One paycheck, one week, no surprises. ' + esc(data.household) + ' gets paid every ' +
      'Friday — <b>' + Forecast.money(data.paycheck) + '</b> take-home. This is the plan for the ' +
      days + ' days until <b>Friday, 4 December</b>.</p>' +
      '<div class="grid"><div class="span7"><div class="card tint">' +
        '<div class="kicker">Forecast &middot; ' + days + ' days to payday</div>' +
        '<div class="big" style="margin:8px 0 4px">' + Forecast.money(v.spare) +
        ' <small>to spare on payday morning</small></div>' + verdictBox(v) +
        '<div class="rowbtns"><a class="btn" href="#/forecast">See the full forecast</a>' +
        (v.status === 'short' && !trimApplied
          ? '<button class="btn amber" data-action="trim">Apply the trim plan (' + Forecast.money(v.trimTotal) + ')</button>' : '') +
        '</div></div>' +
        '<div class="card"><h2>Bills due before payday</h2>' +
        '<p class="sub">' + due.length + ' bills &middot; ' + Forecast.money(v.bills) + ' in total &middot; ' +
        'cash on hand ' + Forecast.money(data.cashOnHand) + ' &rarr; ' + Forecast.money(v.afterBills) + ' after bills</p>' +
        '<ul class="clean">' + rows + '</ul><div class="rowbtns"><a class="btn ghost" href="#/bills">Manage bills</a></div></div>' +
      '</div><div class="span5">' +
        '<div class="card"><h2>Next payday</h2>' +
        '<div class="big">Fri 4 Dec</div><p class="sub">' + days + ' days away &middot; ' +
        Forecast.money(data.paycheck) + ' lands that morning</p>' +
        '<p><a class="btn ghost small" href="#/paydays">Payday calendar</a></p></div>' +
        '<div class="card"><h2>Weekly envelopes</h2>' +
        '<p class="sub">' + Forecast.money(Forecast.envelopesSpent(data.envelopes)) + ' spent of ' +
        Forecast.money(250) + ' budgeted &middot; <b>' + Forecast.money(envLeft) + ' left</b></p>' +
        bar(100 * (1 - envLeft / 250), envLeft > 60 ? 'warn' : '') +
        '<div class="bar-note"><span>Spent</span><span>Left to spend</span></div>' +
        '<p style="margin-top:10px"><a class="btn ghost small" href="#/envelopes">Open envelopes</a></p></div>' +
        '<div class="card"><h2>Savings goals</h2>' +
        '<p class="sub">' + Forecast.money(goalsSaved) + ' saved toward ' + Forecast.money(goalsTarget) + '</p>' +
        bar(100 * goalsSaved / goalsTarget, 'goal') +
        '<p style="margin-top:10px"><a class="btn ghost small" href="#/goals">See goals</a></p></div>' +
        '<div class="card"><h2>Tip of the week</h2><p>' + esc(data.tips[2]) + '</p></div>' +
      '</div></div>';
  }

  /* ---- paydays ---- */
  function viewPaydays() {
    var pd = payday();
    var weeks = Paydays.monthGrid(2026, 11, data.today, data.paydayWeekday, data.bills);
    var heads = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (d) {
      return '<div class="cal-head">' + d + '</div>';
    }).join('');
    var cells = weeks.map(function (week) {
      return week.map(function (cell) {
        var cls = 'cal-day' + (cell.inMonth ? '' : ' other') + (cell.isPayday && cell.inMonth ? ' payday' : '') + (cell.isToday ? ' today' : '');
        var inner = '<span class="dnum">' + cell.date.getUTCDate() + '</span>';
        if (cell.inMonth && cell.isPayday) inner += '<span class="tag">PAYDAY ' + Forecast.money(data.paycheck) + '</span>';
        if (cell.isToday) inner += '<span class="tag" style="color:var(--teal)">TODAY</span>';
        cell.bills.forEach(function (b) { inner += '<span class="bill">' + esc(b.name.split(' — ')[0]) + ' ' + Forecast.money(b.amount) + '</span>'; });
        return '<div class="' + cls + '">' + inner + '</div>';
      }).join('');
    }).join('');
    var list = Paydays.upcoming(data.today, data.paydayWeekday, 6).map(function (d, i) {
      var n = Paydays.daysUntil(data.today, d);
      return '<li><div class="flex spread"><span><b>' + (i === 0 ? 'Next payday' : 'Payday') + '</b> &middot; ' +
        d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }) +
        '</span><span>' + (n === 0 ? 'today' : n + ' days') + ' &middot; <span class="money">' +
        Forecast.money(data.paycheck) + '</span></span></div></li>';
    }).join('');
    return '<h1>Paydays</h1><p class="lede">Payday is every Friday. The household is paid ' +
      Forecast.money(data.paycheck) + ' take-home, and the week is planned Friday to Friday — ' +
      'never month to month, because a month hides the tight weeks.</p>' +
      '<div class="grid"><div class="span7"><div class="card"><h2>December 2026</h2>' +
      '<div class="cal">' + heads + cells + '</div>' +
      '<p class="sub" style="margin-top:12px">Gold days are paydays. Red notes are bills landing that day. ' +
      'The next payday is <b>Friday, 4 December</b>, ' + Paydays.daysUntil(data.today, pd) + ' days away.</p></div></div>' +
      '<div class="span5"><div class="card"><h2>Upcoming paydays</h2><ul class="clean">' + list + '</ul></div>' +
      '<div class="card"><h2>How the week works</h2><ul class="check">' +
      '<li>Friday morning: paycheck lands, bills for the week are set aside first.</li>' +
      '<li>Envelopes are filled from what is left — never from next week&rsquo;s pay.</li>' +
      '<li>Anything unspent on Thursday night rolls into the Holiday fund.</li></ul></div></div></div>';
  }

  /* ---- bills ---- */
  function viewBills() {
    var pd = payday();
    var due = Paydays.billsBeforePayday(data.bills, data.today, pd);
    var unpaid = Forecast.billsDue(due);
    var paidSum = due.filter(function (b) { return b.paid; }).reduce(function (s, b) { return s + b.amount; }, 0);
    var rows = data.bills.map(function (b) {
      var state = b.paid
        ? '<span class="pill paid">Paid</span>'
        : '<span class="pill due">Due ' + fmtDate(b.due) + '</span>';
      var btn = b.paid
        ? '<button class="btn ghost small" data-action="unpay" data-id="' + b.id + '">Mark unpaid</button>'
        : '<button class="btn small" data-action="pay" data-id="' + b.id + '">Mark paid</button>';
      return '<tr><td><b>' + esc(b.name) + '</b><br><span class="muted">' + esc(b.kind) + '</span></td>' +
        '<td>' + fmtDate(b.due) + '</td><td class="num money">' + Forecast.money(b.amount) + '</td>' +
        '<td>' + state + '</td><td>' + btn + '</td></tr>';
    }).join('');
    return '<h1>Bills due before payday</h1><p class="lede">Five bills land before Friday, 4 December. ' +
      'Tick each one paid as it clears — the forecast on the dashboard updates with it.</p>' +
      '<div class="card"><div class="flex spread"><div><span class="kicker">Still to pay</span>' +
      '<div class="big">' + Forecast.money(Forecast.billsTotal(unpaid)) + '</div></div>' +
      '<div style="text-align:right"><span class="kicker">Already paid</span><div class="big">' +
      Forecast.money(paidSum) + '</div></div></div>' +
      '<p class="sub">Cash on hand ' + Forecast.money(data.cashOnHand) + ' &middot; after these bills: ' +
      Forecast.money(Forecast.round2(data.cashOnHand - Forecast.billsTotal(unpaid))) + '</p></div>' +
      '<div class="card"><table><thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>' +
      '<p><a class="btn" href="#/forecast">Check the forecast &rarr;</a></p>';
  }

  /* ---- envelopes ---- */
  function viewEnvelopes() {
    var totalBudget = data.envelopes.reduce(function (s, e) { return s + e.budget; }, 0);
    var totalSpent = Forecast.envelopesSpent(data.envelopes);
    var cards = data.envelopes.map(function (e) {
      var left = Forecast.round2(e.budget - e.spent);
      var pct = 100 * e.spent / e.budget;
      var cls = pct >= 100 ? 'over' : (pct >= 75 ? 'warn' : '');
      return '<div class="card"><div class="flex spread"><h2 style="margin:0">' + esc(e.name) + '</h2>' +
        '<span class="money">' + Forecast.money(left) + ' left</span></div>' +
        bar(pct, cls) + '<div class="bar-note"><span>Spent ' + Forecast.money(e.spent) + ' of ' +
        Forecast.money(e.budget) + '</span><span>' + Math.round(pct) + '% used</span></div>' +
        '<p class="sub" style="margin-top:8px">' + esc(e.note) + '</p>' +
        '<div class="rowbtns">' +
        '<button class="btn small" data-action="spend" data-id="' + e.id + '" data-amt="5">Spent $5</button>' +
        '<button class="btn ghost small" data-action="spend" data-id="' + e.id + '" data-amt="1">Spent $1</button>' +
        '<button class="btn ghost small" data-action="reset-env" data-id="' + e.id + '">Reset week</button>' +
        '</div></div>';
    });
    return '<h1>Weekly spending envelopes</h1><p class="lede">The week&rsquo;s cash is split into five envelopes. ' +
      'When an envelope is empty, spending in that category stops until Friday — that is the whole trick.</p>' +
      '<div class="card"><div class="flex spread"><div><span class="kicker">This week</span>' +
      '<div class="big">' + Forecast.money(Forecast.round2(totalBudget - totalSpent)) + ' <small>left of ' +
      Forecast.money(totalBudget) + '</small></div></div><div style="text-align:right">' +
      '<span class="kicker">Spent so far</span><div class="big">' + Forecast.money(totalSpent) + '</div></div></div></div>' +
      '<div class="grid"><div class="span6">' + cards.slice(0, 3).join('') + '</div>' +
      '<div class="span6">' + cards.slice(3).join('') +
      '<div class="note"><b>Envelope rule:</b> borrow from another envelope only by moving the money ' +
      'on this page — never silently. If Groceries runs dry on Wednesday, Fun pays for it, openly.</div>' +
      '</div></div>';
  }

  /* ---- goals ---- */
  function viewGoals() {
    var cards = data.goals.map(function (g) {
      var pct = 100 * g.saved / g.target;
      var left = Forecast.round2(g.target - g.saved);
      return '<div class="card"><div class="flex spread"><h2 style="margin:0">' + esc(g.name) + '</h2>' +
        '<span class="money">' + Forecast.money(g.saved) + ' / ' + Forecast.money(g.target) + '</span></div>' +
        bar(pct, 'goal') + '<div class="bar-note"><span>' + Math.round(pct) + '% there</span><span>' +
        Forecast.money(left) + ' to go</span></div>' +
        '<p class="sub" style="margin-top:8px">' + esc(g.note) + '</p>' +
        '<div class="rowbtns"><button class="btn small" data-action="goal" data-id="' + g.id + '" data-amt="10">Add $10 from cash</button>' +
        '<button class="btn ghost small" data-action="goal" data-id="' + g.id + '" data-amt="20">Add $20</button></div></div>';
    });
    var totalSaved = data.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    return '<h1>Savings goals</h1><p class="lede">Three goals, funded $20 a week from whatever the envelopes ' +
      'leave behind. Adding money here moves it out of cash on hand — the forecast knows.</p>' +
      '<div class="card"><span class="kicker">Saved across all goals</span><div class="big">' +
      Forecast.money(totalSaved) + '</div><p class="sub">Cash on hand right now: ' +
      Forecast.money(data.cashOnHand) + '</p></div>' +
      '<div class="grid"><div class="span6">' + cards.slice(0, 2).join('') + '</div>' +
      '<div class="span6">' + cards.slice(2).join('') +
      '<div class="card tint"><h2>Why goals live here</h2><p>A goal without a weekly amount is a wish. ' +
      'Each goal here has a number, a date it is wanted by, and a weekly slice — so a tight week can ' +
      'pause a goal openly instead of quietly raiding it.</p></div></div></div>';
  }

  /* ---- forecast ---- */
  function viewForecast() {
    var pd = payday();
    var v = Forecast.verdict(data, trimApplied);
    var rows = Forecast.dailyProjection(data, pd);
    var maxBal = Math.max.apply(null, rows.map(function (r) { return r.balance; }));
    var cols = rows.map(function (r) {
      var h = Math.max(2, Math.round(150 * r.balance / maxBal));
      return '<div class="chart-col' + (r.isPayday ? ' pay' : '') + '"><span class="amt">' +
        Forecast.money(r.balance) + '</span><div class="colbar" style="height:' + h + 'px"></div>' +
        '<span class="dlab">' + esc(r.label) + (r.isPayday ? '<br>payday' : '') + '</span></div>';
    }).join('');
    var trimRows = data.trimPlan.map(function (t) {
      var env = data.envelopes.find(function (e) { return e.id === t.envelope; });
      return '<li><b>' + esc(t.label) + '</b> — saves ' + Forecast.money(t.cut) + ' from ' +
        esc(env ? env.name : t.envelope) + '</li>';
    }).join('');
    var low = rows.reduce(function (m, r) {
      // On payday the low point is the balance before the paycheck lands.
      var beforePay = r.isPayday ? Forecast.round2(r.balance - data.paycheck) : r.balance;
      return beforePay < m.value ? { value: beforePay, label: r.label } : m;
    }, { value: Infinity, label: '' });
    return '<h1>Will we make it to payday?</h1><p class="lede">Cash on hand, minus the bills, minus the ' +
      'envelopes — day by day, until the paycheck lands on Friday, 4 December.</p>' +
      '<div class="grid"><div class="span7"><div class="card tint"><div class="kicker">Verdict</div>' +
      '<div class="big" style="margin:8px 0 4px">' + Forecast.money(v.spare) +
      ' <small>to spare</small></div>' + verdictBox(v) + '</div>' +
      '<div class="card"><h2>Balance, day by day</h2><div class="chart">' + cols + '</div>' +
      '<div class="legend"><span><i class="sw" style="background:var(--teal)"></i>Projected balance</span>' +
      '<span><i class="sw" style="background:var(--amber)"></i>Payday — paycheck lands</span></div>' +
      '<p class="sub" style="margin-top:10px">Lowest point: <b>' + Forecast.money(low.value) + ' on ' +
      esc(low.label) + '</b>, the morning before payday. Bills and envelope spending are spread across the days.</p></div></div>' +
      '<div class="span5"><div class="card"><h2>The maths</h2><table><tbody>' +
      '<tr><td>Cash on hand</td><td class="num money">' + Forecast.money(v.cash) + '</td></tr>' +
      '<tr><td>Bills due before payday</td><td class="num money">&minus;' + Forecast.money(v.bills) + '</td></tr>' +
      '<tr><td>Left after bills</td><td class="num money">' + Forecast.money(v.afterBills) + '</td></tr>' +
      '<tr><td>Envelopes still to spend' + (trimApplied ? ' (trimmed)' : '') + '</td><td class="num money">&minus;' + Forecast.money(v.envLeft) + '</td></tr>' +
      '<tr><td><b>To spare on payday</b></td><td class="num money"><b>' + Forecast.money(v.spare) + '</b></td></tr>' +
      '</tbody></table></div>' +
      '<div class="card"><h2>Trim plan — saves ' + Forecast.money(v.trimTotal) + '</h2>' +
      '<ul class="check">' + trimRows + '</ul>' +
      '<div class="rowbtns">' + (trimApplied
        ? '<button class="btn ghost" data-action="untrim">Undo the trim</button>'
        : '<button class="btn amber" data-action="trim">Apply the trim plan</button>') + '</div>' +
      '<p class="sub" style="margin-top:10px">' + (trimApplied
        ? 'Trim applied — the envelopes above already reflect it.'
        : 'The trim only cuts this week&rsquo;s envelopes. Nothing is cancelled for good.') + '</p></div>' +
      '<div class="card"><h2>If it still does not add up</h2><ul class="check">' +
      '<li>Call the landlord before the 1st — a two-day rent shift beats a bounced payment.</li>' +
      '<li>Move a goal&rsquo;s weekly $20 to this week&rsquo;s envelopes, openly, and pay it back next Friday.</li>' +
      '<li>Never cover a gap with a credit card: that is next week&rsquo;s paycheck, spent early.</li></ul></div>' +
      '</div></div>';
  }

  /* ---- router ---- */
  var views = {
    dashboard: viewDashboard, paydays: viewPaydays, bills: viewBills,
    envelopes: viewEnvelopes, goals: viewGoals, forecast: viewForecast
  };
  function route() {
    var hash = (location.hash || '#/').replace(/^#\/?/, '').split('/')[0] || 'dashboard';
    if (!views[hash]) hash = 'dashboard';
    document.getElementById('view').innerHTML = views[hash]();
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === hash);
    });
    window.scrollTo(0, 0);
  }

  /* ---- controls (event delegation: one listener, every button works) ---- */
  function onClick(ev) {
    var t = ev.target.closest('[data-action]');
    if (!t) return;
    var action = t.getAttribute('data-action');
    var id = t.getAttribute('data-id');
    if (action === 'pay' || action === 'unpay') {
      var b = data.bills.find(function (x) { return x.id === id; });
      if (b) {
        // Paying a bill moves its money out of cash on hand, so the forecast
        // stays honest: paid bills no longer count, and neither does their cash.
        b.paid = action === 'pay';
        data.cashOnHand = Forecast.round2(data.cashOnHand + (b.paid ? -b.amount : b.amount));
        saveState(); route();
      }
    } else if (action === 'spend') {
      var e = data.envelopes.find(function (x) { return x.id === id; });
      if (e) { e.spent = Forecast.round2(Math.min(e.budget, e.spent + parseFloat(t.getAttribute('data-amt')))); saveState(); route(); }
    } else if (action === 'reset-env') {
      var e2 = data.envelopes.find(function (x) { return x.id === id; });
      if (e2) { e2.spent = 0; saveState(); route(); }
    } else if (action === 'goal') {
      var g = data.goals.find(function (x) { return x.id === id; });
      var amt = parseFloat(t.getAttribute('data-amt'));
      if (g && data.cashOnHand >= amt) {
        g.saved = Forecast.round2(g.saved + amt);
        data.cashOnHand = Forecast.round2(data.cashOnHand - amt);
        saveState(); route();
      }
    } else if (action === 'trim') {
      trimApplied = true; saveState(); route();
    } else if (action === 'untrim') {
      trimApplied = false; saveState(); route();
    }
  }

  loadState();
  window.addEventListener('hashchange', route);
  document.addEventListener('click', onClick);
  route();
})();
