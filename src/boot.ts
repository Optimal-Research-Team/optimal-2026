import '@fontsource/castoro/latin-400.css'
import '@fontsource/public-sans/latin-400.css'
import '@fontsource/public-sans/latin-600.css'
import './style.css'

/** Two things have to be known before the story starts. Whether the styles are really on: Safari can run the script first, and everything measured then is wrong. And whether this browser reads the lighter pictures. */
const styled = () => getComputedStyle(document.documentElement).getPropertyValue('--forest').trim() !== '', t0 = performance.now()
const styles = new Promise<void>(go => { const look = () => styled() || performance.now() - t0 > 8000 ? go() : void setTimeout(look, 16); look() })
const tiny = new Image(); tiny.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAGQAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAIW1kYXQSAAoFGAAGBCAyDhgACiiihAAAsBNNnNBE'
const light = tiny.decode().then(() => { document.documentElement.dataset.avif = '1' }, () => {})
Promise.all([styles, light]).then(() => import('./main'))
