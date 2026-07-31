import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {AppRegistry} from 'react-native';

import App from './App';
import {name as appName} from './app.json';

AppRegistry.registerComponent(appName, () => App);

const rootTag = document.getElementById('root');
if (!rootTag) {
  throw new Error('#root missing');
}

createRoot(rootTag).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
