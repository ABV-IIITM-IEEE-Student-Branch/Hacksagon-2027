/** Everything the browser runs. The curtain works on its own; the canvas joins in if the device can draw it. */
import './curtain';
import { gl } from './view';
import { start } from './start';

if (gl) start();
else document.body.classList.add('flat');
