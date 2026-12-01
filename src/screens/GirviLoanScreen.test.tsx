import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

import { GirviLoanScreen } from './GirviLoanScreen';

function press(renderer: ReactTestRenderer.ReactTestRenderer | undefined, label: string) {
  const buttons = renderer?.root.findAll(node => node.props.accessibilityRole === 'button' && node.props.onPress) ?? [];
  const match = buttons.find(node => {
    const text = node.findAllByType('Text' as never);
    return text.some(item => String(item.props.children) === label);
  });
  return match;
}

test('should show 90000 jewellery value and 63000 loan for 10 gram gold at 90 percent', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<GirviLoanScreen topInset={0} />);
  });

  const input = (label: string) => renderer?.root.findByProps({ accessibilityLabel: label });
  await ReactTestRenderer.act(() => {
    input('Weight')?.props.onChangeText('10');
    input('Purity')?.props.onChangeText('90');
    input('Market Rate (Bhav)')?.props.onChangeText('100000');
    input('Loan Percentage')?.props.onChangeText('70');
  });

  await ReactTestRenderer.act(() => {
    press(renderer, 'Calculate Loan Amount')?.props.onPress();
  });

  const calculated = JSON.stringify(renderer?.toJSON());
  expect(calculated).toContain('90,000');
  expect(calculated).toContain('63,000');

  await ReactTestRenderer.act(() => {
    press(renderer, 'Recalculate')?.props.onPress();
  });

  const again = JSON.stringify(renderer?.toJSON());
  expect(again).toContain('Calculate Loan Amount');
});

test('should keep silver weight in grams and set the market rate to per kilogram', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;

  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<GirviLoanScreen topInset={0} />);
  });

  await ReactTestRenderer.act(() => {
    press(renderer, 'Silver')?.props.onPress();
  });

  const silver = JSON.stringify(renderer?.toJSON());
  expect(silver).toContain('Gram');
  expect(silver).toContain('Per Kg');
  expect(silver).not.toContain('Per 10 Gram');

  await ReactTestRenderer.act(() => {
    press(renderer, 'Gold')?.props.onPress();
  });

  const gold = JSON.stringify(renderer?.toJSON());
  expect(gold).toContain('Gram');
  expect(gold).toContain('Per 10 Gram');
  expect(gold).not.toContain('Per Kg');
});

test('should fill gold 24k and silver 999 when girvi opens', async () => {
  const fetchMock = jest.fn((input: RequestInfo) => {
    const url = String(input);
    if (url.includes('/market-rates/cities')) {
      return json({ cities: ['Indore', 'Ratlam'], selected: 'Ratlam' });
    }
    return json({
      city: 'Ratlam',
      rates: [hazir('gold', '24K', '112300', 'per_10_gram'), hazir('silver', '999', '142000', 'per_kg')],
    });
  });
  global.fetch = fetchMock as typeof fetch;

  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<GirviLoanScreen accessToken="token" topInset={0} />);
    await Promise.resolve();
    await Promise.resolve();
  });

  const input = (label: string) => renderer?.root.findByProps({ accessibilityLabel: label });
  expect(input('Market Rate (Bhav)')?.props.value).toBe('112300');

  await ReactTestRenderer.act(() => {
    press(renderer, 'Silver')?.props.onPress();
  });

  expect(input('Market Rate (Bhav)')?.props.value).toBe('142000');
  expect(JSON.stringify(renderer?.toJSON())).toContain('Per Kg');
});

test('should leave the market rate empty when the saved hazir rate is stale', async () => {
  global.fetch = jest.fn((input: RequestInfo) => {
    const url = String(input);
    if (url.includes('/market-rates/cities')) {
      return json({ cities: ['Indore'], selected: 'Indore' });
    }
    return json({
      city: 'Indore',
      rates: [hazir('gold', '24K', '112300', 'per_10_gram', 'stale')],
    });
  }) as typeof fetch;

  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<GirviLoanScreen accessToken="token" topInset={0} />);
    await Promise.resolve();
    await Promise.resolve();
  });

  const input = renderer?.root.findByProps({ accessibilityLabel: 'Market Rate (Bhav)' });
  expect(input?.props.value).toBe('');
});

function json(body: unknown): Promise<Response> {
  return Promise.resolve({ ok: true, json: async () => body } as Response);
}

function hazir(metal: string, purity: string, price: string, unit: string, status = 'live') {
  return {
    metal,
    purity,
    market_type: 'LOCAL_HAZIR',
    city: 'Indore',
    price,
    currency: 'INR',
    unit,
    source: 'hazir',
    source_timestamp: '2026-11-26T04:54:00+00:00',
    status,
    change_percent: null,
    contract: null,
    expiry: null,
  };
}
