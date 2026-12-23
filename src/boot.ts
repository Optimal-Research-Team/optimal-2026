import '@fontsource/castoro/latin-400.css'
import '@fontsource/public-sans/latin-400.css'
import '@fontsource/public-sans/latin-600.css'
import './style.css'

/** Safari runs the page's script before its stylesheet has arrived, and everything measured then is wrong: the canvas comes out 150 px high and every picture stretched. So nothing starts until the styles are really on. */
const styled = () => getComputedStyle(document.documentElement).getPropertyValue('--forest').trim() !== '', t0 = performance.now()
const wait = () => { if (styled() || performance.now() - t0 > 8000) import('./main'); else setTimeout(wait, 16) }
wait()
