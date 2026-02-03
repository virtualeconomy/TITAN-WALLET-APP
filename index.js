/**
 * @format
 */
import { Buffer } from 'buffer';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import 'react-native-get-random-values';
import 'react-native-gesture-handler';

require('node-libs-react-native/globals');
global.Buffer = Buffer;
global.process = require('process');

AppRegistry.registerComponent(appName, () => App);
