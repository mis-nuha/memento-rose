import {createRoot} from 'react-dom/client'
import Page from './page'
import './globals.css'
import './scene.js'
createRoot(document.querySelector('#root')!).render(<Page/>)
