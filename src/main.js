import './style.css';

/* a ordem importa: tema antes de pintar, reveal antes do resto */
import './theme.js';
import './reveal.js';
import './marca.js';   /* independente: monta antes de page.js para nao depender dele */
import './page.js';
import './steps.js';
