import { Platform } from 'react-native';

export function QueryDevtools() {
  if (!__DEV__ || Platform.OS !== 'web') {
    return null;
  }

  const { ReactQueryDevtools } = require('@tanstack/react-query-devtools');

  return <ReactQueryDevtools buttonPosition="bottom-left" initialIsOpen={false} />;
}
