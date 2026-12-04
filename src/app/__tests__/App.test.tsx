import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

// Rendering the full navigation tree is slow on a cold Jest cache.
jest.setTimeout(30000);

function allText(renderer: ReactTestRenderer.ReactTestRenderer): string {
  return renderer.root
    .findAllByType(Text)
    .map(node => [node.props.children].flat().join(''))
    .join(' ');
}

test('with no saved session, the app restores then shows the login screen', async () => {
  let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  if (!renderer) {
    throw new Error('App did not render');
  }

  const text = allText(renderer);
  expect(text).toContain('PITCH');
  expect(text).toContain('Sign in');
  expect(text).not.toContain('Restoring your session');

  await ReactTestRenderer.act(async () => {
    renderer?.unmount();
  });
});
