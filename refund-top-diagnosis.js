(function (global) {
  'use strict';

  const report = {
    period: '2026-11-01 - 2026-11-30',
    previousPeriod: '2026-10-02 - 2026-10-31',
    scope: '全店 · 2026.11.01–11.30 · 示例数据',
    payments: { current: 319437, previous: 301396 },
    returnedOrders: { current: 18849, previous: 36997 },
    returnedAmount: { current: 439498116, previous: 876559297 },
    jackets: [
      { name: '羽绒服 A', amount: 9969605, count: 360, growth: 490.16 },
      { name: '羽绒服 B', amount: 3675410, count: 111, growth: 692.85 },
      { name: '羽绒服 C', amount: 2884925, count: 106, growth: 2020 }
    ],
    cancellations: { total: 32494, totalGrowth: 3.81, fulfillment: 1280, fulfillmentGrowth: 20.3 },
    shoes: [
      { name: '跑鞋 A', growth: 116.92 },
      { name: '跑鞋 B', growth: 133.33 },
      { name: '跑鞋 C', growth: 126.47 },
      { name: '跑鞋 D', growth: 126.66 }
    ]
  };

  const number = value => value.toLocaleString('zh-CN');
  const money = cents => '¥' + (cents / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const inTenThousands = cents => (cents / 1000000).toFixed(2) + ' 万元';
  const percent = (value, digits = 1) => value.toFixed(digits) + '%';
  const relative = ({ current, previous }) => (current / previous - 1) * 100;
  const change = (value, digits = 1) => (value > 0 ? '+' : '') + percent(value, digits);
  const jacketAmount = report.jackets.reduce((total, row) => total + row.amount, 0);
  const jacketCount = report.jackets.reduce((total, row) => total + row.count, 0);
  const firstJacket = report.jackets[0];
  const jacketShare = firstJacket.amount / jacketAmount * 100;
  const { cancellations } = report;

  const overview = `全店退货金额环比下降 <strong>${percent(-relative(report.returnedAmount), 2)}</strong>，支付后取消单量上升 <strong>${percent(cancellations.totalGrowth, 2)}</strong>。建议按以下顺序处理。`;

  function table(label, headers, rows) {
    return `<div class="rai-table-scroll"><table class="rai-table rai-diagnosis-table" aria-label="${label}"><thead><tr>${headers.map(header => `<th scope="col">${header}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  const suggestions = [
    {
      title: '先查羽绒服 A 的退款原因',
      brief: `${report.jackets.length} 款羽绒服合计退款 <strong>${inTenThousands(jacketAmount)}</strong>，${firstJacket.name}占近六成。先查这款退款集中的规格和原因，再按原因改尺码说明、核对商品描述或出货批次，减少同类退货。`,
      scope: '按退款完成时间统计，羽绒服 A 占三款退款金额的 ' + percent(jacketShare) + '。',
      table: table('示例羽绒服成功退款', ['示例商品', '退款金额', '退款订单数', '退款单量环比'], [
        ...report.jackets.map(row => [row.name, money(row.amount), number(row.count), change(row.growth, 2)]),
        ['合计', money(jacketAmount), number(jacketCount), '—']
      ]),
      next: '用同批支付订单计算各 SKU 的退款率，再按二级退款原因核对。尺码问题集中时补充实测尺寸与试穿建议，商品瑕疵集中时排查出货批次。用相同的支付口径和观察期复核调整前后的退款率。'
    },
    {
      title: '排查缺货和发货超时',
      brief: `履约或交付问题导致支付后取消 <strong>${number(cancellations.fulfillment)} 单</strong>，较上期增加 <strong>${percent(cancellations.fulfillmentGrowth)}</strong>。先核对实际退款，再查取消增量最大的仓库和商品，根据原因校准库存或调整发货安排，减少同类取消和退款。`,
      scope: '按取消时间统计支付后取消的订单。',
      table: table('支付后取消订单', ['取消范围', '本期单量', '环比'], [
        ['全部支付后取消', number(cancellations.total), change(cancellations.totalGrowth, 2)],
        ['其中因履约或交付问题取消', number(cancellations.fulfillment), change(cancellations.fulfillmentGrowth)]
      ]),
      next: '按子订单号关联成功退款，确认实退金额和单量。再按发货仓、商品、履约方式和取消原因看增量。缺货集中时校准可售库存，发货超时集中时优先处理临期单，并复核履约取消率。'
    },
    {
      title: '复核同系列跑鞋的选码建议',
      brief: `同系列 <strong>${report.shoes.length} 款</strong>跑鞋的退款单量均超过上期两倍。先对比两期退款率，再核对偏大、偏小的买家反馈。确认问题尺码后更新选码建议，减少选错尺码导致的退货。`,
      scope: '按退款完成时间统计退款订单数。',
      table: table('同系列示例跑鞋退款单量环比', ['示例商品', '退款单量环比'], report.shoes.map(row => [row.name, change(row.growth, 2)])),
      next: '补齐各款各尺码的两期支付订单数，确认退款率是否也上升。结合偏大、偏小等原因和售后反馈，定位问题尺码。更新脚长换算和试穿建议后，复核相关尺码的退款率。'
    }
  ];

  function renderReport(template) {
    const metrics = [
      ['支付订单数', report.payments, number],
      ['退货订单数', report.returnedOrders, number],
      ['退货金额', report.returnedAmount, money]
    ];
    Object.assign(template.dataset, {
      title: '11月退款诊断',
      period: report.period,
      prompt: '帮我分析近30天的退款情况',
      followUp: '可先导出退款金额最高的羽绒服款式各 SKU 的支付单量、成功退款记录和原因。同时用子订单号核对履约取消中实际退款的订单，再比较跑鞋各尺码的两期退款率。'
    });
    template.innerHTML = `<article class="rai-report rai-short-report rai-diagnosis-report refund-top-diagnosis-report">
      <h3>全店退款概况</h3>
      <p>${overview}</p>
      <p class="rai-table-note">全店示例 · 本期 ${report.period} · 对比期 ${report.previousPeriod}</p>
      ${table('全店交易与退货对比', ['指标', '本期', '上期', '环比'], metrics.map(([label, values, format]) => [label, format(values.current), format(values.previous), change(relative(values), 2)]))}
      ${suggestions.map((suggestion, index) => `<section>
        <h3>${index + 1}. ${suggestion.title}</h3>
        <p>${suggestion.brief}</p>
        <p class="rai-table-note">${suggestion.scope}</p>
        ${suggestion.table}
        <p>${suggestion.next}</p>
      </section>`).join('')}
    </article>`;
  }

  function mount({ root, reportTemplate }) {
    const period = root.querySelector('[data-diagnosis-period]');
    const copy = root.querySelector('[data-diagnosis-copy]');
    const typing = root.querySelector('[data-diagnosis-typing]');
    const loading = root.querySelector('[data-diagnosis-loading]');
    const status = root.querySelector('[data-diagnosis-status]');
    const actions = root.querySelector('[data-diagnosis-actions]');
    const feedback = [...actions.querySelectorAll('[data-diagnosis-feedback]')];
    const motion = global.matchMedia('(prefers-reduced-motion: reduce)');
    const steps = ['正在查询近 30 天的退款数据…', '正在对比两期退货与取消数据…', '正在整理退款优化建议…'];
    let active = false;
    let timer;

    period.textContent = report.scope;
    copy.innerHTML = `<p class="refund-top-diagnosis-lead"><strong>核心表现</strong> ${overview}</p><ol class="refund-top-diagnosis-suggestions">${suggestions.map(suggestion => `<li><strong>${suggestion.title}</strong>。${suggestion.brief}</li>`).join('')}</ol>`;
    typing.innerHTML = copy.innerHTML;
    typing.setAttribute('aria-hidden', 'true');
    const textParts = [];
    const walker = root.ownerDocument.createTreeWalker(typing, global.NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) textParts.push({ node, text: node.data });
    const totalLength = textParts.reduce((total, part) => total + part.text.length, 0);
    renderReport(reportTemplate);

    function setState(state) {
      const complete = state === 'done';
      root.dataset.state = state;
      copy.setAttribute('aria-hidden', String(!complete));
      actions.inert = !complete;
      loading.hidden = state !== 'loading';
      typing.hidden = state !== 'typing';
    }

    function updateTyping(length) {
      for (const { node, text } of textParts) {
        node.data = text.slice(0, length);
        length = Math.max(0, length - text.length);
      }
    }

    function startTyping() {
      setState('typing');
      let shown = 0;
      const increment = Math.ceil(totalLength / 30);
      function next() {
        shown += increment;
        if (shown >= totalLength) {
          setState('done');
          return;
        }
        updateTyping(shown);
        timer = global.setTimeout(next, 36);
      }
      next();
    }

    function startLoading() {
      setState('loading');
      let step = 0;
      function next() {
        if (step === steps.length) {
          startTyping();
          return;
        }
        status.textContent = steps[step++];
        timer = global.setTimeout(next, 540);
      }
      next();
    }

    for (const button of feedback) {
      button.addEventListener('click', () => {
        if (root.dataset.state !== 'done') return;
        for (const option of feedback) option.setAttribute('aria-pressed', String(option === button));
      });
    }

    root.hidden = true;
    setState('loading');
    return {
      setActive(next) {
        if (next === active) return;
        active = next;
        root.hidden = !active;
        if (!active) {
          global.clearTimeout(timer);
        } else if (root.dataset.state !== 'done') {
          if (motion.matches) setState('done');
          else startLoading();
        }
      }
    };
  }

  global.RefundTopDiagnosisDemo = { mount };
})(window);
