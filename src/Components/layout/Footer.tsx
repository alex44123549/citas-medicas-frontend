
import {
  Container,
} from 'react-bootstrap'

function Footer(){
    return(
        <>
         <footer id="acerca" className="app-footer">
        <Container className="d-flex flex-column flex-sm-row justify-content-between gap-2">
          <span>Aplicación · Proyecto inicial</span>
          <span>Construido con React Bootstrap y Vite</span>
        </Container>
      </footer>
        </>
    );
}
export default Footer;